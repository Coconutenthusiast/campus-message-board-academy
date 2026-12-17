import { initDatabase, insertMessage, listMessages } from './database';
import type { ApiEnvelope, ApiRules, HttpMethod, MessageRecord } from '../types';

export interface MockRequest {
  method: string;
  path: string;
  bodyText: string;
}

export interface MockResponse {
  status: number;
  statusText: string;
  body: ApiEnvelope;
  durationMs: number;
}

const STATUS_TEXT: Record<number, string> = {
  200: 'OK',
  201: 'Created',
  400: 'Bad Request',
  404: 'Not Found',
  405: 'Method Not Allowed',
  500: 'Internal Server Error',
};

function normalizePath(input: string): string {
  const raw = input.trim();
  if (!raw) return '/';
  let pathname = raw;
  try {
    if (/^https?:\/\//i.test(raw)) {
      pathname = new URL(raw).pathname;
    } else {
      pathname = raw.split('?')[0].split('#')[0];
    }
  } catch {
    pathname = raw.split('?')[0].split('#')[0];
  }
  if (!pathname.startsWith('/')) pathname = `/${pathname}`;
  if (pathname.length > 1 && pathname.endsWith('/')) pathname = pathname.slice(0, -1);
  return pathname;
}

function errorEnvelope(code: string, message: string, field?: string): ApiEnvelope {
  return {
    ok: false,
    error: { code, message, ...(field ? { field } : {}) },
  };
}

export async function handleMockRequest(
  request: MockRequest,
  rules: ApiRules,
): Promise<MockResponse> {
  const started = performance.now();
  const method = request.method.toUpperCase() as HttpMethod;
  const path = normalizePath(request.path);

  await initDatabase();

  const finish = (status: number, body: ApiEnvelope): MockResponse => ({
    status,
    statusText: STATUS_TEXT[status] ?? 'Unknown',
    body,
    durationMs: Math.max(1, Math.round(performance.now() - started)),
  });

  if (path !== '/api/messages') {
    return finish(404, errorEnvelope('NOT_FOUND', `接口 ${path} 不存在，本课使用 /api/messages。`));
  }

  if (method === 'GET') {
    const data = listMessages();
    return finish(200, { ok: true, data, count: data.length });
  }

  if (method !== 'POST') {
    return finish(405, errorEnvelope('METHOD_NOT_ALLOWED', `接口不支持 ${method} 方法。`));
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(request.bodyText.trim());
  } catch {
    return finish(
      400,
      errorEnvelope(
        'BAD_JSON',
        '请求体不是有效的 JSON。请使用双引号包裹字段名和字符串，例如 {"content":"你好"}。',
      ),
    );
  }

  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    return finish(400, errorEnvelope('BAD_JSON', '请求体必须是一个 JSON 对象，例如 {"content":"你好"}。'));
  }

  const payload = parsed as Record<string, unknown>;
  const content = typeof payload.content === 'string' ? payload.content.trim() : '';
  const name = typeof payload.name === 'string' ? payload.name.trim() : '';

  if (rules.requireContent && !content) {
    return finish(400, errorEnvelope('EMPTY_CONTENT', '留言内容不能为空。', 'content'));
  }
  if (content.length > rules.maxLength) {
    return finish(
      400,
      errorEnvelope(
        'TOO_LONG',
        `留言内容最多 ${rules.maxLength} 个字符，当前是 ${content.length} 个。`,
        'content',
      ),
    );
  }
  if (rules.requireName && !name) {
    return finish(400, errorEnvelope('NAME_REQUIRED', '昵称不能为空，请填写一个昵称。', 'name'));
  }
  if (name.length > 30) {
    return finish(400, errorEnvelope('NAME_TOO_LONG', '昵称最多 30 个字符。', 'name'));
  }

  const message: MessageRecord = insertMessage(name, content);
  return finish(201, { ok: true, message });
}
