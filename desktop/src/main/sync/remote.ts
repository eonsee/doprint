import { createHash } from 'node:crypto'
import type { RemoteConfig } from '../../shared/types'

export interface RemoteFileMeta {
  path: string
  size: number
  hash: string
  mtimeMs: number
}

export interface RemoteAdapter {
  test(): Promise<void>
  list(): Promise<RemoteFileMeta[]>
  upload(file: { path: string; data: Buffer; hash: string; mtimeMs: number }): Promise<void>
  download(path: string): Promise<{ data: Buffer; hash: string; mtimeMs: number }>
  remove(path: string): Promise<void>
}

export function hashBuffer(data: Buffer): string {
  return createHash('sha256').update(data).digest('hex')
}

const delay = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

/** 内存远端，用于本地开发与演示：重启后数据清空。 */
export class MockRemoteAdapter implements RemoteAdapter {
  private readonly files = new Map<string, { data: Buffer; hash: string; mtimeMs: number }>()

  async test(): Promise<void> {
    await delay(30)
  }

  async list(): Promise<RemoteFileMeta[]> {
    await delay(80)
    return [...this.files.entries()].map(([path, f]) => ({
      path,
      size: f.data.length,
      hash: f.hash,
      mtimeMs: f.mtimeMs,
    }))
  }

  async upload(file: { path: string; data: Buffer; hash: string; mtimeMs: number }): Promise<void> {
    await delay(120)
    this.files.set(file.path, { data: Buffer.from(file.data), hash: file.hash, mtimeMs: file.mtimeMs })
  }

  async download(path: string): Promise<{ data: Buffer; hash: string; mtimeMs: number }> {
    await delay(120)
    const file = this.files.get(path)
    if (!file) throw new Error(`远端不存在文件：${path}`)
    return { data: Buffer.from(file.data), hash: file.hash, mtimeMs: file.mtimeMs }
  }

  async remove(path: string): Promise<void> {
    await delay(80)
    this.files.delete(path)
  }
}

/**
 * HTTP 远端，REST 契约：
 *   GET    {baseUrl}/health                 连接检测（2xx 即可）
 *   GET    {baseUrl}/files                  返回 RemoteFileMeta[]
 *   GET    {baseUrl}/files/{path}           返回文件内容，响应头 x-file-hash / x-file-mtime
 *   PUT    {baseUrl}/files/{path}           请求体为文件内容，请求头 x-file-hash / x-file-mtime
 *   DELETE {baseUrl}/files/{path}
 * 鉴权：Authorization: Bearer <token>
 */
export class HttpRemoteAdapter implements RemoteAdapter {
  private readonly baseUrl: string

  constructor(private readonly config: RemoteConfig) {
    this.baseUrl = config.baseUrl.replace(/\/+$/, '')
  }

  private headers(extra: Record<string, string> = {}): Record<string, string> {
    const headers: Record<string, string> = { ...extra }
    if (this.config.token) headers.Authorization = `Bearer ${this.config.token}`
    return headers
  }

  private url(path = ''): string {
    if (!this.baseUrl) throw new Error('远端地址为空')
    const encoded = path
      .split('/')
      .filter(Boolean)
      .map(encodeURIComponent)
      .join('/')
    return `${this.baseUrl}${path ? `/files/${encoded}` : '/files'}`
  }

  private async request(input: string, init?: RequestInit): Promise<Response> {
    const res = await fetch(input, init)
    if (!res.ok) throw new Error(`远端请求失败：${res.status} ${res.statusText}`)
    return res
  }

  async test(): Promise<void> {
    if (!this.baseUrl) throw new Error('远端地址为空')
    await this.request(`${this.baseUrl}/health`, { headers: this.headers() })
  }

  async list(): Promise<RemoteFileMeta[]> {
    const res = await this.request(this.url(), { headers: this.headers() })
    const data = (await res.json()) as RemoteFileMeta[]
    if (!Array.isArray(data)) throw new Error('远端返回格式不正确')
    return data
  }

  async upload(file: { path: string; data: Buffer; hash: string; mtimeMs: number }): Promise<void> {
    await this.request(this.url(file.path), {
      method: 'PUT',
      headers: this.headers({
        'content-type': 'application/octet-stream',
        'x-file-hash': file.hash,
        'x-file-mtime': String(file.mtimeMs),
      }),
      body: new Uint8Array(file.data),
    })
  }

  async download(path: string): Promise<{ data: Buffer; hash: string; mtimeMs: number }> {
    const res = await this.request(this.url(path), { headers: this.headers() })
    const data = Buffer.from(await res.arrayBuffer())
    return {
      data,
      hash: res.headers.get('x-file-hash') || hashBuffer(data),
      mtimeMs: Number(res.headers.get('x-file-mtime')) || Date.now(),
    }
  }

  async remove(path: string): Promise<void> {
    await this.request(this.url(path), { method: 'DELETE', headers: this.headers() })
  }
}

export function createRemoteAdapter(config: RemoteConfig): RemoteAdapter {
  return config.mode === 'http' ? new HttpRemoteAdapter(config) : new MockRemoteAdapter()
}
