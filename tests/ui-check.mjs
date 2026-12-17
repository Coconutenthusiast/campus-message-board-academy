import { chromium } from 'playwright-core';
import path from 'node:path';
import { mkdirSync } from 'node:fs';

const base = 'http://127.0.0.1:4173/';
const shots = path.join(process.env.TEMP || '.', 'campus-ui-test');
mkdirSync(shots, { recursive: true });

const browser = await chromium.launch({
  executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  headless: true,
});

let passed = 0;
function check(name, condition) {
  if (!condition) throw new Error(`失败：${name}`);
  passed += 1;
  console.log(`  PASS  ${name}`);
}

const desktop = await browser.newContext({ viewport: { width: 1600, height: 1000 } });
const page = await desktop.newPage();
await page.goto(base, { waitUntil: 'networkidle' });
await page.locator('.hero h1').waitFor({ state: 'visible' });

const sidebar = page.locator('.learning-sidebar');
check('桌面端显示左侧学习路径', await sidebar.isVisible());
const sidebarBox = await sidebar.boundingBox();
check('侧边栏宽度合理', Boolean(sidebarBox && sidebarBox.width >= 240 && sidebarBox.width <= 300));
check('侧边栏包含七节课', (await page.locator('.sidebar-lesson').count()) === 7);
check('侧边栏显示总进度', (await page.locator('.sidebar-ring span').innerText()).includes('%'));
check('侧边栏有蓝白主色', (await page.locator('.sidebar-resume').evaluate((el) => getComputedStyle(el).backgroundImage)).includes('rgb(37, 99, 235)'));
check('页面无横向溢出', await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
await page.screenshot({ path: path.join(shots, 'desktop-home.png'), fullPage: true });

await page.locator('.sidebar-lesson', { hasText: 'HTML' }).first().click();
await page.locator('.workbench').waitFor({ state: 'visible' });
check('点击侧边栏进入课程', page.url().includes('/lesson/1'));
check('当前课程高亮', (await page.locator('.sidebar-lesson.active').innerText()).includes('HTML'));
check('课程页无横向溢出', await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
await page.screenshot({ path: path.join(shots, 'desktop-lesson.png'), fullPage: false });

const progressContext = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
await progressContext.addInitScript(() => {
  localStorage.setItem(
    'campus-board:progress:v1',
    JSON.stringify({ completedLessons: [1, 2, 3], lastLessonId: 4 }),
  );
});
const progressPage = await progressContext.newPage();
await progressPage.goto(base, { waitUntil: 'networkidle' });
await progressPage.locator('.hero h1').waitFor({ state: 'visible' });
check('1440 宽仍显示侧边栏', await progressPage.locator('.learning-sidebar').isVisible());
check('已完成进度显示 43%', (await progressPage.locator('.sidebar-ring span').innerText()).trim() === '43%');
check('已完成课程显示完成状态', (await progressPage.locator('.sidebar-state.done').count()) === 3);
check('模块进度条已更新', (await progressPage.locator('.sidebar-module-track span').first().getAttribute('style'))?.includes('100%'));
await progressPage.screenshot({ path: path.join(shots, 'desktop-progress.png'), fullPage: false });

const mobile = await browser.newContext({ viewport: { width: 390, height: 844 } });
const mobilePage = await mobile.newPage();
await mobilePage.goto(base, { waitUntil: 'networkidle' });
await mobilePage.locator('.hero h1').waitFor({ state: 'visible' });
check('手机端默认隐藏侧边栏', !(await mobilePage.locator('.learning-sidebar').isVisible()));
check('手机端显示菜单按钮', await mobilePage.locator('.sidebar-toggle').isVisible());
check('手机端无横向溢出', await mobilePage.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
await mobilePage.screenshot({ path: path.join(shots, 'mobile-home.png'), fullPage: false });

await mobilePage.locator('.sidebar-toggle').click();
await mobilePage.waitForTimeout(350);
check('打开手机侧边栏', await mobilePage.locator('.learning-sidebar').isVisible());
check('显示遮罩', await mobilePage.locator('.sidebar-backdrop').isVisible());
check('侧边栏宽度不超出手机屏', ((await mobilePage.locator('.learning-sidebar').boundingBox())?.width ?? 999) <= 390);
await mobilePage.screenshot({ path: path.join(shots, 'mobile-sidebar.png'), fullPage: false });

await mobilePage.locator('.sidebar-lesson').first().click();
await mobilePage.locator('.workbench').waitFor({ state: 'visible' });
await mobilePage.waitForTimeout(350);
check('选课后进入第 1 课', mobilePage.url().includes('/lesson/1'));
check('选课后自动收起侧边栏', !(await mobilePage.locator('.learning-sidebar').isVisible()));
check('课程页手机端无横向溢出', await mobilePage.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
await mobilePage.screenshot({ path: path.join(shots, 'mobile-lesson.png'), fullPage: false });

console.log(`\n界面验收：${passed} 项全部通过`);
console.log(`截图目录：${shots}`);
await browser.close();
