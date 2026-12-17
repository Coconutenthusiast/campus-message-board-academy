# 校园留言板 · 网站搭建学习与实操模拟平台

面向零基础学习者的七节课实战平台：从 HTML 结构、CSS 样式、JavaScript 交互，到 HTTP 接口、后端校验、SQLite 查询，最后导出作品并下载真实的全栈项目。

整个平台是纯前端单页应用，课程、模拟 API、浏览器内 SQLite 判题全部随站点打包，**无需注册、无需后端即可学习**。

## 先确认：你要打开的是学习平台

| 你想做什么 | 启动方式 | 打开地址 |
| --- | --- | --- |
| **上七节课、做实操**（学习平台） | 项目根目录运行 `.\start-platform.ps1` 或 `npm run dev` | <http://localhost:5173> |
| 查看第 7 课产出的成品留言板 | 进入 `examples/message-board-fullstack` 运行 `start.ps1` | <http://localhost:3000> |

> **只启动全栈示例并打开 3000，看到的是课程最后产出的留言墙，不是学习平台。**
> 学习平台必须从项目根目录启动，地址是 5173（生产预览是 4173）。

## 快速开始

环境要求：Node.js 18+（推荐 20/22/24），npm。

最简单的方式（会自动安装依赖并打开浏览器）：

```powershell
.\start-platform.ps1
```

如果 PowerShell 阻止运行脚本：

```powershell
powershell -ExecutionPolicy Bypass -File .\start-platform.ps1
```

也可以手动启动：

```powershell
npm install
npm run dev
```

浏览器打开终端提示的地址（默认 <http://127.0.0.1:5173>）。启动后首页就是课程入口，点击「开始学习」进入第 1 课，右侧工作台可直接改代码、运行并检查任务。

生产构建与本地预览：

```powershell
npm run build
npm run preview
```

预览地址默认 <http://127.0.0.1:4173>。

## 无需服务器：单文件离线版

希望“点开就能学”，不启动任何服务时：

```powershell
npm run build:single
```

产物是 **`dist-single/campus-learning-platform.html`**（约 1.28 MB）。双击用 Chrome/Edge 打开即可，JS、CSS、SQLite wasm、全栈下载包都已内联，断网也能用。

- 适合发给同学、拷到 U 盘或网盘后直接打开
- 七节课、实时预览、判题、模拟 API、SQLite、导出与下载全部可用
- 学习进度和草稿仍保存在当前浏览器的 localStorage
- 第 7 课下载的真实全栈项目仍需 Node.js 才能运行，单文件版只负责学习与模拟

如果需要一个可分享的网址：把 `dist/` 部署到任意静态托管（Netlify、Vercel、GitHub Pages、OSS 等），或者只上传这个单文件 HTML，都可以直接用链接打开。项目使用 HashRouter，不需要服务器重写规则。

## 七节课

| 课 | 主题 | 实操内容 | 工作台 |
| --- | --- | --- | --- |
| 1 | HTML 结构 | 标题、3 条留言、留言表单 | 代码编辑器 + 隔离预览 |
| 2 | CSS 样式 | 卡片、间距、按钮、窄屏规则 | 代码编辑器 + 隔离预览 |
| 3 | JavaScript | 拦截提交、空内容提示、追加留言 | 代码编辑器 + 交互测试 |
| 4 | HTTP 与 API | GET / POST、201 与请求历史 | 模拟接口实验台 |
| 5 | 后端校验 | 空内容 400、超长 400、规则开关 | 模拟接口实验台 |
| 6 | SQLite | SELECT、WHERE、INSERT、行数变化 | 浏览器内 SQLite 实验台 |
| 7 | 发布与交付 | 导出独立 HTML、下载全栈项目 | 导出与部署 |

每节课包含：学习目标、概念讲解、两级提示、任务检查、常见错误、通过条件。检查依据是页面实际运行结果、接口真实响应和 SQL 查询结果，允许多种正确写法。

## 主要能力

- **零安装实操**：代码在沙箱 iframe 中运行，错误会翻译成中文并定位到行。
- **模拟后端**：`GET /api/messages`、`POST /api/messages`，支持 200/201/400、`EMPTY_CONTENT`、`TOO_LONG`、`NAME_REQUIRED` 等错误码。
- **浏览器 SQLite**：sql.js 在浏览器内运行，数据持久化到 localStorage，支持 SELECT / WHERE / INSERT。
- **进度保存**：草稿、已完成课程、请求历史、查询历史、校验规则自动保存在当前浏览器。
- **响应式工作台**：桌面三栏（课程指引 / 编辑区 / 运行结果），窄屏切换为三个标签页。
- **成果可带走**：导出包含自己修改的独立 HTML；下载 Node.js + SQLite 全栈项目压缩包。
- **键盘操作**：`Ctrl + Enter` 运行/发送，`Ctrl + Shift + Enter` 检查，`Ctrl + S` 保存。

