import fs from 'node:fs'
import path from 'node:path'
import { watch, type FSWatcher } from 'chokidar'
import type {
  FileSyncState,
  LogEntry,
  RemoteConfig,
  SyncFile,
  SyncState,
} from '../../shared/types'
import { createRemoteAdapter, hashBuffer, type RemoteAdapter, type RemoteFileMeta } from './remote'

interface LocalFile {
  size: number
  mtimeMs: number
  hash: string
}

type Task =
  | { kind: 'upload'; path: string; local: LocalFile }
  | { kind: 'download'; path: string; remote: RemoteFileMeta }
  | { kind: 'deleteRemote'; path: string }
  | { kind: 'deleteLocal'; path: string }

interface PersistedState {
  config: SyncState['config']
  files: SyncFile[]
  lastSyncAt: number | null
}

const TEMP_SUFFIX = '.doprint-tmp'
const MAX_LOGS = 200
const DEBOUNCE_MS = 800

function defaultState(): SyncState {
  return {
    status: 'idle',
    config: {
      localDir: '',
      remote: { mode: 'mock', baseUrl: 'http://127.0.0.1:3301/sync', token: '' },
    },
    files: [],
    lastSyncAt: null,
    progress: { done: 0, total: 0 },
    error: null,
    logs: [],
  }
}

export class SyncEngine {
  private state: SyncState = defaultState()
  private adapter: RemoteAdapter
  private readonly listeners = new Set<(state: SyncState) => void>()
  private watcher: FSWatcher | null = null
  private timer: NodeJS.Timeout | null = null
  private running = false
  private pendingRun = false
  private paused = false

  constructor(private readonly stateFile: string) {
    this.adapter = createRemoteAdapter(this.state.config.remote)
  }

  init(): void {
    this.load()
    this.log('info', '同步引擎已启动')
    if (this.state.config.localDir && fs.existsSync(this.state.config.localDir)) {
      this.startWatcher()
      this.schedule(300)
    }
    this.emit()
  }

  dispose(): void {
    if (this.timer) clearTimeout(this.timer)
    this.timer = null
    void this.watcher?.close()
    this.watcher = null
    this.persist()
  }

