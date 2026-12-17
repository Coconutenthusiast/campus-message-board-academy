import { chromium } from 'playwright-core';
import path from 'node:path';
import { readFileSync, mkdirSync } from 'node:fs';

const fileUrl = 'file:///D:/trae/dist-single/campus-learning-platform.html';
const artifactDir = path.join(process.env.TEMP || '.', 'campus-offline-test');
mkdirSync(artifactDir, { recursive: true });

const browser = await chromium.launch({
  executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  headless: true,
});
const context = await browser.newContext({ acceptDownloads: true, viewport: { width: 1440, height: 960 } });
const page = await context.newPage();
const errors = [];
page.on('pageerror', (error) => errors.push(error.message));
page.on('console', (message) => {
  if (message.type() === 'error') errors.push(message.text());
});

let passed = 0;
function check(name, condition) {
  if (!condition) throw new Error(`失败：${name}`);
  passed += 1;
  console.log(`  PASS  ${name}`);
}

await page.goto(fileUrl, { waitUntil: 'load' });
await page.locator('.hero h1').waitFor({ state: 'visible', timeout: 15000 });
check('双击 file:// 打开后首页渲染', (await page.locator('.hero h1').innerText()).includes('从一条留言开始'));

await page.locator('a.button-primary').first().click();
await page.waitForURL(/#\/lesson\/1/);
await page.locator('.workbench').waitFor({ state: 'visible' });
check('进入第 1 课', (await page.locator('.guide-panel').innerText()).includes('学习目标'));

await page.locator('.editor-textarea').fill(
  '<h1>校园留言板</h1>\n<ul class="message-list">\n  <li>第一条</li>\n  <li>第二条</li>\n  <li>第三条</li>\n</ul>\n<form class="message-form"><textarea></textarea><button>发布</button></form>',
);
await page.waitForTimeout(1200);
check('离线预览运行', (await page.frameLocator('.preview-frame iframe').locator('h1').innerText()).includes('校园留言板'));
await page.locator('.lesson-head-actions .button-primary').click();
await page.locator('.check-summary.passed').waitFor({ state: 'visible', timeout: 20000 });
check('第 1 课检查通过', true);

await page.evaluate(() => { location.hash = '#/lesson/4'; });
await page.locator('.api-scroll').waitFor({ state: 'visible' });
await page.getByRole('button', { name: 'GET 读取' }).click();
await page.locator('.send-button').click();
await page.waitForFunction(() => document.querySelector('.status-code')?.textContent === '200');
check('模拟 API GET 返回 200', true);
await page.getByRole('button', { name: 'POST 提交' }).click();
await page.locator('.send-button').click();
await page.waitForFunction(() => document.querySelector('.status-code')?.textContent === '201');
check('模拟 API POST 返回 201', true);

await page.evaluate(() => { location.hash = '#/lesson/6'; });
await page.waitForFunction(
  () => {
    const el = document.querySelector('.db-count strong');
    return el && Number(el.textContent.trim()) >= 3;
  },
  undefined,
  { timeout: 20000 },
);
const dbCount = Number((await page.locator('.db-count strong').innerText()).trim());
check('离线 SQLite 初始化成功', dbCount >= 3);
await page.locator('.db-actions .button-primary').click();
await page.locator('.table-wrap').waitFor({ state: 'visible' });
check('离线 SQL 查询返回全部留言', (await page.locator('.table-wrap tbody tr').count()) === dbCount);

await page.evaluate(() => { location.hash = '#/lesson/7'; });
await page.locator('.publish-scroll').waitFor({ state: 'visible' });
const [exportDownload] = await Promise.all([
  page.waitForEvent('download', { timeout: 15000 }),
  page.locator('.export-card .button-primary').click(),
]);
const exportPath = path.join(artifactDir, 'export.html');
await exportDownload.saveAs(exportPath);
check('离线导出 HTML 成功', readFileSync(exportPath, 'utf8').includes('校园留言板'));

const [zipDownload] = await Promise.all([
  page.waitForEvent('download', { timeout: 15000 }),
  page.locator('a[download="message-board-fullstack.zip"]').click(),
]);
const zipPath = path.join(artifactDir, 'demo.zip');
await zipDownload.saveAs(zipPath);
check('离线下载全栈 zip 成功', readFileSync(zipPath).length > 5000);

await page.waitForTimeout(400);
await page.locator('.lesson-head-actions .button-primary').click();
await page.locator('.check-summary.passed').waitFor({ state: 'visible', timeout: 20000 });
check('第 7 课检查通过', true);

await page.screenshot({ path: path.join(artifactDir, 'offline-lesson7.png'), fullPage: false });
check('页面无运行时错误', errors.length === 0);
console.log(`\n离线单文件验收：${passed} 项全部通过`);
await browser.close();
