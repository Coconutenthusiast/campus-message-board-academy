import { useMemo, useState } from 'react';
import type { CheckResult, Lesson } from '../types';
import { useAppState } from '../state/AppState';
import { buildExportPage, downloadHtml, fullstackZipUrl } from '../lib/exportPage';
import { effectiveProject } from '../lib/preview';
import { formatBytes, formatDateTime } from '../lib/format';
import { CheckResults } from './CheckResults';
import {
  IconCheck,
  IconCopy,
  IconDownload,
  IconExternal,
  IconPlay,
  IconRotate,
  IconSpark,
  IconTerminal,
} from './Icons';

interface PublishLabProps {
  lesson: Lesson;
  checkResult: CheckResult | null;
  checking: boolean;
  onCheck: () => void;
  onResetRequest: () => void;
}

const POWERSHELL = `cd message-board-fullstack
powershell -ExecutionPolicy Bypass -File .\\start.ps1
# 浏览器打开 http://localhost:3000`;

const API_TEST = `Invoke-RestMethod http://localhost:3000/api/messages

# 新增一条留言
Invoke-RestMethod -Method Post -Uri http://localhost:3000/api/messages \\
  -ContentType "application/json; charset=utf-8" \\
  -Body '{"name":"测试同学","content":"重启后我还在"}'`;

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const area = document.createElement('textarea');
      area.value = text;
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      area.remove();
      return true;
    } catch {
      return false;
    }
  }
}

function CopyButton({ text, label = '复制' }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="button button-small button-quiet"
      onClick={async () => {
        const ok = await copyText(text);
        if (ok) {
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1800);
        }
      }}
    >
      <IconCopy size={14} />
      {copied ? '已复制' : label}
    </button>
  );
}

