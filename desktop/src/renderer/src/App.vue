<script setup lang="ts">
import { onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import type { RemoteConfig, SyncState } from '../../shared/types'
import logo from './assets/logo.png'
import ActivityLog from './components/ActivityLog.vue'
import FileTable from './components/FileTable.vue'
import SettingsPanel from './components/SettingsPanel.vue'
import StatusPanel from './components/StatusPanel.vue'
import { STATUS_LABEL } from './utils/format'

const state = ref<SyncState | null>(null)
let remoteForm = reactive<RemoteConfig>({ mode: 'mock', baseUrl: '', token: '' })
let initialized = false
let unsubscribe: (() => void) | undefined

function applyState(next: SyncState) {
  state.value = next
  if (!initialized) {
    Object.assign(remoteForm, next.config.remote)
    initialized = true
  }
}

onMounted(async () => {
  unsubscribe = window.syncApi.onState(applyState)
  applyState(await window.syncApi.getState())
})
onBeforeUnmount(() => unsubscribe?.())

const syncNow = () => window.syncApi.syncNow()
const pause = () => window.syncApi.pause()
const resume = () => window.syncApi.resume()
const chooseDir = () => window.syncApi.chooseDir()
const saveRemote = (config: RemoteConfig) => window.syncApi.setRemoteConfig(config)
</script>

<template>
  <div v-if="state" class="app-shell">
    <header class="app-header">
      <div class="brand">
        <img class="brand-mark" :src="logo" alt="DoPrint Sync" />
        <div>
          <h1>DoPrint Sync</h1>
          <p>本地文件同步桌面端</p>
        </div>
      </div>
      <span class="pill" :data-status="state.status">{{ STATUS_LABEL[state.status] }}</span>
    </header>

    <main class="layout">
      <aside class="sidebar">
        <StatusPanel :state="state" @sync-now="syncNow" @pause="pause" @resume="resume" />
        <SettingsPanel
          v-model="remoteForm"
          :local-dir="state.config.localDir"
          @choose-dir="chooseDir"
          @save="saveRemote"
        />
      </aside>

      <section class="content">
        <FileTable :files="state.files" />
        <ActivityLog :logs="state.logs" />
      </section>
    </main>
  </div>
  <div v-else class="loading">正在连接同步引擎…</div>
</template>

<style scoped>
.app-shell {
  display: flex;
  flex-direction: column;
  height: 100vh;
  padding: 20px 24px 24px;
  box-sizing: border-box;
  gap: 18px;
}
.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-shrink: 0;
}
.brand { display: flex; align-items: center; gap: 12px; }
.brand-mark {
  display: block;
  width: 40px;
  height: 40px;
  border-radius: 12px;
  object-fit: cover;
  box-shadow: 0 6px 16px -6px rgba(0, 150, 110, 0.55);
}
.brand h1 { margin: 0; font-size: 17px; font-weight: 650; color: var(--ink); letter-spacing: -0.01em; }
.brand p { margin: 2px 0 0; font-size: 12px; color: var(--muted); }

.pill {
  padding: 5px 12px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 500;
  color: var(--muted);
  background: #fff;
  border: 1px solid var(--line);
}
.pill[data-status='idle'] { color: var(--ok); border-color: color-mix(in srgb, var(--ok) 30%, white); }
.pill[data-status='scanning'],
.pill[data-status='syncing'] { color: var(--accent); border-color: color-mix(in srgb, var(--accent) 30%, white); }
.pill[data-status='paused'] { color: var(--warn); border-color: color-mix(in srgb, var(--warn) 30%, white); }
.pill[data-status='error'],
.pill[data-status='offline'] { color: var(--danger); border-color: color-mix(in srgb, var(--danger) 30%, white); }

.layout {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: minmax(340px, 420px) minmax(0, 1fr);
  gap: 18px;
}
.sidebar {
  display: flex;
  flex-direction: column;
  gap: 18px;
  overflow: auto;
  padding-right: 2px;
}
.content {
  display: flex;
  flex-direction: column;
  gap: 18px;
  min-height: 0;
}
.loading {
  height: 100vh;
  display: grid;
  place-items: center;
  color: var(--muted);
  font-size: 14px;
}
</style>
