<script setup lang="ts">
import { computed } from 'vue'
import type { LogEntry } from '../../../shared/types'
import { formatClock } from '../utils/format'

const props = defineProps<{ logs: LogEntry[] }>()
const ordered = computed(() => [...props.logs].reverse())
</script>

<template>
  <section class="card log-card">
    <header class="card-head">
      <h3>活动日志</h3>
      <span class="count">最近 {{ Math.min(logs.length, 200) }} 条</span>
    </header>

    <p v-if="logs.length === 0" class="empty">暂无日志</p>
    <ul v-else class="log-list">
      <li v-for="(entry, index) in ordered" :key="`${entry.time}-${index}`" :data-level="entry.level">
        <time>{{ formatClock(entry.time) }}</time>
        <span>{{ entry.message }}</span>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.log-card { display: flex; flex-direction: column; min-height: 0; }
.card-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 10px;
}
.card-head h3 { margin: 0; font-size: 15px; font-weight: 600; color: var(--ink); }
.count { font-size: 12px; color: var(--muted); }
.empty { margin: 0; padding: 20px 0; text-align: center; font-size: 13px; color: var(--muted); }
.log-list {
  list-style: none;
  margin: 0;
  padding: 0;
  overflow: auto;
  max-height: 180px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 12px;
}
.log-list li {
  display: flex;
  gap: 10px;
  padding: 5px 8px;
  border-radius: 8px;
  color: var(--ink-soft);
  background: var(--surface-soft);
}
.log-list time {
  flex-shrink: 0;
  font-variant-numeric: tabular-nums;
  color: var(--muted);
}
.log-list li[data-level='warn'] { color: #b45309; }
.log-list li[data-level='error'] { color: var(--danger); }
</style>
