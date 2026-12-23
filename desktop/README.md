# DoPrint Sync Desktop

基于 Electron + Vue 3 + TypeScript 的同步桌面应用骨架，主进程内置文件同步引擎与系统托盘，渲染进程展示同步状态、配置与日志。

## 开发

```powershell
cd desktop
npm install
npm run install:electron
npm run dev
```

> Electron 45 不再在 `npm install` 时下载二进制，而是首次运行时按需下载。国内网络建议先设置镜像再执行安装：
>
> ```powershell
> $env:ELECTRON_MIRROR="https://npmmirror.com/mirrors/electron/"
> npm run install:electron
> ```

## 脚本

| 命令 | 说明 |
| --- | --- |
| `npm run dev` | 启动 Electron 开发模式（渲染进程热更新） |
| `npm run build` | 构建主进程、预加载脚本与渲染进程到 `out/` |
| `npm run preview` | 以构建产物启动 |
| `npm run typecheck` | 对 Node 侧与 Web 侧分别做类型检查 |
| `npm run build:win` / `build:mac` / `build:linux` | 打包安装包到 `release/` |

## 架构

```
src/
  shared/types.ts          主进程与渲染进程共享的数据结构
  main/
    index.ts               应用生命周期、窗口、托盘、IPC 注册
    sync/
      engine.ts            同步引擎：扫描、差异比对、任务队列、监听、持久化
      remote.ts            远端适配器接口 + Mock / HTTP 实现
  preload/index.ts         contextBridge 暴露 window.syncApi
  renderer/                Vue 3 界面
```

- **同步引擎**运行在主进程，渲染进程只通过 `window.syncApi`（IPC）读写状态，保证窗口隐藏到托盘时同步不受影响。
- **远端适配器**：实现 `RemoteAdapter` 接口即可接入新协议；当前内置：
  - `mock`：内存远端，开箱即用，重启后清空。
  - `http`：REST 契约如下（鉴权头 `Authorization: Bearer <token>`）：
    - `GET {baseUrl}/health` — 连接检测
    - `GET {baseUrl}/files` — 返回 `RemoteFileMeta[]`
    - `GET {baseUrl}/files/{path}` — 文件内容，响应头 `x-file-hash`、`x-file-mtime`
    - `PUT {baseUrl}/files/{path}` — 上传文件内容，请求头 `x-file-hash`、`x-file-mtime`
    - `DELETE {baseUrl}/files/{path}` — 删除文件
- **状态持久化**：配置、文件索引、上次同步时间保存在 `app.getPath('userData')/sync-state.json`，日志仅保留最近 200 条。
- **冲突策略**：两端内容不同时以修改时间较新的一方为准，并在日志中记录警告；冲突副本等策略可在 `engine.ts` 的 `plan()` 中扩展。
- **监听与防抖**：`chokidar` 监听本地目录，忽略点文件与 `.doprint-tmp` 临时文件，变更后 800ms 防抖再触发同步。

## 可扩展点

- 大文件分片 / 断点续传：在 `engine.ts` 的 `execute()` 中替换上传下载实现。
- 删除墓碑与多端并发：当前借助上次同步索引判断删除，正式场景可引入版本号或 change token。
- 鉴权登录：在设置页接入 OAuth / 设备码流程，把 token 存入系统安全存储（`safeStorage`）。
- 增量哈希缓存：`scanLocal()` 可按 `mtime + size` 缓存哈希结果。
