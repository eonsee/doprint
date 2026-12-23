/// <reference types="vite/client" />

import type { RemoteConfig, SyncState } from '../../shared/types'

declare global {
  interface Window {
    syncApi: {
      getState(): Promise<SyncState>
      chooseDir(): Promise<SyncState>
      setRemoteConfig(config: RemoteConfig): Promise<SyncState>
      pause(): Promise<SyncState>
      resume(): Promise<SyncState>
      syncNow(): Promise<SyncState>
      onState(listener: (state: SyncState) => void): () => void
    }
  }
}

export {}