export function PublishLab({ lesson, checkResult, checking, onCheck, onResetRequest }: PublishLabProps) {
  const { progress, markExported, markFullstackDownloaded } = useAppState();
  const [justExported, setJustExported] = useState(false);
  const exportPage = useMemo(() => buildExportPage(progress), [progress]);
  const exportFiles = useMemo(
    () => effectiveProject(progress, 7, { forExport: true }),
    [progress],
  );
  const exportSize = useMemo(() => new Blob([exportPage]).size, [exportPage]);

  const handleExport = () => {
    downloadHtml(exportPage, 'campus-message-board.html');
    markExported();
    setJustExported(true);
    window.setTimeout(() => setJustExported(false), 2600);
  };

  return (
    <>
      <section className="panel work-panel" data-panel="work" aria-label="导出与下载">
        <div className="panel-head work-head">
          <div className="panel-head-main">
            <span className="panel-label">导出与下载</span>
            <span className="badge-soft">
              <IconSpark size={12} />
              你的作品
            </span>
          </div>
          <div className="editor-actions">
            <button className="button button-small button-ghost" type="button" onClick={onCheck} disabled={checking}>
              <IconCheck size={15} />
              {checking ? '检查中…' : '检查任务'}
            </button>
            <button className="button button-small button-quiet" type="button" onClick={onResetRequest}>
              <IconRotate size={15} />
              重置本课
            </button>
          </div>
        </div>

        <div className="publish-scroll">
          <article className="deliverable-card export-card">
            <div className="deliverable-head">
              <span className="deliverable-icon tone-teal">
                <IconDownload size={21} />
              </span>
              <div>
                <h2>静态网页 · 可直接分享</h2>
                <p>把前几课的 HTML、CSS、JavaScript 合并成一个独立文件，离线也能打开。</p>
              </div>
              {progress.exportedAt ? <span className="done-badge">已导出</span> : null}
            </div>
            <ul className="deliverable-list">
              <li>包含你修改过的标题、留言和样式</li>
              <li>文件约 {formatBytes(exportSize)}，无需服务器</li>
              <li>留言保存在浏览器 localStorage，仅用于演示</li>
            </ul>
            {exportFiles.usedReferenceHtml || exportFiles.usedReferenceCss || exportFiles.usedFallbackJs ? (
              <p className="deliverable-note">
                注意：部分课程的草稿还没完成，导出版本已自动补上示例内容，保证页面可用。
              </p>
            ) : null}
            <div className="deliverable-actions">
              <button className="button button-primary" type="button" onClick={handleExport}>
                <IconDownload size={16} />
                导出静态网页
              </button>
              {progress.exportedAt ? (
                <span className="timestamp">上次导出：{formatDateTime(progress.exportedAt)}</span>
              ) : null}
              {justExported ? <span className="flash-success">已开始下载</span> : null}
            </div>
            <p className="file-name">
              下载文件名：<code>campus-message-board.html</code>
            </p>
          </article>

          <article className="deliverable-card">
            <div className="deliverable-head">
              <span className="deliverable-icon tone-amber">
                <IconTerminal size={21} />
              </span>
              <div>
                <h2>全栈版 · Node.js + SQLite</h2>
                <p>真实服务器、真实接口、数据写入 SQLite 文件。重启服务后留言仍然存在。</p>
              </div>
              {progress.fullstackDownloadedAt ? <span className="done-badge">已下载</span> : null}
            </div>
            <ul className="deliverable-list">
              <li>零第三方依赖，Windows PowerShell 一条命令启动</li>
              <li>与模拟版共用 GET /api/messages、POST /api/messages 和字段</li>
              <li>数据保存在 data/messages.db，可删除文件恢复示例数据</li>
            </ul>
            <div className="deliverable-actions">
              <a
                className="button button-primary"
                href={fullstackZipUrl()}
                download="message-board-fullstack.zip"
                onClick={markFullstackDownloaded}
              >
                <IconDownload size={16} />
                下载全栈项目 .zip
              </a>
              {progress.fullstackDownloadedAt ? (
                <span className="timestamp">上次下载：{formatDateTime(progress.fullstackDownloadedAt)}</span>
              ) : null}
            </div>
            <div className="command-block">
              <div className="command-head">
                <span>Windows PowerShell 启动</span>
                <CopyButton text={POWERSHELL} />
              </div>
              <pre className="code-snippet">
                <code>{POWERSHELL}</code>
              </pre>
            </div>
            <div className="command-block">
              <div className="command-head">
                <span>验证接口与持久化</span>
                <CopyButton text={API_TEST} />
              </div>
              <pre className="code-snippet">
                <code>{API_TEST}</code>
              </pre>
            </div>
            <p className="deliverable-note">
              详细说明在压缩包的 README.md 里；启动窗口按 Ctrl + C 可停止服务。
            </p>
          </article>

          <article className="deliverable-card publish-steps">
            <div className="deliverable-head">
              <span className="deliverable-icon tone-blue">
                <IconExternal size={21} />
              </span>
              <div>
                <h2>静态网页发布清单</h2>
                <p>把导出的文件变成一个别人能打开的网址，大约 5 分钟。</p>
              </div>
            </div>
            <ol className="publish-list">
              <li>
                <span>1</span>
                <p>导出文件，并重命名为 <code>index.html</code>；放进一个空文件夹。</p>
              </li>
              <li>
                <span>2</span>
                <p>
                  打开{' '}
                  <a href="https://app.netlify.com/drop" target="_blank" rel="noreferrer">
                    Netlify Drop
                    <IconExternal size={12} />
                  </a>
                  ，把整个文件夹拖进去。
                </p>
              </li>
              <li>
                <span>3</span>
                <p>等待上传完成，复制 Netlify 给出的公开网址，分享给同学。</p>
              </li>
              <li>
                <span>4</span>
                <p>也可以把文件夹推到 GitHub，在仓库 Settings → Pages 中选择分支发布。</p>
              </li>
            </ol>
            <p className="deliverable-note">
              静态页面没有真实后端。需要多人共享和持久化时，请发布全栈版或在本机运行 Node.js 服务。
            </p>
          </article>

          <div className="publish-check">
            <h3>交付前自检</h3>
            <ul>
              <li><IconCheck size={15} /> 双击导出的 HTML，标题和样式是你改过的</li>
              <li><IconCheck size={15} /> 空留言会被拦截，有效留言能显示在列表里</li>
              <li><IconCheck size={15} /> 全栈版新增留言后，重启仍能通过 GET 读到</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="panel result-panel" data-panel="result" aria-label="导出预览">
        <div className="panel-head">
          <span className="panel-label">导出预览</span>
          <span className="panel-hint">离线 / 本地数据</span>
        </div>
        <div className="result-scroll">
          <div className="export-preview-head">
            <span>
              <IconPlay size={14} /> 预览的是即将下载的完整 HTML
            </span>
            <span>约 {formatBytes(exportSize)}</span>
          </div>
          <div className="preview-frame export-frame">
            <iframe
              title="静态导出版预览"
              srcDoc={exportPage}
              sandbox="allow-scripts allow-same-origin allow-forms"
            />
          </div>
          <div className="inline-note">
            <IconSpark size={15} />
            <span>
              导出版会把留言写入当前浏览器的 localStorage。换浏览器或清除站点数据后会回到示例内容。
            </span>
          </div>
          <div className="export-summary">
            <h3>作品包含</h3>
            <div className="export-tags">
              <span>HTML 结构</span>
              <span>CSS 样式</span>
              <span>JavaScript 交互</span>
              <span>本地模拟 API</span>
            </div>
          </div>
          <CheckResults result={checkResult} checking={checking} onCheck={onCheck} />
        </div>
      </section>
    </>
  );
}
