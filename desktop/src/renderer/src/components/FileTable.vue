<script setup lang="ts">
import type { SyncFile } from '../../../shared/types'
import { DIRECTION_LABEL, FILE_STATE_LABEL, formatSize } from '../utils/format'

defineProps<{ files: SyncFile[] }>()
</script>

<template>
  <section class="card file-card">
    <header class="card-head">
      <h3>文件列表</h3>
      <span class="count">{{ files.length }} 个文件</span>
    </header>

    <div v-if="files.length === 0" class="empty">
      <p class="empty-title">暂无同步记录</p>
      <p class="empty-hint">在左侧选择本地目录后，文件会出现在这里。</p>
    </div>

    <div v-else class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>路径</th>
            <th class="num">大小</th>
            <th>方向</th>
            <th>状态</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="file in files" :key="file.path">
            <td class="path" :title="file.path">
              <span>{{ file.path }}</span>
              <small v-if="file.error">{{ file.error }}</small>
            </td>
            <td class="num">{{ formatSize(file.size) }}</td>
            <td>
              <span v-if="file.direction" class="direction">{{ DIRECTION_LABEL[file.direction] }}</span>
              <span v-else class="muted">—</span>
            </td>
            <td>
              <span class="badge" :data-state="file.state">{{ FILE_STATE_LABEL[file.state] }}</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

<style scoped>
.file-card {
  display: flex;
  flex-direction: column;
  min-height: 0;
  flex: 1;
}
.card-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 12px;
}
.card-head h3 { margin: 0; font-size: 15px; font-weight: 600; color: var(--ink); }
.count { font-size: 12px; color: var(--muted); }

.empty {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 36px 0;
  border: 1px dashed var(--line);
  border-radius: 12px;
  background: var(--surface-soft);
}
.empty-title { margin: 0; font-size: 14px; color: var(--ink-soft); }
.empty-hint { margin: 0; font-size: 12px; color: var(--muted); }

.table-wrap { flex: 1; min-height: 0; overflow: auto; }
table { width: 100%; border-collapse: collapse; font-size: 13px; }
thead th {
  position: sticky;
  top: 0;
  z-index: 1;
  padding: 8px 10px;
  text-align: left;
  font-weight: 500;
  font-size: 12px;
  color: var(--muted);
  background: #fff;
  border-bottom: 1px solid var(--line);
  white-space: nowrap;
}
tbody td {
  padding: 9px 10px;
  border-bottom: 1px solid var(--line-soft);
  vertical-align: middle;
}
tbody tr:last-child td { border-bottom: none; }
tbody tr:hover { background: var(--surface-soft); }
.num { text-align: right; white-space: nowrap; font-variant-numeric: tabular-nums; }
.path {
  max-width: 0;
  width: 60%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--ink);
}
.path small {
  display: block;
  color: var(--danger);
  font-size: 11px;
  overflow: hidden;
  text-overflow: ellipsis;
}
.direction {
  display: inline-block;
  padding: 1px 8px;
  border-radius: 999px;
  font-size: 11px;
  color: var(--accent);
  background: color-mix(in srgb, var(--accent) 10%, transparent);
  white-space: nowrap;
}
.muted { color: var(--muted); }
.badge {
  display: inline-block;
  padding: 1px 8px;
  border-radius: 999px;
  font-size: 11px;
  white-space: nowrap;
  color: var(--muted);
  background: var(--track);
}
.badge[data-state='synced'] { color: var(--ok); background: color-mix(in srgb, var(--ok) 12%, transparent); }
.badge[data-state='pending'] { color: var(--warn); background: color-mix(in srgb, var(--warn) 14%, transparent); }
.badge[data-state='syncing'] { color: var(--accent); background: color-mix(in srgb, var(--accent) 12%, transparent); }
.badge[data-state='conflict'] { color: var(--warn); background: color-mix(in srgb, var(--warn) 14%, transparent); }
.badge[data-state='error'] { color: var(--danger); background: color-mix(in srgb, var(--danger) 12%, transparent); }
</style>
