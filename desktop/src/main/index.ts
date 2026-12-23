import { app, BrowserWindow, dialog, ipcMain, Menu, nativeImage, Tray } from 'electron'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import type { RemoteConfig, SyncState } from '../shared/types'
import { SyncEngine } from './sync/engine'

app.setName('DoPrint Sync')

const resourcePath = (file: string) => join(__dirname, '../../resources', file)
const engine = new SyncEngine(join(app.getPath('userData'), 'sync-state.json'))

let win: BrowserWindow | null = null
let tray: Tray | null = null
let quitting = false

const STATUS_TEXT: Record<SyncState['status'], string> = {
  idle: '空闲',
  scanning: '扫描中',
  syncing: '同步中',
  paused: '已暂停',
  offline: '离线',
  error: '出错',
}

function createWindow(): void {
  win = new BrowserWindow({
    width: 1160,
    height: 760,
    minWidth: 920,
    minHeight: 620,
    title: 'DoPrint Sync',
    icon: resourcePath('icon.png'),
    show: false,
    autoHideMenuBar: true,
    backgroundColor: '#f4f6fb',
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  })

  win.once('ready-to-show', () => win?.show())
  win.on('close', (event) => {
    if (quitting) return
    event.preventDefault()
    win?.hide()
  })

  if (process.env['ELECTRON_RENDERER_URL']) {
    void win.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    void win.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

function showWindow(): void {
  if (!win) {
    createWindow()
    return
  }
  if (win.isMinimized()) win.restore()
  win.show()
  win.focus()
}

function refreshTray(): void {
  if (!tray) return
  const state = engine.getState()
  tray.setToolTip(`DoPrint Sync · ${STATUS_TEXT[state.status]}`)
  const paused = state.status === 'paused'
  tray.setContextMenu(
    Menu.buildFromTemplate([
      { label: '显示主窗口', click: showWindow },
      { type: 'separator' },
      { label: '立即同步', enabled: !paused, click: () => engine.syncNow() },
      { label: paused ? '恢复同步' : '暂停同步', click: () => (paused ? engine.resume() : engine.pause()) },
      { type: 'separator' },
      {
        label: '退出 DoPrint Sync',
        click: () => {
          quitting = true
          app.quit()
        },
      },
    ]),
  )
}

function createTray(): void {
  const icon = nativeImage.createFromPath(resourcePath('tray.png'))
  tray = new Tray(icon)
  tray.on('click', showWindow)
  refreshTray()
}

function registerIpc(): void {
  ipcMain.handle('sync:get-state', () => engine.getState())

  ipcMain.handle('sync:choose-dir', async () => {
    const options: Electron.OpenDialogOptions = {
      title: '选择本地同步目录',
      properties: ['openDirectory', 'createDirectory'],
    }
    const result = win ? await dialog.showOpenDialog(win, options) : await dialog.showOpenDialog(options)
    const dir = result.filePaths[0]
    if (!result.canceled && dir) {
      engine.setLocalDir(dir)
    }
    return engine.getState()
  })

  ipcMain.handle('sync:set-remote-config', (_event, config: RemoteConfig) => {
    engine.setRemoteConfig(config)
    return engine.getState()
  })

  ipcMain.handle('sync:pause', () => {
    engine.pause()
    return engine.getState()
  })

  ipcMain.handle('sync:resume', () => {
    engine.resume()
    return engine.getState()
  })

  ipcMain.handle('sync:now', () => {
    engine.syncNow()
    return engine.getState()
  })
}

const gotLock = app.requestSingleInstanceLock()
if (!gotLock) {
  app.quit()
} else {
  app.on('second-instance', showWindow)

  app.whenReady().then(() => {
    engine.init()
    registerIpc()
    createWindow()
    createTray()

    engine.onState((state) => {
      if (win && !win.isDestroyed()) win.webContents.send('sync:state', state)
      refreshTray()
    })

    app.on('activate', showWindow)
  })

  app.on('window-all-closed', () => {
    // 常驻托盘，不随窗口关闭退出
  })

  app.on('before-quit', () => {
    quitting = true
    engine.dispose()
  })
}

if (process.env.NODE_ENV === 'development' && !existsSync(join(__dirname, '../preload/index.js'))) {
  console.warn('[doprint-sync] preload 尚未构建，请稍候或检查 electron-vite 输出')
}
