import initSqlJs, { type Database, type SqlJsStatic } from 'sql.js';
import wasmUrl from 'sql.js/dist/sql-wasm.wasm?url';
import type { MessageRecord, QueryResult } from '../types';

const DB_STORAGE_KEY = 'campus-board:sqlite:v1';

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL DEFAULT '匿名同学',
    content TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
`;

const SEED_MESSAGES: Array<{ name: string; content: string; minutesAgo: number }> = [
  { name: '小林', content: '图书馆三楼靠窗的位置，下午的阳光很好。', minutesAgo: 95 },
  { name: '阿澄', content: '周五晚自习后操场集合，一起练接力。', minutesAgo: 240 },
  { name: '匿名同学', content: '食堂二楼新出的番茄牛腩饭值得一试。', minutesAgo: 760 },
];

let runtime: SqlJsStatic | null = null;
let database: Database | null = null;
let initPromise: Promise<void> | null = null;

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return window.btoa(binary);
}

function base64ToBytes(base64: string): Uint8Array {
  const binary = window.atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

function persistDatabase(): void {
  if (!database) return;
  try {
    const data = database.export();
    window.localStorage.setItem(DB_STORAGE_KEY, bytesToBase64(data));
  } catch {
    // 存储空间不足或被禁用时，数据库仍保留在当前会话内存中。
  }
}

function tableExists(): boolean {
  if (!database) return false;
  const result = database.exec(
    "SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'messages'",
  );
  return Boolean(result[0]?.values?.length);
}

function seedDatabase(): void {
  if (!database) return;
  database.exec(SCHEMA);
  const insert = database.prepare(
    'INSERT INTO messages (name, content, created_at) VALUES (?, ?, ?)',
  );
  try {
    const now = Date.now();
    for (const seed of SEED_MESSAGES) {
      insert.run([
        seed.name,
        seed.content,
        new Date(now - seed.minutesAgo * 60 * 1000).toISOString(),
      ]);
    }
  } finally {
    insert.free();
  }
}

function createFreshDatabase(): Database {
  if (!runtime) throw new Error('SQLite 尚未初始化');
  const fresh = new runtime.Database();
  database = fresh;
  seedDatabase();
  persistDatabase();
  return fresh;
}

export async function initDatabase(): Promise<void> {
  if (database) return;
  if (!initPromise) {
    initPromise = (async () => {
      runtime = await initSqlJs({ locateFile: () => wasmUrl });
      let restored: Database | null = null;
      try {
        const stored = window.localStorage.getItem(DB_STORAGE_KEY);
        if (stored) {
          const candidate = new runtime.Database(base64ToBytes(stored));
          const hadTable = candidate.exec(
            "SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'messages'",
          )[0]?.values?.length;
          if (hadTable) {
            restored = candidate;
          } else {
            candidate.close();
          }
        }
      } catch {
        restored = null;
      }

      if (restored) {
        database = restored;
      } else {
        createFreshDatabase();
      }
    })();
  }
  await initPromise;
}

function ensureReady(): Database {
  if (!database) throw new Error('数据库还在加载，请稍后再试。');
  return database;
}

export function listMessages(): MessageRecord[] {
  const db = ensureReady();
  const result = db.exec(
    'SELECT id, name, content, created_at AS createdAt FROM messages ORDER BY id DESC LIMIT 100',
  );
  const table = result[0];
  if (!table) return [];
  return table.values.map((row) => ({
    id: Number(row[0]),
    name: String(row[1] ?? '匿名同学'),
    content: String(row[2] ?? ''),
    createdAt: String(row[3] ?? ''),
  }));
}

export function getMessageCount(): number {
  const db = ensureReady();
  const result = db.exec('SELECT COUNT(*) AS count FROM messages');
  return Number(result[0]?.values?.[0]?.[0] ?? 0);
}

export function insertMessage(name: string, content: string): MessageRecord {
  const db = ensureReady();
  const safeName = name.trim() || '匿名同学';
  const createdAt = new Date().toISOString();
  db.run('INSERT INTO messages (name, content, created_at) VALUES (?, ?, ?)', [
    safeName,
    content.trim(),
    createdAt,
  ]);
  const id = Number(db.exec('SELECT last_insert_rowid() AS id')[0]?.values?.[0]?.[0] ?? 0);
  persistDatabase();
  return { id, name: safeName, content: content.trim(), createdAt };
}

export function translateSqlError(raw: string): string {
  if (/no such table:\s*([\w]+)/i.test(raw)) {
    const name = raw.match(/no such table:\s*([\w]+)/i)?.[1] ?? '';
    return `找不到数据表「${name}」。本课的数据表名是 messages，请检查拼写。`;
  }
  if (/no such column:\s*([\w]+)/i.test(raw)) {
    const name = raw.match(/no such column:\s*([\w]+)/i)?.[1] ?? '';
    return `找不到字段「${name}」。可以先用 SELECT * FROM messages; 看看有哪些列。`;
  }
  if (/near "([^"]*)": syntax error/i.test(raw)) {
    const token = raw.match(/near "([^"]*)": syntax error/i)?.[1] ?? '';
    return `SQL 语法错误，问题出现在「${token}」附近。请检查关键字拼写、括号和引号是否成对。`;
  }
  if (/incomplete input/i.test(raw)) {
    return 'SQL 语句不完整，请检查是否漏写了引号、括号或分号。';
  }
  if (/UNIQUE constraint failed/i.test(raw)) {
    return '这条数据违反了唯一性约束，请换一个值再试。';
  }
  if (/NOT NULL constraint failed/i.test(raw)) {
    return '有必填字段没有填写，请补全后再执行。';
  }
  return `SQL 执行失败：${raw}`;
}

export function runQuery(sql: string): QueryResult {
  const db = ensureReady();
  const trimmed = sql.trim();
  if (!trimmed) throw new Error('请先输入一条 SQL 语句。');
  try {
    const results = db.exec(trimmed);
    const affected = db.getRowsModified();
    const last = results[results.length - 1];
    persistDatabase();
    if (last) {
      return {
        columns: last.columns,
        rows: last.values as (string | number | null)[][],
        affected,
        message: `查询成功，返回 ${last.values.length} 行。`,
      };
    }
    return {
      columns: [],
      rows: [],
      affected,
      message: `语句执行成功，影响 ${affected} 行。`,
    };
  } catch (error) {
    const raw = error instanceof Error ? error.message : String(error);
    throw new Error(translateSqlError(raw));
  }
}

export function resetDatabase(): void {
  if (database) {
    database.close();
    database = null;
  }
  initPromise = null;
  try {
    window.localStorage.removeItem(DB_STORAGE_KEY);
  } catch {
    // ignore
  }
  if (!runtime) {
    database = null;
    initPromise = null;
    void initDatabase();
    return;
  }
  createFreshDatabase();
}
