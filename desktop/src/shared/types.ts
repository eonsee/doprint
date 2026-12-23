export type SyncStatus = 'idle' | 'scanning' | 'syncing' | 'paused' | 'offline' | 'error'

export type FileSyncState = 'pending' | 'syncing' | 'synced' | 'conflict' | 'error'

export type SyncDirection = 'upload' | 'download'

export interface SyncFile {
  path: string
  size: number
  mtimeMs: number
  hash: string
  state: FileSyncState
  direction?: SyncDirection
  error?: string
}

export interface RemoteConfig {
  mode: 'mock' | 'http'
  baseUrl: string
  token: string
}

export interface SyncConfig {
  localDir: string
  remote: RemoteConfig
}

export interface LogEntry {
  time: number
  level: 'info' | 'warn' | 'error'
  message: string
}

export interface SyncState {
  status: SyncStatus
  config: SyncConfig
  files: SyncFile[]
  lastSyncAt: number | null
  progress: { done: number; total: number }
  error: string | null
  logs: LogEntry[]
}