  onState(listener: (state: SyncState) => void): () => void {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  getState(): SyncState {
    return structuredClone(this.state)
  }

  setLocalDir(dir: string): void {
    void this.watcher?.close()
    this.watcher = null
    this.state.config.localDir = dir
    this.state.files = []
    this.state.error = null
    this.state.status = this.paused ? 'paused' : 'idle'
    this.log('info', `已设置本地同步目录：${dir}`)
    this.startWatcher()
    this.persist()
    this.emit()
    if (!this.paused) this.syncNow()
  }

  setRemoteConfig(remote: RemoteConfig): void {
    this.state.config.remote = { ...remote }
    this.adapter = createRemoteAdapter(this.state.config.remote)
    this.state.status = this.paused ? 'paused' : 'idle'
    this.state.error = null
    this.log('info', `远端配置已更新（${remote.mode === 'http' ? remote.baseUrl || 'HTTP' : 'Mock 演示模式'}）`)
    this.persist()
    this.emit()
    if (!this.paused) this.syncNow()
  }

  pause(): void {
    if (this.paused) return
    this.paused = true
    if (this.timer) clearTimeout(this.timer)
    this.timer = null
    this.state.status = 'paused'
    this.log('info', '同步已暂停')
    this.emit()
  }

  resume(): void {
    if (!this.paused) return
    this.paused = false
    this.log('info', '同步已恢复')
    if (this.running) {
      this.pendingRun = true
    } else {
      this.state.status = 'idle'
      this.syncNow()
    }
    this.emit()
  }

  syncNow(): void {
    if (this.paused) return
    if (this.running) {
      this.pendingRun = true
      return
    }
    void this.run()
  }

  /* ------------------------------------------------------------- 内部实现 */

  private emit(): void {
    const snapshot = this.getState()
    for (const listener of this.listeners) listener(snapshot)
  }

  private log(level: LogEntry['level'], message: string): void {
    this.state.logs.push({ time: Date.now(), level, message })
    if (this.state.logs.length > MAX_LOGS) {
      this.state.logs.splice(0, this.state.logs.length - MAX_LOGS)
    }
  }

  private load(): void {
    try {
      if (!fs.existsSync(this.stateFile)) return
      const raw = JSON.parse(fs.readFileSync(this.stateFile, 'utf8')) as Partial<PersistedState>
      if (raw.config) this.state.config = { ...this.state.config, ...raw.config }
      if (Array.isArray(raw.files)) this.state.files = raw.files
      if (typeof raw.lastSyncAt === 'number') this.state.lastSyncAt = raw.lastSyncAt
      this.adapter = createRemoteAdapter(this.state.config.remote)
    } catch (err) {
      this.log('warn', `读取本地状态失败，已重置：${(err as Error).message}`)
    }
  }

  private persist(): void {
    try {
      fs.mkdirSync(path.dirname(this.stateFile), { recursive: true })
      const data: PersistedState = {
        config: this.state.config,
        files: this.state.files,
        lastSyncAt: this.state.lastSyncAt,
      }
      fs.writeFileSync(this.stateFile, JSON.stringify(data, null, 2))
    } catch (err) {
      this.log('error', `保存本地状态失败：${(err as Error).message}`)
    }
  }

  private schedule(ms = DEBOUNCE_MS): void {
    if (this.paused) return
    if (this.timer) clearTimeout(this.timer)
    this.timer = setTimeout(() => {
      this.timer = null
      void this.run()
    }, ms)
  }

  private startWatcher(): void {
    const dir = this.state.config.localDir
    if (!dir || !fs.existsSync(dir)) return
    this.watcher = watch(dir, {
      ignoreInitial: true,
      ignored: (filePath: string) => {
        const rel = path.relative(dir, filePath)
        if (!rel) return false
        const base = path.basename(rel)
        return base.startsWith('.') || base.endsWith(TEMP_SUFFIX)
      },
      awaitWriteFinish: { stabilityThreshold: 400, pollInterval: 100 },
    })
    this.watcher.on('all', (event, filePath) => {
      this.log('info', `检测到本地变更（${event}）：${path.relative(dir, filePath)}`)
      this.schedule()
    })
    this.watcher.on('error', (err) => {
      this.log('error', `目录监听失败：${err instanceof Error ? err.message : String(err)}`)
      this.emit()
    })
  }

  private async run(): Promise<void> {
    if (this.paused) return
    if (this.running) {
      this.pendingRun = true
      return
    }

    const localDir = this.state.config.localDir
    if (!localDir || !fs.existsSync(localDir)) {
      this.state.error = '请先选择本地同步目录'
      this.emit()
      return
    }

    this.running = true
    this.pendingRun = false
    const startedAt = Date.now()

    try {
      this.state.status = 'scanning'
      this.state.error = null
      this.emit()

      const prevSynced = new Map(
        this.state.files.filter((f) => f.state === 'synced').map((f) => [f.path, f]),
      )
      const local = await this.scanLocal(localDir)
      const remoteList = await this.adapter.list()
      const remote = new Map(remoteList.map((f) => [f.path, f]))
      const { tasks, files } = this.plan(local, remote, prevSynced)

      this.state.files = [...files.values()]
      this.state.progress = { done: 0, total: tasks.length }
      if (tasks.length > 0) {
        this.state.status = 'syncing'
        this.log('info', `发现 ${tasks.length} 项变更，开始同步`)
      }
      this.emit()

      let failed = 0
      for (const task of tasks) {
        if (this.paused) {
          this.pendingRun = true
          break
        }
        const entry = files.get(task.path)
        if (entry) {
          entry.state = 'syncing'
          entry.error = undefined
          this.emit()
        }
        try {
          const result = await this.execute(task, localDir)
          if (result === 'removed') {
            files.delete(task.path)
          } else if (entry) {
            Object.assign(entry, result, { state: 'synced' as FileSyncState, error: undefined })
          }
        } catch (err) {
          failed++
          const message = (err as Error).message
          if (entry) {
            entry.state = 'error'
            entry.error = message
          }
          this.log('error', `${task.path} 同步失败：${message}`)
        }
        this.state.files = [...files.values()]
        this.state.progress = { done: this.state.progress.done + 1, total: tasks.length }
        this.emit()
      }

      if (!this.paused) {
        this.state.lastSyncAt = Date.now()
        this.state.status = failed > 0 ? 'error' : 'idle'
        if (failed > 0) this.state.error = `${failed} 个文件同步失败`
        const cost = ((Date.now() - startedAt) / 1000).toFixed(1)
        if (tasks.length === 0) this.log('info', `检查完成，两端已一致（${cost}s）`)
        else if (failed === 0) this.log('info', `同步完成，共 ${tasks.length} 项（${cost}s）`)
      }
    } catch (err) {
      const message = (err as Error).message
      this.state.error = message
      this.state.status = isNetworkError(err) ? 'offline' : 'error'
      this.log('error', `同步中断：${message}`)
    } finally {
      this.running = false
      this.persist()
      this.emit()
      if (this.pendingRun && !this.paused) {
        this.pendingRun = false
        this.state.status = 'idle'
        this.schedule(100)
      }
    }
  }

  private plan(
    local: Map<string, LocalFile>,
    remote: Map<string, RemoteFileMeta>,
    prevSynced: Map<string, SyncFile>,
  ): { tasks: Task[]; files: Map<string, SyncFile> } {
    const tasks: Task[] = []
    const files = new Map<string, SyncFile>()
    const allPaths = new Set([...local.keys(), ...remote.keys(), ...prevSynced.keys()])

    for (const filePath of [...allPaths].sort()) {
      const l = local.get(filePath)
      const r = remote.get(filePath)
      const known = prevSynced.has(filePath)

      if (l && r) {
        if (l.hash === r.hash) {
          files.set(filePath, toFile(filePath, l.size, l.mtimeMs, l.hash, 'synced'))
          continue
        }
        if (l.mtimeMs >= r.mtimeMs) {
          tasks.push({ kind: 'upload', path: filePath, local: l })
          files.set(filePath, toFile(filePath, l.size, l.mtimeMs, l.hash, 'pending', 'upload'))
        } else {
          tasks.push({ kind: 'download', path: filePath, remote: r })
          files.set(filePath, toFile(filePath, r.size, r.mtimeMs, r.hash, 'pending', 'download'))
        }
        this.log('warn', `冲突：${filePath} 两端内容不同，以较新版本为准`)
      } else if (l && !r) {
        if (known) {
          tasks.push({ kind: 'deleteLocal', path: filePath })
          files.set(filePath, toFile(filePath, l.size, l.mtimeMs, l.hash, 'pending', 'download'))
        } else {
          tasks.push({ kind: 'upload', path: filePath, local: l })
          files.set(filePath, toFile(filePath, l.size, l.mtimeMs, l.hash, 'pending', 'upload'))
        }
      } else if (!l && r) {
        if (known) {
          tasks.push({ kind: 'deleteRemote', path: filePath })
          files.set(filePath, toFile(filePath, r.size, r.mtimeMs, r.hash, 'pending', 'upload'))
        } else {
          tasks.push({ kind: 'download', path: filePath, remote: r })
          files.set(filePath, toFile(filePath, r.size, r.mtimeMs, r.hash, 'pending', 'download'))
        }
      } else if (!l && !r) {
        // 两端均已不存在，清理索引即可
      }
    }

    return { tasks, files }
  }

  private async execute(
    task: Task,
    localDir: string,
  ): Promise<{ size: number; mtimeMs: number; hash: string } | 'removed'> {
    const target = resolveInside(localDir, task.path)
    switch (task.kind) {
      case 'upload': {
        const data = await fs.promises.readFile(target)
        const hash = hashBuffer(data)
        await this.adapter.upload({ path: task.path, data, hash, mtimeMs: task.local.mtimeMs })
        return { size: data.length, mtimeMs: task.local.mtimeMs, hash }
      }
      case 'download': {
        const file = await this.adapter.download(task.path)
        await fs.promises.mkdir(path.dirname(target), { recursive: true })
        const tmp = `${target}${TEMP_SUFFIX}`
        await fs.promises.writeFile(tmp, file.data)
        await fs.promises.rename(tmp, target)
        const mtime = new Date(file.mtimeMs)
        if (!Number.isNaN(mtime.getTime())) await fs.promises.utimes(target, mtime, mtime).catch(() => {})
        return { size: file.data.length, mtimeMs: file.mtimeMs, hash: file.hash }
      }
      case 'deleteRemote':
        await this.adapter.remove(task.path)
        return 'removed'
      case 'deleteLocal':
        await fs.promises.rm(target, { force: true })
        return 'removed'
    }
  }

  private async scanLocal(root: string): Promise<Map<string, LocalFile>> {
    const result = new Map<string, LocalFile>()

    const walk = async (dir: string): Promise<void> => {
      const entries = await fs.promises.readdir(dir, { withFileTypes: true })
      for (const entry of entries) {
        if (entry.name.startsWith('.') || entry.name.endsWith(TEMP_SUFFIX)) continue
        const full = path.join(dir, entry.name)
        if (entry.isDirectory()) {
          await walk(full)
        } else if (entry.isFile()) {
          try {
            const [stat, data] = await Promise.all([fs.promises.stat(full), fs.promises.readFile(full)])
            const rel = path.relative(root, full).split(path.sep).join('/')
            result.set(rel, { size: stat.size, mtimeMs: stat.mtimeMs, hash: hashBuffer(data) })
          } catch {
            // 扫描期间文件被移除或占用，忽略并在下次变更时重试
          }
        }
      }
    }

    await walk(root)
    return result
  }
}

function toFile(
  filePath: string,
  size: number,
  mtimeMs: number,
  hash: string,
  state: FileSyncState,
  direction?: SyncFile['direction'],
): SyncFile {
  return { path: filePath, size, mtimeMs, hash, state, direction }
}

function resolveInside(root: string, relPath: string): string {
  const target = path.resolve(root, relPath)
  const base = path.resolve(root)
  if (target !== base && !target.startsWith(base + path.sep)) {
    throw new Error(`非法路径：${relPath}`)
  }
  return target
}

function isNetworkError(err: unknown): boolean {
  const message = String((err as Error)?.message ?? err)
  return /fetch failed|ECONNREFUSED|ENOTFOUND|ETIMEDOUT|EAI_AGAIN|network/i.test(message)
}
