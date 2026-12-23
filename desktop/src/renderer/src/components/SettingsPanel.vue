<script setup lang="ts">
import { computed, ref } from 'vue'
import type { RemoteConfig } from '../../../shared/types'

const props = defineProps<{ localDir: string }>()
const emit = defineEmits<{ chooseDir: []; save: [config: RemoteConfig] }>()
const remote = defineModel<RemoteConfig>({ required: true })

const mode = computed({
  get: () => remote.value.mode,
  set: (value) => (remote.value = { ...remote.value, mode: value }),
})
const baseUrl = computed({
  get: () => remote.value.baseUrl,
  set: (value) => (remote.value = { ...remote.value, baseUrl: value }),
})
const token = computed({
  get: () => remote.value.token,
  set: (value) => (remote.value = { ...remote.value, token: value }),
})

const saved = ref(false)
let savedTimer: ReturnType<typeof setTimeout> | undefined

function onSave() {
  emit('save', { ...remote.value })
  saved.value = true
  if (savedTimer) clearTimeout(savedTimer)
  savedTimer = setTimeout(() => (saved.value = false), 1600)
}
</script>

<template>
  <section class="card settings-card">
    <p class="eyebrow">同步设置</p>

    <label class="field">
      <span>本地同步目录</span>
      <div class="dir-row">
        <code :title="props.localDir">{{ props.localDir || '尚未选择目录' }}</code>
        <button class="btn ghost small" @click="emit('chooseDir')">选择目录</button>
      </div>
    </label>

    <label class="field">
      <span>远端模式</span>
      <select v-model="mode">
        <option value="mock">Mock 演示（内存远端，重启清空）</option>
        <option value="http">HTTP 远端服务</option>
      </select>
    </label>

    <label class="field">
      <span>远端地址</span>
      <input v-model.trim="baseUrl" :disabled="mode === 'mock'" placeholder="http://127.0.0.1:3301/sync" />
    </label>

    <label class="field">
      <span>访问令牌</span>
      <input v-model="token" :disabled="mode === 'mock'" type="password" placeholder="Bearer Token（可选）" autocomplete="off" />
    </label>

    <div class="save-row">
      <button class="btn primary" @click="onSave">保存并应用</button>
      <span v-if="saved" class="saved-hint">已应用</span>
    </div>
  </section>
</template>

<style scoped>
.settings-card { display: flex; flex-direction: column; gap: 14px; }
.eyebrow {
  margin: 0;
  font-size: 12px;
  letter-spacing: 0.08em;
  color: var(--muted);
  text-transform: uppercase;
}
.field { display: flex; flex-direction: column; gap: 6px; font-size: 13px; color: var(--ink-soft); }
.dir-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 8px 6px 12px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--surface-soft);
}
.dir-row code {
  flex: 1;
  min-width: 0;
  font-size: 12px;
  color: var(--ink-soft);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  direction: rtl;
  text-align: left;
}
input,
select {
  width: 100%;
  box-sizing: border-box;
  padding: 9px 11px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: #fff;
  color: var(--ink);
  font-size: 13px;
  outline: none;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}
input:focus,
select:focus {
  border-color: var(--accent);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 16%, transparent);
}
input:disabled,
select:disabled {
  background: var(--surface-soft);
  color: var(--muted);
  cursor: not-allowed;
}
.save-row { display: flex; align-items: center; gap: 10px; }
.saved-hint { font-size: 12px; color: var(--ok); }
</style>
