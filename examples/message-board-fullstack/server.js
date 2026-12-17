import { createServer } from 'node:http';
import { mkdir, readFile, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(__dirname, 'public');
const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'messages.db');
const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || '127.0.0.1';

const MAX_CONTENT_LENGTH = 200;
const MAX_NAME_LENGTH = 40;
const MAX_BODY_BYTES = 64 * 1024;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

function openDatabase() {
  if (!existsSync(DATA_DIR)) mkdir(DATA_DIR, { recursive: true });
  const db = new DatabaseSync(DB_FILE);
  db.exec('PRAGMA busy_timeout = 3000;');

  const tableExists = db
    .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'messages'")
    .all().length > 0;

  db.exec(`
    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL DEFAULT '匿名同学',
      content TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  if (!tableExists) {
    const seed = db.prepare('INSERT INTO messages (name, content, created_at) VALUES (?, ?, ?)');
    const now = Date.now();
    seed.run('小林', '图书馆三楼靠窗的位置，下午的阳光很好。', new Date(now - 95 * 60000).toISOString());
    seed.run('阿澄', '周五晚自习后操场集合，一起练接力。', new Date(now - 240 * 60000).toISOString());
    seed.run('匿名同学', '食堂二楼新出的番茄牛腩饭值得一试。', new Date(now - 760 * 60000).toISOString());
    console.log('已创建数据库并写入 3 条示例留言。');
  }

  return db;
}

let db;
try {
  db = openDatabase();
} catch (error) {
  console.error('无法启动数据库。请确认 Node.js 版本不低于 22.5（推荐 24）。');
  console.error(error);
  process.exit(1);
}

function sendJson(res, status, body, headers = {}) {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(payload),
    'Cache-Control': 'no-store',
    ...headers,
  });
  res.end(payload);
}

function sendError(res, status, code, message, field) {
  sendJson(res, status, {
    ok: false,
    error: { code, message, ...(field ? { field } : {}) },
  });
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(Object.assign(new Error('请求体过大。'), { status: 413, code: 'PAYLOAD_TOO_LARGE' }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function listMessages() {
  return db
    .prepare(
      'SELECT id, name, content, created_at AS createdAt FROM messages ORDER BY id DESC LIMIT 200',
    )
    .all();
}

function createMessage(input) {
  const rawContent = input && typeof input.content === 'string' ? input.content.trim() : '';
  const rawName = input && typeof input.name === 'string' ? input.name.trim() : '';

  if (!rawContent) {
    return { error: { status: 400, code: 'EMPTY_CONTENT', message: '留言内容不能为空。', field: 'content' } };
  }
  if (rawContent.length > MAX_CONTENT_LENGTH) {
    return {
      error: {
        status: 400,
        code: 'TOO_LONG',
        message: `留言内容最多 ${MAX_CONTENT_LENGTH} 个字符。`,
        field: 'content',
      },
    };
  }
  if (rawName.length > MAX_NAME_LENGTH) {
    return {
      error: {
        status: 400,
        code: 'NAME_TOO_LONG',
        message: `昵称最多 ${MAX_NAME_LENGTH} 个字符。`,
        field: 'name',
      },
    };
  }

  const name = rawName || '匿名同学';
  const createdAt = new Date().toISOString();
  const result = db
    .prepare('INSERT INTO messages (name, content, created_at) VALUES (?, ?, ?)')
    .run(name, rawContent, createdAt);

  return {
    message: {
      id: Number(result.lastInsertRowid),
      name,
      content: rawContent,
      createdAt,
    },
  };
}

async function handleApi(req, res) {
  if (req.method === 'GET') {
    const data = listMessages();
    sendJson(res, 200, { ok: true, data, count: data.length });
    return;
  }

  if (req.method === 'POST') {
    let raw;
    try {
      raw = await readBody(req);
    } catch (error) {
      sendError(res, error.status || 400, error.code || 'BAD_REQUEST', error.message || '无法读取请求体。');
      return;
    }

    let payload;
    try {
      payload = raw ? JSON.parse(raw) : {};
    } catch {
      sendError(res, 400, 'BAD_JSON', '请求体不是有效的 JSON。');
      return;
    }

    const { message, error } = createMessage(payload);
    if (error) {
      sendError(res, error.status, error.code, error.message, error.field);
      return;
    }
    sendJson(res, 201, { ok: true, message });
    return;
  }

  res.setHeader('Allow', 'GET, POST');
  sendError(res, 405, 'METHOD_NOT_ALLOWED', '这个接口只支持 GET 和 POST。');
}

async function serveStatic(req, res, pathname) {
  const relative = pathname === '/' ? 'index.html' : decodeURIComponent(pathname).replace(/^\/+/, '');
  const filePath = path.normalize(path.join(PUBLIC_DIR, relative));

  if (!filePath.startsWith(PUBLIC_DIR)) {
    sendError(res, 403, 'FORBIDDEN', '不能访问这个路径。');
    return;
  }

  try {
    const info = await stat(filePath);
    if (!info.isFile()) throw new Error('not a file');
    const data = await readFile(filePath);
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[path.extname(filePath).toLowerCase()] || 'application/octet-stream',
      'Content-Length': data.length,
      'Cache-Control': pathname === '/' ? 'no-store' : 'public, max-age=300',
    });
    res.end(data);
  } catch {
    sendError(res, 404, 'NOT_FOUND', `找不到 ${pathname}。`);
  }
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);

  try {
    if (url.pathname === '/api/messages') {
      await handleApi(req, res);
      return;
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      sendError(res, 405, 'METHOD_NOT_ALLOWED', '静态页面只支持 GET。');
      return;
    }
    await serveStatic(req, res, url.pathname);
  } catch (error) {
    console.error('请求处理失败：', error);
    if (!res.headersSent) {
      sendError(res, 500, 'INTERNAL_ERROR', '服务器内部错误，请查看启动窗口的日志。');
    } else {
      res.end();
    }
  }
});

server.listen(PORT, HOST, () => {
  console.log('');
  console.log('  校园留言板全栈版已启动');
  console.log(`  本地地址：http://localhost:${PORT}`);
  console.log(`  数据文件：${DB_FILE}`);
  console.log('  提示：这是第 7 课的成品示例，不是学习平台。');
  console.log('  学习平台：在项目根目录运行 start-platform.ps1，打开 http://localhost:5173');
  console.log('  按 Ctrl + C 停止服务');
  console.log('');
});

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`端口 ${PORT} 已被占用。可以换一个端口启动：`);
    console.error('  PowerShell: $env:PORT=3001; node server.js');
    process.exit(1);
  }
  console.error('服务器启动失败：', error);
  process.exit(1);
});

function shutdown() {
  console.log('\n正在停止服务…');
  server.close(() => {
    try {
      db.close();
    } catch {
      // 忽略关闭时的错误
    }
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
