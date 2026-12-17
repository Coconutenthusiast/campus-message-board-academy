import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { CheckResult, CodeFile, Lesson } from '../types';
import { useAppState } from '../state/AppState';
import { starterFor } from '../lib/storage';
import { effectiveProject } from '../lib/preview';
import { buildDocument } from '../lib/preview';
import { explainError, type PreviewError } from '../lib/errors';
import { CodeEditor, type CodeEditorHandle } from './CodeEditor';
import { PreviewFrame } from './PreviewFrame';
import { CheckResults } from './CheckResults';
import {
  IconAlert,
  IconCheck,
  IconPlay,
  IconRotate,
  IconSave,
  IconSpark,
  IconX,
} from './Icons';

interface CodeWorkbenchProps {
  lesson: Lesson;
  checkResult: CheckResult | null;
  checking: boolean;
  onCheck: () => void;
  onResetRequest: () => void;
  onRequestWorkTab?: () => void;
}

const FILE_LABELS: Record<CodeFile, string> = {
  html: 'HTML',
  css: 'CSS',
  js: 'JavaScript',
};

const FILE_MIMES: Record<CodeFile, string> = {
  html: '结构',
  css: '样式',
  js: '行为',
};

function makePreviewId(): string {
  return `preview-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function CodeWorkbench({
  lesson,
  checkResult,
  checking,
  onCheck,
  onResetRequest,
  onRequestWorkTab,
}: CodeWorkbenchProps) {
  const { progress, updateDraft, saveState } = useAppState();
  const [activeFile, setActiveFile] = useState<CodeFile>(lesson.activeFile ?? 'html');
  const [narrow, setNarrow] = useState(false);
  const [previewId, setPreviewId] = useState(makePreviewId);
  const [doc, setDoc] = useState(() =>
    buildDocument(effectiveProject(progress, lesson.id), {
      includeBridge: true,
      previewId,
    }),
  );
  const [runState, setRunState] = useState<'ready' | 'dirty'>('ready');
  const [errors, setErrors] = useState<PreviewError[]>([]);
  const editorRef = useRef<CodeEditorHandle>(null);
  const autoTimer = useRef<number | undefined>(undefined);
  const firstAuto = useRef(true);

  const effective = useMemo(
    () => effectiveProject(progress, lesson.id),
    [progress, lesson.id],
  );

  const runPreview = useCallback(() => {
    const files = effectiveProject(progress, lesson.id);
    const nextId = makePreviewId();
    setPreviewId(nextId);
    setDoc(buildDocument(files, { includeBridge: true, previewId: nextId }));
    setErrors([]);
    setRunState('ready');
  }, [progress, lesson.id]);

  useEffect(() => {
    if (firstAuto.current) {
      firstAuto.current = false;
      return;
    }
    setRunState('dirty');
    if (autoTimer.current) window.clearTimeout(autoTimer.current);
    autoTimer.current = window.setTimeout(() => {
      runPreview();
    }, 620);
    return () => {
      if (autoTimer.current) window.clearTimeout(autoTimer.current);
    };
  }, [
    progress.drafts.html.content,
    progress.drafts.css.content,
    progress.drafts.js.content,
    runPreview,
  ]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.key !== 'Enter') return;
      event.preventDefault();
      if (event.shiftKey) {
        onCheck();
      } else {
        runPreview();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onCheck, runPreview]);

  const handleError = useCallback((error: PreviewError) => {
    setErrors((current) => {
      if (current.some((item) => item.message === error.message && item.line === error.line)) {
        return current;
      }
      return [...current, error].slice(-6);
    });
  }, []);

  const resetErrors = useCallback(() => setErrors([]), []);

  const explained = useMemo(
    () => errors.map((error) => explainError(error, progress.drafts.js.content)),
    [errors, progress.drafts.js.content],
  );

  const revealLine = (line: number) => {
    if (!line || line < 1) return;
    onRequestWorkTab?.();
    setActiveFile('js');
    window.setTimeout(() => editorRef.current?.focusLine(line), 80);
  };

  const activeValue = progress.drafts[activeFile].content;
  const charCount = activeValue.length;
  const lineCount = activeValue.split('\n').length;
  const referenceNote = effective.usedReferenceHtml
    ? '第 1 课的留言列表或表单还不完整，本次运行使用示例结构来检查样式与交互。'
    : effective.usedReferenceCss
      ? '第 2 课的 CSS 还没完成，本次运行使用参考样式让页面保持可读。'
      : '';

  return (
    <>
      <section className="panel work-panel" data-panel="work" aria-label="编辑区">
        <div className="panel-head work-head">
          <div className="panel-head-main">
            <span className="panel-label">编辑区</span>
            <span className={`save-indicator ${saveState}`}>
              <IconSave size={13} />
              {saveState === 'saving' ? '保存中…' : '已自动保存'}
            </span>
          </div>
          <div className="editor-actions">
            <button className="button button-small button-primary" type="button" onClick={runPreview}>
              <IconPlay size={14} />
              运行
            </button>
            <button
              className="button button-small button-ghost"
              type="button"
              onClick={onCheck}
              disabled={checking}
            >
              <IconCheck size={15} />
              {checking ? '检查中…' : '检查任务'}
            </button>
            <button className="button button-small button-quiet" type="button" onClick={onResetRequest}>
              <IconRotate size={15} />
              重置本课
            </button>
          </div>
        </div>

        <div className="file-tabs" role="tablist" aria-label="代码文件">
          {(['html', 'css', 'js'] as CodeFile[]).map((file) => {
            const modified = progress.drafts[file].content !== starterFor(file);
            const isLessonFile = lesson.activeFile === file;
            return (
              <button
                key={file}
                type="button"
                role="tab"
                aria-selected={activeFile === file}
                className={`file-tab${activeFile === file ? ' active' : ''}`}
                onClick={() => setActiveFile(file)}
              >
                <span className="file-dot" data-file={file} />
                {FILE_LABELS[file]}
                <span className="file-purpose">{FILE_MIMES[file]}</span>
                {isLessonFile ? <span className="file-this">本课</span> : null}
                {modified ? <span className="file-modified" title="已修改" /> : null}
              </button>
            );
          })}
        </div>

        <div className="editor-meta">
          <span>
            {FILE_LABELS[activeFile]} · {lineCount} 行 · {charCount} 字符
          </span>
          <span className="kbd-hint">
            <kbd>Tab</kbd> 缩进 · <kbd>Ctrl</kbd> + <kbd>Enter</kbd> 运行
          </span>
        </div>

        <div className="editor-wrap">
          <CodeEditor
            ref={editorRef}
            value={activeValue}
            onChange={(value) => updateDraft(activeFile, value)}
            ariaLabel={`${FILE_LABELS[activeFile]} 代码编辑器`}
          />
        </div>
      </section>

      <section className="panel result-panel" data-panel="result" aria-label="运行结果">
        <div className="panel-head result-head">
          <div className="panel-head-main">
            <span className="panel-label">运行结果</span>
            <span className="badge-soft">
              <IconSpark size={12} />
              隔离预览
            </span>
          </div>
          <div className="preview-controls">
            <div className="segmented" role="group" aria-label="预览宽度">
              <button
                type="button"
                className={!narrow ? 'active' : ''}
                aria-pressed={!narrow}
                onClick={() => setNarrow(false)}
              >
                桌面
              </button>
              <button
                type="button"
                className={narrow ? 'active' : ''}
                aria-pressed={narrow}
                onClick={() => setNarrow(true)}
              >
                窄屏
              </button>
            </div>
            <button className="icon-button" type="button" onClick={runPreview} aria-label="重新运行">
              <IconRotate size={16} />
            </button>
          </div>
        </div>

        <div className="result-scroll">
          <div className="preview-status">
            <span className={`status-dot ${runState}`} />
            {runState === 'dirty' ? '有改动，正在等待自动运行…' : '预览已和编辑区同步'}
          </div>
          <PreviewFrame
            doc={doc}
            previewId={previewId}
            title="校园留言板隔离预览"
            narrow={narrow}
            onError={handleError}
            onResetErrors={resetErrors}
          />

          {referenceNote ? (
            <div className="inline-note">
              <IconAlert size={15} />
              <span>{referenceNote}</span>
            </div>
          ) : null}

          {explained.length > 0 ? (
            <div className="error-panel" role="alert">
              <div className="error-panel-head">
                <IconAlert size={16} />
                <strong>运行错误 · {explained.length}</strong>
                <button className="icon-button tiny" type="button" onClick={resetErrors} aria-label="清除错误">
                  <IconX size={14} />
                </button>
              </div>
              {explained.map((item, index) => (
                <div className="error-item" key={`${item.title}-${index}`}>
                  <div className="error-item-head">
                    <strong>{item.title}</strong>
                    {item.line > 0 ? (
                      <button className="link-button" type="button" onClick={() => revealLine(item.line)}>
                        定位第 {item.line} 行
                      </button>
                    ) : null}
                  </div>
                  <p>{item.explanation}</p>
                  <p className="error-fix">修复建议：{item.fix}</p>
                  {item.snippet ? (
                    <pre className="code-snippet error-snippet">
                      <code>{item.snippet}</code>
                    </pre>
                  ) : null}
                </div>
              ))}
            </div>
          ) : null}

          <CheckResults result={checkResult} checking={checking} onCheck={onCheck} />
        </div>
      </section>
    </>
  );
}
