import type { FileSyncState, SyncDirection, SyncStatus } from '../../../shared/types'

export const STATUS_LABEL: Record<SyncStatus, string> = {
  idle: '空闲',
  scanning: '扫描中',
  syncing: '同步中',
  paused: '已暂停',
  offline: '离线',
  error: '出错',
}

export const FILE_STATE_LABEL: Record<FileSyncState, string> = {
  pending: '待同步',
  syncing: '同步中',
  synced: '已同步',
  conflict: '冲突',
  error: '失败',
}

export const DIRECTION_LABEL: Record<SyncDirection, string> = {
  upload: '上传',
  download: '下载',
}

export function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  const units = ['KB', 'MB', 'GB']
  let value = bytes / 1024
  let index = 0
  while (value >= 1024 && index < units.length - 1) {
    value /= 1024
    index++
  }
  return `${value.toFixed(value >= 100 ? 0 : 1)} ${units[index]}`
}

export function formatTime(ts: number | null): string {
  if (!ts) return '尚未同步'
  const date = new Date(ts)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

export function formatClock(ts: number): string {
  const date = new Date(ts)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}
