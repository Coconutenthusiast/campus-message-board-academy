import { build } from 'vite';
import { readFile, writeFile, rm, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'dist-single');
const outputFile = path.join(outDir, 'campus-learning-platform.html');

function fail(message) {
  throw new Error(`单文件构建失败：${message}`);
}

console.log('1/3 正在构建静态资源…');
await build({
  root,
  base: './',
  logLevel: 'warn',
  build: {
    outDir,
    emptyOutDir: true,
  },
});

let html = await readFile(path.join(outDir, 'index.html'), 'utf8');

console.log('2/3 正在内联脚本、样式、SQLite 与下载包…');

const cssMatch = html.match(/<link[^>]*href="([^"]+\.css)"[^>]*>/i);
if (!cssMatch) fail('没有找到 CSS 文件');
const cssPath = path.join(outDir, cssMatch[1].replace(/^\.\//, ''));
const css = await readFile(cssPath, 'utf8');
if (/url\(\s*['"]?(?!data:)/i.test(css)) {
  fail('CSS 中仍引用了外部资源，无法做成单文件');
}
html = html.replace(cssMatch[0], () => `<style>\n${css}\n</style>`);

const jsMatch = html.match(/<script[^>]*type="module"[^>]*src="([^"]+)"[^>]*><\/script>/i);
if (!jsMatch) fail('没有找到入口 JS 文件');
const jsPath = path.join(outDir, jsMatch[1].replace(/^\.\//, ''));
let js = await readFile(jsPath, 'utf8');

const assetFiles = await readdir(path.join(outDir, 'assets'));
const wasmName = assetFiles.find((name) => name.endsWith('.wasm'));
if (!wasmName) fail('没有找到 sql.js wasm 文件');
const wasmBase64 = (await readFile(path.join(outDir, 'assets', wasmName))).toString('base64');
const wasmDataUrl = `data:application/wasm;base64,${wasmBase64}`;
if (!js.includes(wasmName)) fail('JS 中没有找到 wasm 地址');
js = js.split(wasmName).join(wasmDataUrl);
if (js.includes(`assets/${wasmName}`)) fail('wasm 地址替换不完整');

const zipPath = path.join(root, 'public', 'downloads', 'message-board-fullstack.zip');
const zipBase64 = (await readFile(zipPath)).toString('base64');
const zipDataUrl = `data:application/zip;base64,${zipBase64}`;
const zipScript = `<script>window.__FULLSTACK_ZIP_DATA_URL__=${JSON.stringify(zipDataUrl)};</script>`;

js = js.replace(/<\/script/gi, '<\\/script');
const inlineScript = `${zipScript}\n<script type="module">\n${js}\n</script>`;
html = html.replace(jsMatch[0], () => inlineScript);
html = html.replace(/^\s*<link[^>]*rel="modulepreload"[^>]*>\s*$/gim, '');

console.log('3/3 正在整理输出目录…');
await writeFile(outputFile, html, 'utf8');
await rm(path.join(outDir, 'assets'), { recursive: true, force: true });
await rm(path.join(outDir, 'downloads'), { recursive: true, force: true });
await rm(path.join(outDir, 'index.html'), { force: true });

const sizeMb = ((await readFile(outputFile)).length / 1024 / 1024).toFixed(2);
console.log('');
console.log(`完成：${outputFile}`);
console.log(`大小：${sizeMb} MB（双击即可打开，无需服务器）`);
