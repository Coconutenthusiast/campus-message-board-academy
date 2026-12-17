# 校园留言板 · 全栈版（Node.js + SQLite）

> **注意：这不是学习平台。** 这是「校园留言板 · 网站搭建学习与实操平台」第 7 课的成品示例，只包含留言板本身。
> 想上七节课、做 HTML/CSS/JS/API/SQL 实操，请回到课程项目根目录运行 `start-platform.ps1`（或 `npm run dev`），打开 <http://localhost:5173>。
> 本项目的 3000 端口只是课程最终产出的展示，不提供课程内容。

这是「校园留言板 · 网站搭建学习与实操平台」附带的全栈示例：真实 HTTP 服务、真实接口、真实 SQLite 文件。**零第三方依赖**，不需要 `npm install`。

## 1. 环境要求

- Node.js **22.5 及以上**（推荐 **24**，本项目使用内置的 `node:sqlite`）
- Windows PowerShell（`start.ps1`）或任意终端
- 无需数据库服务、无需 Docker、无需联网

检查版本：

```powershell
node --version
```

## 2. 启动

在解压后的 `message-board-fullstack` 目录中打开 PowerShell：

```powershell
powershell -ExecutionPolicy Bypass -File .\start.ps1
```

或者手动启动：

```powershell
node .\server.js
```

看到下面的输出就成功了：

```
  校园留言板全栈版已启动
  本地地址：http://localhost:3000
  数据文件：...\data\messages.db
```

浏览器打开 <http://localhost:3000>。停止服务按 `Ctrl + C`。

端口被占用时可以换端口：

```powershell
$env:PORT = 3001
node .\server.js
```

## 3. 目录结构

```
message-board-fullstack/
├─ server.js             # HTTP 服务 + 接口 + SQLite（全部逻辑）
├─ start.ps1             # PowerShell 启动脚本（检查 Node 版本）
├─ package.json          # type: module，npm start 等价于 node server.js
├─ public/
│  ├─ index.html         # 留言板页面
│  ├─ styles.css         # 页面样式
│  └─ app.js             # 调用接口、渲染列表、表单校验
└─ data/                 # 首次启动自动创建
   └─ messages.db        # SQLite 数据库文件（真正的持久化）
```

## 4. 接口说明

### GET /api/messages

读取全部留言（最新在前，最多 200 条）。

```powershell
Invoke-RestMethod http://localhost:3000/api/messages
```

响应示例：

```json
{
  "ok": true,
  "data": [
    { "id": 3, "name": "小林", "content": "图书馆三楼靠窗的位置，下午的阳光很好。", "createdAt": "2026-12-09T09:12:00.000Z" }
  ],
  "count": 3
}
```

### POST /api/messages

新增留言，字段与服务端校验和平台模拟版一致：

| 字段 | 必填 | 规则 |
| --- | --- | --- |
| `content` | 是 | 去掉首尾空格后不能为空，最多 200 字 |
| `name` | 否 | 留空自动使用「匿名同学」，最多 40 字 |

成功返回 **201**：

```json
{
  "ok": true,
  "message": { "id": 4, "name": "测试同学", "content": "重启后我还在", "createdAt": "..." }
}
```

失败返回 **400**，并带有错误码：

```json
{ "ok": false, "error": { "code": "EMPTY_CONTENT", "message": "留言内容不能为空。", "field": "content" } }
```

错误码一览：

| 状态码 | code | 说明 |
| --- | --- | --- |
| 400 | `BAD_JSON` | 请求体不是合法 JSON |
| 400 | `EMPTY_CONTENT` | 内容为空 |
| 400 | `TOO_LONG` | 内容超过 200 字 |
| 400 | `NAME_TOO_LONG` | 昵称超过 40 字 |
| 405 | `METHOD_NOT_ALLOWED` | 接口只支持 GET / POST |
| 413 | `PAYLOAD_TOO_LARGE` | 请求体超过 64 KB |

### 用 curl 提交中文留言（推荐，避免 PowerShell 5 编码问题）

```powershell
curl.exe -s -X POST http://localhost:3000/api/messages `
  -H "Content-Type: application/json" `
  --data-binary '{\"name\":\"测试同学\",\"content\":\"重启后我还在\"}'
```

或使用 PowerShell 并显式声明 UTF-8：

```powershell
Invoke-RestMethod -Method Post -Uri http://localhost:3000/api/messages `
  -ContentType "application/json; charset=utf-8" `
  -Body '{"name":"测试同学","content":"重启后我还在"}'
```

## 5. 验证持久化

1. 启动服务，提交一条留言。
2. 按 `Ctrl + C` 停止，再执行 `node .\server.js`。
3. 重新执行 `Invoke-RestMethod http://localhost:3000/api/messages`，刚提交的留言仍然存在。

也可以直接用 SQLite 文件确认：`data/messages.db` 在重启前后持续保留数据。

## 6. 恢复示例数据

停止服务，删除 `data` 文件夹或其中的 `messages.db`，再次启动。服务发现没有 `messages` 表时会重新建表并写入 3 条示例留言。

```powershell
Remove-Item -Recurse -Force .\data
node .\server.js
```

## 7. 与平台内模拟版的区别

| | 平台模拟版 | 本项目（全栈版） |
| --- | --- | --- |
| 接口 | 浏览器内函数模拟 | 真实 HTTP 服务 |
| 数据库 | 浏览器内 SQLite（sql.js） | Node.js 内置 SQLite 文件 |
| 持久化 | 当前浏览器 localStorage | `data/messages.db` 磁盘文件 |
| 多人访问 | 不支持 | 局域网内可访问（把 HOST 改为 `0.0.0.0`） |

## 8. 发布建议

- 本机演示：直接运行即可。
- 分享给同学：把 `HOST` 环境变量设为 `0.0.0.0`，使用本机局域网 IP 访问；注意防火墙放行端口。
- 公网部署：需要支持 Node.js 22.5+ 且带持久化磁盘的环境。静态托管（Netlify、GitHub Pages）**不能**运行本服务。
- 生产环境请补充：请求频率限制、日志、HTTPS 反向代理和数据库备份。

## 9. 可继续练习的方向

- 增加昵称必填开关，观察前后端校验的差别。
- 增加删除留言接口 `DELETE /api/messages/:id` 和对应按钮。
- 为留言增加分页（`LIMIT` / `OFFSET`）。
- 把内联样式拆成多套主题，练习 CSS 变量。
