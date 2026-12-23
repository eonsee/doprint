import { contextBridge, ipcRenderer, type IpcRendererEvent } from 'electron'
import type { RemoteConfig, SyncState } from '../shared/types'

const api = {
  getState: () => ipcRenderer.invoke('sync:get-state') as Promise<SyncState>,
  chooseDir: () => ipcRenderer.invoke('sync:choose-dir') as Promise<SyncState>,
  setRemoteConfig: (config: RemoteConfig) =>
    ipcRenderer.invoke('sync:set-remote-config', config) as Promise<SyncState>,
  pause: () => ipcRenderer.invoke('sync:pause') as Promise<SyncState>,
  resume: () => ipcRenderer.invoke('sync:resume') as Promise<SyncState>,
  syncNow: () => ipcRenderer.invoke('sync:now') as Promise<SyncState>,
  onState: (listener: (state: SyncState) => void) => {
    const handler = (_event: IpcRendererEvent, state: SyncState) => listener(state)
    ipcRenderer.on('sync:state', handler)
    return () => ipcRenderer.removeListener('sync:state', handler)
  },
}

export type SyncApi = typeof api

contextBridge.exposeInMainWorld('syncApi', api)
