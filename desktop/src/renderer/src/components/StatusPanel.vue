<script setup lang="ts">
import { computed } from 'vue'
import type { SyncState } from '../../../shared/types'
import { STATUS_LABEL, formatTime } from '../utils/format'

const props = defineProps<{ state: SyncState }>()
const emit = defineEmits<{ syncNow: []; pause: []; resume: [] }>()

const busy = computed(() => props.state.status === 'scanning' || props.state.status === 'syncing')
const paused = computed(() => props.state.status === 'paused')
const percent = computed(() => {
  const { done, total } = props.state.progress
  return total > 0 ? Math.round((done / total) * 100) : 0
})
</script>

<template>
  <section class="card status-card" :data-status="state.status">
    <div class="status-head">
      <div>
        <p class="eyebrow">同步状态</p>
        <h2 class="status-title">
          <span class="dot" />
          {{ STATUS_LABEL[state.status] }}
        </h2>
      </div>
      <div class="actions">
        <button class="btn ghost" :disabled="!busy && !paused && state.status !== 'offline' && state.status !== 'error'" @click="paused ? emit('resume') : emit('pause')">
          {{ paused ? '恢复同步' : '暂停' }}
        </button>
        <button class="btn primary" :disabled="paused || busy" @click="emit('syncNow')">
          {{ busy ? '同步中…' : '立即同步' }}
        </button>
      </div>
    </div>

    <div class="progress-wrap">
      <div v-if="state.status === 'scanning'" class="progress indeterminate"><span /></div>
      <div v-else class="progress"><span :style="{ width: `${percent}%` }" /></div>
      <p class="progress-text">
        <template v-if="state.status === 'scanning'">正在扫描本地目录与远端索引…</template>
        <template v-else-if="state.status === 'syncing'">
          {{ state.progress.done }} / {{ state.progress.total }} 项（{{ percent }}%）
        </template>
        <template v-else-if="state.lastSyncAt">最近同步：{{ formatTime(state.lastSyncAt) }}</template>
        <template v-else>选择本地目录后即可开始同步</template>
      </p>
    </div>

    <p v-if="state.error" class="error-banner">{{ state.error }}</p>

    <dl class="stats">
      <div>
        <dt>本地目录</dt>
        <dd :title="state.config.localDir">{{ state.config.localDir || '未设置' }}</dd>
      </div>
      <div>
        <dt>远端</dt>
        <dd>{{ state.config.remote.mode === 'http' ? state.config.remote.baseUrl || 'HTTP' : 'Mock 演示模式' }}</dd>
      </div>
      <div>
        <dt>已跟踪文件</dt>
        <dd>{{ state.files.length }} 个</dd>
      </div>
    </dl>
  </section>
</template>

<style scoped>
.status-card {
  display: flex;
  flex-direction: column;
  gap: 18px;
}
.status-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}
.eyebrow {
  margin: 0 0 6px;
  font-size: 12px;
  letter-spacing: 0.08em;
  color: var(--muted);
  text-transform: uppercase;
}
.status-title {
  margin: 0;
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 26px;
  font-weight: 650;
  color: var(--ink);
}
.dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: var(--muted);
  box-shadow: 0 0 0 4px color-mix(in srgb, var(--muted) 18%, transparent);
}
.status-card[data-status='idle'] .dot { background: var(--ok); box-shadow: 0 0 0 4px color-mix(in srgb, var(--ok) 18%, transparent); }
.status-card[data-status='scanning'] .dot,
.status-card[data-status='syncing'] .dot { background: var(--accent); box-shadow: 0 0 0 4px color-mix(in srgb, var(--accent) 18%, transparent); animation: pulse 1.2s ease-in-out infinite; }
.status-card[data-status='paused'] .dot { background: var(--warn); box-shadow: 0 0 0 4px color-mix(in srgb, var(--warn) 18%, transparent); }
.status-card[data-status='error'] .dot,
.status-card[data-status='offline'] .dot { background: var(--danger); box-shadow: 0 0 0 4px color-mix(in srgb, var(--danger) 18%, transparent); }

.actions { display: flex; gap: 8px; flex-shrink: 0; }

.progress-wrap { display: flex; flex-direction: column; gap: 8px; }
.progress {
  position: relative;
  height: 8px;
  border-radius: 999px;
  background: var(--track);
  overflow: hidden;
}
.progress > span {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, #3b82f6, #2563eb);
  transition: width 0.25s ease;
}
.progress.indeterminate > span {
  width: 40%;
  animation: slide 1.1s ease-in-out infinite;
}
.progress-text { margin: 0; font-size: 13px; color: var(--muted); }

.error-banner {
  margin: 0;
  padding: 10px 12px;
  border-radius: 10px;
  background: color-mix(in srgb, var(--danger) 10%, white);
  color: var(--danger);
  font-size: 13px;
  word-break: break-word;
}

.stats {
  margin: 0;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}
.stats div {
  padding: 12px;
  border-radius: 12px;
  background: var(--surface-soft);
  min-width: 0;
}
.stats dt { font-size: 12px; color: var(--muted); margin-bottom: 4px; }
.stats dd {
  margin: 0;
  font-size: 13px;
  color: var(--ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

@keyframes pulse { 50% { opacity: 0.45; } }
@keyframes slide { from { transform: translateX(-110%); } to { transform: translateX(260%); } }
</style>