## 目录结构

```
.
├─ start-platform.ps1  # 小白一键启动学习平台（自动装依赖、打开 5173）
├─ index.html
├─ package.json
├─ vite.config.ts
├─ tsconfig.json
├─ src/
│  ├─ main.tsx / App.tsx / index.css
│  ├─ pages/            # 首页、课程路线、课程页
│  ├─ components/       # 工作台、编辑器、预览、API/DB/发布实验台
│  ├─ data/             # 七节课内容、起始/参考代码
│  ├─ lib/              # 判题、模拟后端、SQLite、导出、错误解释
│  └─ state/            # 全局进度与草稿状态
├─ scripts/
│  └─ build-single.mjs  # 生成无需服务器的单文件 HTML
├─ public/
│  └─ downloads/        # message-board-fullstack.zip（构建时复制到 dist）
├─ examples/
│  └─ message-board-fullstack/   # 全栈项目源码（zip 的来源）
├─ dist/                # npm run build 产物（静态托管）
└─ dist-single/         # npm run build:single 产物（双击即用的单文件）
```

## 数据与存储

| 内容 | 存储位置 | 说明 |
| --- | --- | --- |
| 课程进度、草稿、历史、规则 | `localStorage`：`campus-board:progress:v1` | 清理站点数据会重置 |
| 浏览器 SQLite | `localStorage`：`campus-board:sqlite:v1` | 第 6 课「重置本课」可恢复 3 条示例 |
| 导出的静态网页 | 浏览器下载 | 留言写入该页面的 localStorage，仅演示 |
| 全栈项目数据 | 全栈包内 `data/messages.db` | 真实磁盘持久化，重启服务不丢 |

站点使用 HashRouter，构建产物可以直接放到任意静态托管（Netlify、GitHub Pages、OSS 等），不需要服务器重写规则。

## 全栈示例（随项目下载）

**注意：这是第 7 课的成品示例，不是学习平台。** 它演示课程最后得到的留言板，本身不包含课程内容。想上课请在项目根目录运行 `start-platform.ps1`，打开 <http://localhost:5173>。

源码位于 [examples/message-board-fullstack](examples/message-board-fullstack)，下载包为 `public/downloads/message-board-fullstack.zip`。

要求 Node.js 22.5+（推荐 24），零第三方依赖：

```powershell
cd message-board-fullstack
powershell -ExecutionPolicy Bypass -File .\start.ps1
# 或 node .\server.js
```

打开 <http://localhost:3000>。详细接口、校验规则、持久化验证和部署建议见包内 `README.md`。

## 验证清单

```powershell
# 1. 类型检查 + 生产构建
npm run build

# 2. 本地预览生产包（保持运行，另开一个终端）
npm run preview

# 3. 自动化验收：七课判题、导出下载、窄屏布局、全栈持久化
npm run test:e2e

# 4. 生成并验收无需服务器的单文件版
npm run build:single
npm run test:offline

# 5. 全栈包
cd examples/message-board-fullstack
node .\server.js
Invoke-RestMethod http://localhost:3000/api/messages
curl.exe -s -X POST http://localhost:3000/api/messages -H "Content-Type: application/json" --data-binary '{\"name\":\"测试同学\",\"content\":\"重启后我还在\"}'
# Ctrl + C 后重新启动，再次 GET，确认新留言仍在
```

浏览器内建议检查：

1. 首页 → 开始学习 → 第 1 课，修改标题后点击「检查任务」。
2. 修改后刷新页面，草稿与进度仍在。
3. 「重置本课」后恢复起始代码。
4. 第 4/5 课发送空内容，确认返回 400；发送有效留言，确认返回 201。
5. 第 6 课执行 `SELECT * FROM messages;`，新增留言后行数从 3 变为 4。
6. 第 7 课导出 HTML，打开导出的文件确认包含自己的修改；下载 zip 并启动。

## 技术栈

- Vite 6 + React 18 + TypeScript
- react-router-dom（HashRouter）
- sql.js（浏览器内 SQLite，wasm 随构建打包）
- Node.js 内置 `node:sqlite`（全栈示例，零依赖）

## 已知限制

- 模拟 API 与浏览器 SQLite 只在当前浏览器会话/存储中有效，不是真实服务器。
- 清理浏览器站点数据会丢失进度、草稿和示例数据库。
- 导出的静态网页没有真实后端，留言只写入页面自身的 localStorage。
- 全栈版需要 Node.js 22.5+；静态托管平台无法运行它。
- 课程判题基于浏览器运行结果，极少数浏览器差异可能需要手动重跑检查。
