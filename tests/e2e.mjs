import { chromium } from 'playwright-core';
import { spawn, execFileSync } from 'node:child_process';
import { readFileSync, existsSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const BASE_URL = process.env.E2E_BASE_URL || 'http://127.0.0.1:4173';
const CHROME = process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = path.join(tmpdir(), 'campus-board-e2e');
mkdirSync(ARTIFACT_DIR, { recursive: true });

const projectSource = readFileSync('src/data/project.ts', 'utf8');
function extract(name) {
  const match = new RegExp('export const ' + name + ' = `([\\s\\S]*?)`;').exec(projectSource);
  if (!match) throw new Error(`无法从 src/data/project.ts 读取 ${name}`);
  return match[1];
}
const REFERENCE_HTML = extract('REFERENCE_HTML');
const REFERENCE_CSS = extract('REFERENCE_CSS');
const REFERENCE_JS = extract('REFERENCE_JS');

let passed = 0;
const failures = [];

function log(step, ok, detail = '') {
  if (ok) {
    passed += 1;
    console.log(`  PASS  ${step}${detail ? ` · ${detail}` : ''}`);
  } else {
    failures.push(step);
    console.log(`  FAIL  ${step}${detail ? ` · ${detail}` : ''}`);
  }
}

function assert(step, condition, detail = '') {
  log(step, Boolean(condition), condition ? detail : detail || '条件不成立');
  if (!condition) throw new Error(`断言失败：${step}`);
}

async function waitForText(page, selector, text, timeout = 20000) {
  await page.waitForFunction(
    ([sel, expected]) => {
      const el = document.querySelector(sel);
      return Boolean(el && (el.textContent || '').includes(expected));
    },
    [selector, text],
    { timeout },
  );
}

async function setDraft(page, tabText, content) {
  await page.locator('.file-tab', { hasText: tabText }).first().click();
  const editor = page.locator('.editor-textarea');
  await editor.waitFor({ state: 'visible' });
  await editor.fill(content);
  await page.waitForTimeout(120);
}

async function clickCheck(page) {
  await page.locator('.lesson-head-actions .button-primary').click();
  await page.locator('.check-summary').first().waitFor({ state: 'visible', timeout: 25000 });
  await page.waitForTimeout(250);
  return (await page.locator('.check-summary').first().textContent()) || '';
}

async function assertCheckPassed(page, step) {
  const summary = await clickCheck(page);
  assert(step, summary.includes('通过'), summary.trim());
}

async function main() {
  if (!existsSync(CHROME)) throw new Error(`找不到 Chrome：${CHROME}`);

  const response = await fetch(BASE_URL).catch(() => null);
  if (!response || !response.ok) {
    throw new Error(`预览服务不可用：${BASE_URL}。请先运行 npm run preview。`);
  }

  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 960 }, acceptDownloads: true });
  const page = await context.newPage();
  const runtimeErrors = [];
  page.on('pageerror', (error) => runtimeErrors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') runtimeErrors.push(message.text());
  });

  try {
    console.log('\n[1] 首页与第一课');
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    assert('首页标题可见', await page.locator('.hero h1').isVisible());
    await page.locator('a.button-primary').first().click();
    await page.waitForURL(/#\/lesson\/1/);
    await page.locator('.workbench').waitFor({ state: 'visible' });
    log('首页进入第一课', true, page.url());

    await setDraft(page, 'HTML', REFERENCE_HTML);
    await assertCheckPassed(page, '第 1 课检查通过');

    await page.waitForTimeout(600);
    await page.reload({ waitUntil: 'networkidle' });
    await page.locator('.workbench').waitFor({ state: 'visible' });
    const restored = await page.locator('.editor-textarea').inputValue();
    assert('刷新后草稿恢复', restored.includes('校园留言板') && restored === REFERENCE_HTML);
    const progress = await page.evaluate(() => {
      const raw = localStorage.getItem('campus-board:progress:v1');
      return raw ? JSON.parse(raw) : null;
    });
    assert('刷新后进度保留', Boolean(progress?.completedLessons?.includes(1)));

    await page.locator('.lesson-head-actions .button-ghost').click();
    await page.locator('.modal').waitFor({ state: 'visible' });
    await page.locator('.modal-foot .button-danger').click();
    await page.waitForTimeout(350);
    const afterReset = await page.locator('.editor-textarea').inputValue();
    assert('重置本课恢复起始代码', afterReset.includes('我的留言板'), '包含起始标题');

    console.log('\n[2] 第二课与第三课');
    await page.goto(`${BASE_URL}/#/lesson/2`, { waitUntil: 'networkidle' });
    await setDraft(page, 'CSS', REFERENCE_CSS);
    await assertCheckPassed(page, '第 2 课检查通过');

    await page.goto(`${BASE_URL}/#/lesson/3`, { waitUntil: 'networkidle' });
    await setDraft(page, 'HTML', REFERENCE_HTML);
    await setDraft(page, 'JavaScript', REFERENCE_JS);
    await assertCheckPassed(page, '第 3 课检查通过');

    console.log('\n[3] 第四课 API');
    await page.goto(`${BASE_URL}/#/lesson/4`, { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: 'GET 读取' }).click();
    await page.locator('.send-button').click();
    await waitForText(page, '.status-code', '200');
    log('GET 返回 200', true);

    await page.getByRole('button', { name: 'POST 提交' }).click();
    await page.locator('.send-button').click();
    await waitForText(page, '.status-code', '201');
    log('POST 返回 201', true);

    await page.getByRole('button', { name: 'GET 读取' }).click();
    await page.locator('.send-button').click();
    await waitForText(page, '.status-code', '200');
    await page.waitForTimeout(300);
    await assertCheckPassed(page, '第 4 课检查通过');

    console.log('\n[4] 第五课校验');
    await page.goto(`${BASE_URL}/#/lesson/5`, { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: '空内容' }).click();
    await page.locator('.send-button').click();
    await waitForText(page, '.status-code', '400');
    log('空内容返回 400', true);

    await page.getByRole('button', { name: 'POST 提交' }).click();
    await page.locator('.send-button').click();
    await waitForText(page, '.status-code', '201');
    log('有效留言返回 201', true);

    await page.locator('.switch-row', { hasText: '昵称必填' }).click();
    await page.locator('.rules-actions .button-primary').click();
    await waitForText(page, '.rule-active', '昵称必填');
    await page.locator('.body-editor').fill('{"content":"这条没有昵称"}');
    await page.locator('.send-button').click();
    await waitForText(page, '.status-code', '400');
    await waitForText(page, '.response-card', 'NAME_REQUIRED');
    log('昵称必填触发 400 NAME_REQUIRED', true);
    await page.waitForTimeout(300);
    await assertCheckPassed(page, '第 5 课检查通过');

    console.log('\n[5] 第六课 SQLite');
    await page.goto(`${BASE_URL}/#/lesson/6`, { waitUntil: 'networkidle' });
    await page.waitForFunction(
      () => {
        const el = document.querySelector('.db-count strong');
        return el && Number(el.textContent.trim()) >= 3;
      },
      undefined,
      { timeout: 20000 },
    );
    const countBefore = Number((await page.locator('.db-count strong').innerText()).trim());
    await page.locator('.db-actions .button-primary').click();
    await page.locator('.table-wrap').waitFor({ state: 'visible' });
    const rowsBefore = await page.locator('.table-wrap tbody tr').count();
    assert('SELECT 返回全部留言', rowsBefore === countBefore, `共 ${rowsBefore} 行`);

    await page.getByRole('button', { name: '新增一条示例留言' }).click();
    await page.waitForTimeout(200);
    await page.getByRole('button', { name: '只看食堂' }).click();
    await page.locator('.db-actions .button-primary').click();
    await page.waitForTimeout(250);
    const whereRows = await page.locator('.table-wrap tbody tr').count();
    assert('WHERE 查询有结果', whereRows >= 1, `实际 ${whereRows} 行`);

    await page.getByRole('button', { name: '全部留言' }).click();
    await page.locator('.db-actions .button-primary').click();
    await page.waitForTimeout(300);
    const rowsAfter = await page.locator('.table-wrap tbody tr').count();
    assert('新增后行数加一', rowsAfter === countBefore + 1, `${countBefore} → ${rowsAfter} 行`);
    await page.waitForTimeout(200);
    await assertCheckPassed(page, '第 6 课检查通过');

    console.log('\n[6] 第七课导出与下载');
    await page.goto(`${BASE_URL}/#/lesson/7`, { waitUntil: 'networkidle' });
    const [htmlDownload] = await Promise.all([
      page.waitForEvent('download'),
      page.locator('.export-card .button-primary').click(),
    ]);
    const htmlPath = path.join(ARTIFACT_DIR, 'campus-message-board.html');
    await htmlDownload.saveAs(htmlPath);
    const exported = readFileSync(htmlPath, 'utf8');
    assert('导出 HTML 包含自己的内容', exported.includes('校园留言板') && exported.length > 4000, `${exported.length} 字节`);

    const [zipDownload] = await Promise.all([
      page.waitForEvent('download'),
      page.locator('a[download="message-board-fullstack.zip"]').click(),
    ]);
    const zipPath = path.join(ARTIFACT_DIR, 'message-board-fullstack.zip');
    await zipDownload.saveAs(zipPath);
    const zipBuffer = readFileSync(zipPath);
    assert('全栈 zip 下载成功', zipBuffer.length > 5000 && zipBuffer[0] === 0x50 && zipBuffer[1] === 0x4b, `${zipBuffer.length} 字节`);

    await page.waitForTimeout(400);
    await assertCheckPassed(page, '第 7 课检查通过');

    console.log('\n[7] 窄屏布局');
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${BASE_URL}/#/lesson/1`, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.locator('.mobile-tabs').waitFor({ state: 'visible', timeout: 10000 });
    assert('窄屏显示三个标签', (await page.locator('.mobile-tabs button').count()) === 3);
    const guideVisible = await page.locator('.guide-panel').isVisible();
    const workHidden = await page.locator('.panel[data-panel="work"]').isHidden();
    assert('默认显示课程指引', guideVisible && workHidden);
    await page.getByRole('tab', { name: '编辑区' }).click();
    await page.waitForTimeout(250);
    assert('切换到编辑区', await page.locator('.panel[data-panel="work"]').isVisible());
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'mobile-lesson.png'), fullPage: false });
    log('窄屏截图已生成', true, path.join(ARTIFACT_DIR, 'mobile-lesson.png'));

    assert('页面无运行时错误', runtimeErrors.length === 0, runtimeErrors.slice(0, 3).join(' | '));

    console.log('\n[8] 全栈 zip 解压、启动与持久化');
    const tempDir = mkdtempSync(path.join(tmpdir(), 'campus-fullstack-'));
    execFileSync('powershell.exe', [
      '-NoProfile',
      '-Command',
      `Expand-Archive -LiteralPath '${zipPath}' -DestinationPath '${tempDir}' -Force`,
    ]);
    assert('zip 解压后包含 server.js', existsSync(path.join(tempDir, 'server.js')));
    const startScript = readFileSync(path.join(tempDir, 'start.ps1'));
    const nonAsciiBytes = [...startScript].filter((byte) => byte >= 128).length;
    assert(
      'start.ps1 为纯 ASCII，兼容 Windows PowerShell 5.1',
      nonAsciiBytes === 0,
      `${nonAsciiBytes} 个非 ASCII 字节`,
    );

    const childEnv = { ...process.env, PORT: '3100', HOST: '127.0.0.1' };
    function startServer() {
      return spawn(process.execPath, ['server.js'], {
        cwd: tempDir,
        env: childEnv,
        stdio: ['ignore', 'pipe', 'pipe'],
      });
    }
    async function waitForReady(child) {
      await new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error('全栈服务启动超时')), 15000);
        const onData = (chunk) => {
          if (String(chunk).includes('已启动')) {
            clearTimeout(timer);
            resolve();
          }
        };
        child.stdout.on('data', onData);
        child.stderr.on('data', (chunk) => process.stderr.write(chunk));
        child.on('exit', (code) => {
          clearTimeout(timer);
          reject(new Error(`全栈服务提前退出，code=${code}`));
        });
      });
    }
    async function stopServer(child) {
      child.kill();
      await new Promise((resolve) => {
        child.once('exit', resolve);
        setTimeout(resolve, 3000);
      });
    }

    let server = startServer();
    try {
      await waitForReady(server);
      const first = await (await fetch('http://127.0.0.1:3100/api/messages')).json();
      assert('全栈 GET 返回 3 条示例', first.ok && first.count === 3, `count=${first.count}`);

      const created = await (
        await fetch('http://127.0.0.1:3100/api/messages', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: '验收同学', content: '重启后我还在' }),
        })
      ).json();
      assert('全栈 POST 返回 201 与新留言', created.ok && created.message?.content === '重启后我还在');

      const empty = await fetch('http://127.0.0.1:3100/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: '' }),
      });
      assert('全栈空内容返回 400', empty.status === 400);

      await stopServer(server);
      server = startServer();
      await waitForReady(server);
      const afterRestart = await (await fetch('http://127.0.0.1:3100/api/messages')).json();
      assert(
        '重启后留言仍然存在',
        afterRestart.ok && afterRestart.data.some((item) => item.content === '重启后我还在'),
        `count=${afterRestart.count}`,
      );
    } finally {
      await stopServer(server);
      rmSync(tempDir, { recursive: true, force: true });
    }
  } finally {
    await browser.close();
  }

  console.log(`\n结果：${passed} 项通过，${failures.length} 项失败`);
  if (failures.length > 0) {
    console.log(`失败项：${failures.join('、')}`);
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error('\nE2E 执行失败：', error.message);
  if (failures.length > 0) console.error(`失败项：${failures.join('、')}`);
  process.exitCode = 1;
});
