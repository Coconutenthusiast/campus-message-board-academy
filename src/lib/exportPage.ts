import { buildDocument, effectiveProject } from './preview';
import type { ProgressState } from '../types';

const EXPORT_CSS = `
.export-credit {
  position: fixed;
  left: 16px;
  right: 16px;
  bottom: 16px;
  z-index: 50;
  max-width: 880px;
  margin: 0 auto;
  padding: 10px 14px;
  border: 1px solid #e4ddcd;
  border-radius: 12px;
  background: rgba(255, 253, 248, 0.96);
  color: #5b665f;
  font-size: 12px;
  line-height: 1.55;
  box-shadow: 0 10px 30px rgba(40, 55, 48, 0.12);
  backdrop-filter: blur(6px);
}

.export-credit strong {
  color: #175c50;
}

@media (max-width: 600px) {
  .export-credit {
    left: 10px;
    right: 10px;
    bottom: 10px;
    font-size: 11px;
  }
}
`;

const EXPORT_NOTE = `<div class="export-credit"><strong>静态离线演示版</strong>：这个页面由「校园留言板 · 网站搭建学习平台」导出。留言保存在当前浏览器的 localStorage 中，不会上传到服务器；换浏览器或清除站点数据后会重置。需要真正持久化与多人共享，请使用全栈版 Node.js + SQLite。</div>`;

const LOCAL_API_SCRIPT = `
(function () {
  var STORAGE_KEY = 'campus-board-export-messages-v1';
  var memory = null;
  function nowMinus(minutes) {
    return new Date(Date.now() - minutes * 60000).toISOString();
  }
  var seed = [
    { id: 3, name: '匿名同学', content: '食堂二楼新出的番茄牛腩饭值得一试。', createdAt: nowMinus(760) },
    { id: 2, name: '阿澄', content: '周五晚自习后操场集合，一起练接力。', createdAt: nowMinus(240) },
    { id: 1, name: '小林', content: '图书馆三楼靠窗的位置，下午的阳光很好。', createdAt: nowMinus(95) }
  ];
  function load() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (error) {}
    if (memory) return memory;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(seed)); } catch (error) {}
    memory = seed;
    return seed;
  }
  function save(messages) {
    memory = messages;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(messages)); } catch (error) {}
  }
  function json(status, body) {
    return Promise.resolve(new Response(JSON.stringify(body), {
      status: status,
      headers: { 'Content-Type': 'application/json' }
    }));
  }
  function pathOf(input) {
    try {
      var raw = typeof input === 'string' ? input : (input && input.url) || '';
      var pathname = new URL(raw, window.location.href).pathname;
      if (pathname.length > 1 && pathname.charAt(pathname.length - 1) === '/') {
        pathname = pathname.slice(0, -1);
      }
      return pathname || '/';
    } catch (error) {
      return '';
    }
  }
  var nativeFetch = window.fetch ? window.fetch.bind(window) : null;
  window.fetch = function (input, init) {
    init = init || {};
    if (pathOf(input) !== '/api/messages') {
      if (nativeFetch) return nativeFetch(input, init);
      return Promise.reject(new Error('当前环境不支持网络请求'));
    }
    var method = String(init.method || (input && input.method) || 'GET').toUpperCase();
    var messages = load();
    if (method === 'GET') {
      return json(200, { ok: true, data: messages, count: messages.length });
    }
    if (method !== 'POST') {
      return json(405, { ok: false, error: { code: 'METHOD_NOT_ALLOWED', message: '只支持 GET 和 POST。' } });
    }
    var payload;
    try {
      payload = JSON.parse(String(init.body || '{}'));
    } catch (error) {
      return json(400, { ok: false, error: { code: 'BAD_JSON', message: '请求体不是有效的 JSON。' } });
    }
    var content = payload && typeof payload.content === 'string' ? payload.content.trim() : '';
    var name = payload && typeof payload.name === 'string' ? payload.name.trim() : '';
    if (!content) {
      return json(400, { ok: false, error: { code: 'EMPTY_CONTENT', message: '留言内容不能为空。' } });
    }
    if (content.length > 200) {
      return json(400, { ok: false, error: { code: 'TOO_LONG', message: '留言内容最多 200 个字符。' } });
    }
    var nextId = messages.reduce(function (max, item) { return Math.max(max, item.id || 0); }, 0) + 1;
    var message = {
      id: nextId,
      name: name || '匿名同学',
      content: content,
      createdAt: new Date().toISOString()
    };
    messages = [message].concat(messages);
    save(messages);
    return json(201, { ok: true, message: message });
  };
})();
`;

export function buildExportPage(progress: ProgressState): string {
  const files = effectiveProject(progress, 7, { forExport: true });
  return buildDocument(files, {
    includeBridge: false,
    preludeScript: LOCAL_API_SCRIPT,
    extraCss: EXPORT_CSS,
    extraBodyHtml: EXPORT_NOTE,
    title: '校园留言板 · 我的作品',
    previewId: 'export-preview',
  });
}

export function downloadHtml(html: string, filename = 'campus-message-board.html'): void {
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.rel = 'noopener';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export function fullstackZipUrl(): string {
  const embedded = (window as Window & { __FULLSTACK_ZIP_DATA_URL__?: string })
    .__FULLSTACK_ZIP_DATA_URL__;
  if (embedded) return embedded;
  const base = import.meta.env.BASE_URL || '/';
  return `${base.endsWith('/') ? base : `${base}/`}downloads/message-board-fullstack.zip`;
}
