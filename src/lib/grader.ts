import { effectiveProject } from './preview';
import { buildDocument } from './preview';
import type {
  ApiEnvelope,
  ApiRequestRecord,
  CheckResult,
  Lesson,
  ProgressState,
  QueryRecord,
  TaskResult,
} from '../types';

interface PreviewError {
  message: string;
  kind: string;
  line: number;
  column: number;
  stack: string;
}

interface Sandbox {
  iframe: HTMLIFrameElement;
  win: Window & { __previewErrors?: PreviewError[] };
  doc: Document;
  cleanup: () => void;
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

async function openSandbox(html: string, width = 980, height = 1200, settle = 90): Promise<Sandbox> {
  const iframe = document.createElement('iframe');
  iframe.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms');
  iframe.setAttribute('aria-hidden', 'true');
  iframe.setAttribute('title', '自动检查用隔离页面');
  iframe.style.position = 'fixed';
  iframe.style.left = '-12000px';
  iframe.style.top = '0';
  iframe.style.width = `${width}px`;
  iframe.style.height = `${height}px`;
  iframe.style.border = '0';
  iframe.style.visibility = 'hidden';
  const loaded = new Promise<void>((resolve) => {
    iframe.addEventListener('load', () => resolve(), { once: true });
  });
  iframe.srcdoc = html;
  document.body.appendChild(iframe);
  await loaded;
  await wait(settle);
  const win = iframe.contentWindow as Sandbox['win'] | null;
  const doc = iframe.contentDocument;
  if (!win || !doc) {
    iframe.remove();
    throw new Error('无法创建隔离预览，请刷新页面后重试。');
  }
  return {
    iframe,
    win,
    doc,
    cleanup: () => iframe.remove(),
  };
}

function task(id: string, passed: boolean, detail: string): TaskResult {
  return { taskId: id, passed, detail };
}

function summarize(tasks: TaskResult[], successMessage: string): CheckResult {
  const passed = tasks.every((item) => item.passed);
  const firstFail = tasks.find((item) => !item.passed);
  return {
    passed,
    tasks,
    summary: passed ? successMessage : firstFail?.detail ?? '还有任务没有完成。',
  };
}

function runtimeErrors(win: Sandbox['win']): PreviewError[] {
  const errors = win.__previewErrors;
  if (!Array.isArray(errors)) return [];
  return errors.filter((item) => item.kind === 'runtime' || item.kind === 'promise');
}

function findMessageList(doc: Document): Element | null {
  return (
    doc.querySelector('#message-list') ??
    doc.querySelector('.message-list') ??
    doc.querySelector('ul')
  );
}

function findForm(doc: Document): HTMLFormElement | null {
  return (doc.querySelector('#message-form') ?? doc.querySelector('form')) as HTMLFormElement | null;
}

function findInput(doc: Document): HTMLInputElement | HTMLTextAreaElement | null {
  return (
    (doc.querySelector('#message-input') ??
      doc.querySelector('textarea') ??
      doc.querySelector('input[name="content"]')) as
      | HTMLInputElement
      | HTMLTextAreaElement
      | null
  );
}

function findTip(doc: Document): Element | null {
  return (
    doc.querySelector('#form-tip') ??
    doc.querySelector('.form-tip') ??
    doc.querySelector('[role="status"]') ??
    doc.querySelector('[aria-live="polite"]')
  );
}

function px(value: string): number {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function hasVisibleBackground(style: CSSStyleDeclaration): boolean {
  const color = style.backgroundColor.replace(/\s/g, '');
  const transparent = color === 'transparent' || color === 'rgba(0,0,0,0)';
  return !transparent || (style.backgroundImage !== 'none' && Boolean(style.backgroundImage));
}

async function gradeLesson1(progress: ProgressState): Promise<CheckResult> {
  const files = effectiveProject(progress, 1);
  const html = buildDocument({ ...files, js: '' }, { includeBridge: false });
  const sandbox = await openSandbox(html);
  try {
    const { doc } = sandbox;
    const h1 = doc.querySelector('h1');
    const titleText = h1?.textContent?.trim() ?? '';
    const titlePassed = titleText.includes('校园留言板');
    const titleDetail = !h1
      ? '没有找到 h1 标题。请保留页面顶部的 <h1> 标签。'
      : titlePassed
        ? '页面标题已经是「校园留言板」。'
        : `找到了 h1，但文字是「${titleText || '空'}」，还不是「校园留言板」。`;

    const list = findMessageList(doc);
    const items = list
      ? Array.from(list.querySelectorAll(':scope > li, li')).filter(
          (item) => (item.textContent ?? '').trim().length > 0,
        )
      : [];
    const listPassed = items.length >= 3;
    const listDetail = !list
      ? '没有找到留言列表。请保留 <ul id="message-list">。'
      : listPassed
        ? `留言列表里已经有 ${items.length} 条留言。`
        : `留言列表里目前只有 ${items.length} 条有效 li，还需要 ${3 - items.length} 条。`;

    const form = findForm(doc);
    const textarea = form?.querySelector('textarea') ?? null;
    const submit =
      form?.querySelector('button[type="submit"]') ??
      form?.querySelector('button') ??
      form?.querySelector('input[type="submit"]') ??
      null;
    const formPassed = Boolean(form && textarea && submit);
    const formDetail = !form
      ? '没有找到 <form> 表单。请在 main 里添加留言表单。'
      : !textarea
        ? '找到了表单，但里面没有 <textarea> 输入框。'
        : !submit
          ? '表单里缺少提交按钮。请添加 <button type="submit">发布留言</button>。'
          : '表单、输入框和提交按钮都已就位。';

    const tasks = [
      task('l1-title', titlePassed, titleDetail),
      task('l1-list', listPassed, listDetail),
      task('l1-form', formPassed, formDetail),
    ];
    return summarize(tasks, '第 1 课通过：标题、三条留言和表单都已完成。');
  } finally {
    sandbox.cleanup();
  }
}

async function gradeLesson2(progress: ProgressState): Promise<CheckResult> {
  const files = effectiveProject(progress, 2);
  const html = buildDocument({ ...files, js: '' }, { includeBridge: false });
  const sandbox = await openSandbox(html, 1100, 1200);
  try {
    const { doc, win } = sandbox;
    const list = findMessageList(doc);
    const card = list?.querySelector('li') ?? doc.querySelector('li');
    const button =
      (doc.querySelector('.message-form button') ??
        doc.querySelector('form button') ??
        doc.querySelector('button')) as Element | null;

    let cardPassed = false;
    let cardDetail = '没有找到留言卡片。请确认页面上有至少一条 li 留言。';
    let spacingPassed = false;
    let spacingDetail = '没有找到留言列表，无法检查间距。';
    let buttonPassed = false;
    let buttonDetail = '没有找到发布按钮。';

    if (card) {
      const style = win.getComputedStyle(card);
      const paddingTop = px(style.paddingTop);
      const radius = px(style.borderTopLeftRadius);
      const background = hasVisibleBackground(style);
      cardPassed = background && paddingTop >= 8 && radius >= 6;
      if (cardPassed) {
        cardDetail = `卡片背景、内边距（${paddingTop}px）和圆角（${radius}px）都符合要求。`;
      } else {
        const missing: string[] = [];
        if (!background) missing.push('可见背景');
        if (paddingTop < 8) missing.push('至少 8px 内边距');
        if (radius < 6) missing.push('至少 6px 圆角');
        cardDetail = `卡片还缺少：${missing.join('、')}。`;
      }
    }

    if (list && card) {
      const listStyle = win.getComputedStyle(list);
      const cardStyle = win.getComputedStyle(card);
      const gap = Math.max(px(listStyle.rowGap), px(cardStyle.marginBottom), px(cardStyle.marginTop));
      spacingPassed = gap >= 12;
      spacingDetail = spacingPassed
        ? `卡片间距为 ${Math.round(gap)}px，阅读起来很舒服。`
        : `卡片间距只有 ${Math.round(gap)}px，还差一点。给列表加 gap: 12px，或给 li 加 margin-bottom。`;
    }

    if (button) {
      const style = win.getComputedStyle(button);
      const paddingTop = px(style.paddingTop);
      const radius = px(style.borderTopLeftRadius);
      const background = hasVisibleBackground(style);
      const defaultGray = /^(rgb\(239,239,239\)|rgb\(240,240,240\))$/.test(
        style.backgroundColor.replace(/\s/g, ''),
      );
      buttonPassed = background && !defaultGray && paddingTop >= 8 && radius >= 6;
      if (buttonPassed) {
        buttonDetail = `按钮背景、内边距（${paddingTop}px）和圆角（${radius}px）都符合要求。`;
      } else {
        const missing: string[] = [];
        if (!background || defaultGray) missing.push('醒目背景色');
        if (paddingTop < 8) missing.push('至少 8px 上下内边距');
        if (radius < 6) missing.push('至少 6px 圆角');
        buttonDetail = `按钮还缺少：${missing.join('、')}。`;
      }
    }

    const cssText = progress.drafts.css.content;
    const mediaRegex = /@media[^{]*\([^)]*(?:max|min)-width\s*:\s*\d+px[^)]*\)[^{]*\{/i;
    const mediaPassed = mediaRegex.test(cssText);
    const mediaDetail = mediaPassed
      ? '已经找到窄屏 @media 规则，可以切换预览宽度观察效果。'
      : 'CSS 里还没有窄屏 @media 规则。请在末尾添加 @media (max-width: 600px) { ... }。';

    const tasks = [
      task('l2-cards', cardPassed, cardDetail),
      task('l2-spacing', spacingPassed, spacingDetail),
      task('l2-button', buttonPassed, buttonDetail),
      task('l2-responsive', mediaPassed, mediaDetail),
    ];
    return summarize(tasks, '第 2 课通过：卡片、间距、按钮和窄屏规则都完成了。');
  } finally {
    sandbox.cleanup();
  }
}

async function submitForm(win: Sandbox['win'], doc: Document, form: HTMLFormElement): Promise<void> {
  form.noValidate = true;
  const button = form.querySelector(
    'button[type="submit"], button:not([type]), input[type="submit"]',
  ) as HTMLElement | null;
  if (button) {
    button.click();
    return;
  }
  if (typeof form.requestSubmit === 'function') {
    form.requestSubmit();
    return;
  }
  form.dispatchEvent(
    new (win as unknown as typeof globalThis).Event('submit', { bubbles: true, cancelable: true }),
  );
}

async function gradeLesson3(progress: ProgressState): Promise<CheckResult> {
  const files = effectiveProject(progress, 3);
  const html = buildDocument(files, { includeBridge: true });
  const sandbox = await openSandbox(html, 1100, 1200, 180);
  try {
    const { doc, win } = sandbox;
    const form = findForm(doc);
    const input = findInput(doc);
    const list = findMessageList(doc);
    const tip = findTip(doc);

    if (!form || !input || !list) {
      const missing = [
        !form ? '表单' : '',
        !input ? '输入框' : '',
        !list ? '留言列表' : '',
      ].filter(Boolean);
      const detail = `缺少${missing.join('、')}，JavaScript 无法找到要操作的元素。请检查第 1 课的 id。`;
      const tasks = [
        task('l3-handler', false, detail),
        task('l3-empty', false, detail),
        task('l3-append', false, detail),
      ];
      return summarize(tasks, detail);
    }

    (win as unknown as { alert: () => void }).alert = () => undefined;
    (win as unknown as { confirm: () => boolean }).confirm = () => true;

    const initialCount = list.querySelectorAll('li').length;
    (win as unknown as { __gradeAlive?: string }).__gradeAlive = 'yes';
    input.value = '';
    input.dispatchEvent(new (win as unknown as typeof globalThis).Event('input', { bubbles: true }));
    input.dispatchEvent(new (win as unknown as typeof globalThis).Event('change', { bubbles: true }));
    await submitForm(win, doc, form);
    await wait(320);

    const aliveAfterEmpty = (win as unknown as { __gradeAlive?: string }).__gradeAlive === 'yes';
    const countAfterEmpty = list.querySelectorAll('li').length;
    const tipTextAfterEmpty = (tip?.textContent ?? '').trim();
    const emptyAdded = countAfterEmpty > initialCount;
    const emptyMessageOk = /不能为空|不能留空|请输入|为空|填写/.test(tipTextAfterEmpty);
    const emptyPassed = aliveAfterEmpty && !emptyAdded && emptyMessageOk;
    const emptyDetail = !aliveAfterEmpty
      ? '提交空表单后页面刷新了。请确认在 submit 处理函数里调用了 event.preventDefault()。'
      : emptyAdded
        ? '空内容也被添加到了留言列表。请先判断内容是否为空，再决定是否添加。'
        : !emptyMessageOk
          ? `空内容提交后，提示元素没有出现「不能为空」之类的中文提示（当前提示：${tipTextAfterEmpty || '空'}）。`
          : '空内容被正确拦截，并显示了中文提示。';

    const handlerPassed = aliveAfterEmpty;
    const handlerDetail = aliveAfterEmpty
      ? '已经找到表单，提交后页面没有刷新，事件处理生效。'
      : '提交表单后页面刷新了，说明 submit 事件没有被正确拦截。';

    let appendPassed = false;
    let appendDetail = '空内容测试未通过，暂时无法继续检查有效留言。';
    if (aliveAfterEmpty) {
      input.value = '自动检查留言 2026';
      input.dispatchEvent(new (win as unknown as typeof globalThis).Event('input', { bubbles: true }));
      input.dispatchEvent(new (win as unknown as typeof globalThis).Event('change', { bubbles: true }));
      await submitForm(win, doc, form);
      await wait(480);
      const aliveAfterValid = (win as unknown as { __gradeAlive?: string }).__gradeAlive === 'yes';
      const countAfterValid = list.querySelectorAll('li').length;
      const listText = (list.textContent ?? '').replace(/\s+/g, '');
      const added = countAfterValid > countAfterEmpty;
      const hasContent = listText.includes('自动检查留言2026');
      const cleared = String(input.value ?? '').trim() === '';
      appendPassed = aliveAfterValid && added && hasContent && cleared;
      if (appendPassed) {
        appendDetail = '有效留言已加入列表，输入框也被清空了。';
      } else {
        const missing: string[] = [];
        if (!aliveAfterValid) missing.push('页面保持不刷新');
        if (!added) missing.push('列表新增一条留言');
        if (!hasContent) missing.push('新留言显示输入的文字');
        if (!cleared) missing.push('清空输入框');
        appendDetail = `有效留言还缺少：${missing.join('、')}。`;
      }
    }

    const errors = runtimeErrors(win);
    const tasks = [
      task('l3-handler', handlerPassed, handlerDetail),
      task('l3-empty', emptyPassed, emptyDetail),
      task('l3-append', appendPassed, appendDetail),
    ];
    if (errors.length > 0) {
      const first = errors[0];
      tasks.push(
        task(
          'l3-runtime',
          false,
          `页面运行时出现错误：${first.message}${first.line ? `（第 ${first.line} 行附近）` : ''}`,
        ),
      );
    }
    const success = '第 3 课通过：表单提交、空内容提示和有效留言都工作正常。';
    if (errors.length > 0) {
      return { passed: false, tasks, summary: `页面还有运行错误：${errors[0].message}` };
    }
    return summarize(tasks, success);
  } finally {
    sandbox.cleanup();
  }
}

function env(record: ApiRequestRecord): ApiEnvelope {
  return record.response;
}

function bodyContent(body: ApiEnvelope): string {
  return body.message?.content ?? '';
}

function gradeLesson4(history: ApiRequestRecord[]): CheckResult {
  const getOk = history.find(
    (record) =>
      record.method === 'GET' &&
      record.status === 200 &&
      Array.isArray(env(record).data) &&
      (env(record).data?.length ?? 0) >= 3,
  );
  const getDetail = getOk
    ? `GET 成功，返回了 ${env(getOk).data?.length ?? 0} 条留言。`
    : '还没有一次成功的 GET /api/messages（状态码 200 且 data 至少 3 条）。';

  const postOk = history.find(
    (record) =>
      record.method === 'POST' && record.status === 201 && Boolean(env(record).message),
  );
  const postDetail = postOk
    ? `POST 成功，创建了 id 为 ${env(postOk).message?.id} 的留言。`
    : '还没有一次成功的 POST /api/messages（状态码 201）。请填写合法 JSON 请求体。';

  let followUp = false;
  for (let index = 0; index < history.length; index += 1) {
    const record = history[index];
    if (record.method !== 'POST' || record.status !== 201) continue;
    const content = bodyContent(env(record));
    if (!content) continue;
    const newer = history.slice(0, index);
    if (
      newer.some(
        (item) =>
          item.method === 'GET' &&
          item.status === 200 &&
          (env(item).data ?? []).some((message) => message.content === content),
      )
    ) {
      followUp = true;
      break;
    }
  }
  const followUpDetail = followUp
    ? 'POST 之后再次 GET，已经能读回刚提交的留言。'
    : '还没有在 POST 之后用 GET 读回刚提交的内容。请再发送一次 GET 检查。';

  return summarize(
    [
      task('l4-get', Boolean(getOk), getDetail),
      task('l4-post', Boolean(postOk), postDetail),
      task('l4-get-again', followUp, followUpDetail),
    ],
    '第 4 课通过：你已经能用 GET 读取、用 POST 提交，并确认数据写入。',
  );
}

function gradeLesson5(history: ApiRequestRecord[]): CheckResult {
  const emptyError = history.find(
    (record) =>
      record.status === 400 && record.response.error?.code === 'EMPTY_CONTENT',
  );
  const emptyDetail = emptyError
    ? '空内容请求成功触发了 400 / EMPTY_CONTENT。'
    : '还没有触发 400 / EMPTY_CONTENT。请提交 {"content":""}。';

  const valid = history.find((record) => record.method === 'POST' && record.status === 201);
  const validDetail = valid
    ? `有效留言返回了 201，创建了 id 为 ${env(valid).message?.id} 的留言。`
    : '还没有一次成功的 POST（201）。请提交符合当前规则的内容。';

  const ruleError = history.find(
    (record) =>
      record.status === 400 &&
      (record.response.error?.code === 'TOO_LONG' ||
        record.response.error?.code === 'NAME_REQUIRED'),
  );
  const ruleDetail = ruleError
    ? `规则调整后成功触发 400 / ${ruleError.response.error?.code}。`
    : '还没有因规则调整触发 400。请把最大长度改小，或打开昵称必填，再提交不合规内容。';

  return summarize(
    [
      task('l5-empty', Boolean(emptyError), emptyDetail),
      task('l5-valid', Boolean(valid), validDetail),
      task('l5-rule', Boolean(ruleError), ruleDetail),
    ],
    '第 5 课通过：你已经走通 201 和 400 两条后端处理路径。',
  );
}

function isSelect(record: QueryRecord): boolean {
  return record.ok && /^\s*(select|with)\b/i.test(record.sql);
}

function gradeLesson6(history: QueryRecord[]): CheckResult {
  const selectOk = history.find((record) => isSelect(record) && record.rows >= 3);
  const selectDetail = selectOk
    ? `SELECT 返回了 ${selectOk.rows} 行数据。`
    : '还没有一次返回 3 行以上的 SELECT。请执行 SELECT * FROM messages;';

  const whereOk = history.find(
    (record) => isSelect(record) && /\bwhere\b/i.test(record.sql) && record.rows >= 1,
  );
  const whereDetail = whereOk
    ? `带 WHERE 的查询返回了 ${whereOk.rows} 行，筛选生效。`
    : '还没有一次成功的 WHERE 查询。试试 SELECT * FROM messages WHERE content LIKE \'%食堂%\';';

  const insertOk = history.find((record) => isSelect(record) && record.rows >= 4);
  const insertDetail = insertOk
    ? `新增留言后，查询已经能看到 ${insertOk.rows} 行。`
    : '还没有查询到 4 行以上。请先新增一条留言，再执行一次 SELECT。';

  return summarize(
    [
      task('l6-select', Boolean(selectOk), selectDetail),
      task('l6-where', Boolean(whereOk), whereDetail),
      task('l6-insert', Boolean(insertOk), insertDetail),
    ],
    '第 6 课通过：你已经会查询、筛选，并验证新增数据。',
  );
}

function gradeLesson7(progress: ProgressState): CheckResult {
  const exported = Boolean(progress.exportedAt);
  const downloaded = Boolean(progress.fullstackDownloadedAt);
  return summarize(
    [
      task(
        'l7-export',
        exported,
        exported
          ? '静态网页已经导出。'
          : '还没有导出静态网页。点击操作区的「导出静态网页」。',
      ),
      task(
        'l7-fullstack',
        downloaded,
        downloaded
          ? '全栈项目压缩包已经下载。'
          : '还没有下载全栈项目。点击「下载全栈项目」并按照清单启动。',
      ),
    ],
    '第 7 课通过：静态作品和全栈项目都已经交到你手里。',
  );
}

export async function runLessonChecks(
  lesson: Lesson,
  progress: ProgressState,
): Promise<CheckResult> {
  switch (lesson.id) {
    case 1:
      return gradeLesson1(progress);
    case 2:
      return gradeLesson2(progress);
    case 3:
      return gradeLesson3(progress);
    case 4:
      return gradeLesson4(progress.apiHistory);
    case 5:
      return gradeLesson5(progress.apiHistory);
    case 6:
      return gradeLesson6(progress.queryHistory);
    case 7:
      return gradeLesson7(progress);
    default:
      return { passed: false, tasks: [], summary: '未知课程。' };
  }
}
