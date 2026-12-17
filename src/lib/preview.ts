import {
  BASE_CSS,
  DEFAULT_WORKING_JS,
  REFERENCE_CSS,
  REFERENCE_HTML,
} from '../data/project';
import type { CodeFile, ProgressState } from '../types';

export interface ProjectFiles {
  html: string;
  css: string;
  js: string;
  title?: string;
}

export interface BuildDocumentOptions {
  includeBridge?: boolean;
  preludeScript?: string;
  extraCss?: string;
  extraBodyHtml?: string;
  title?: string;
  previewId?: string;
}

const BRIDGE_PLACEHOLDER = '999999';

function bridgeScript(previewId: string): string {
  return `<script>
(function () {
  window.__previewErrors = [];
  window.__previewId = ${JSON.stringify(previewId)};
  window.__studentScriptTagLine = ${BRIDGE_PLACEHOLDER};
  function report(message, kind, docLine, column, stack) {
    var line = 0;
    if (docLine && window.__studentScriptTagLine) {
      line = docLine - window.__studentScriptTagLine + 1;
      if (line < 1 || line > 5000) line = docLine;
    }
    var entry = {
      message: String(message || '未知错误'),
      kind: kind,
      line: line,
      column: column || 0,
      stack: String(stack || '')
    };
    window.__previewErrors.push(entry);
    try {
      parent.postMessage(
        { type: 'campus-preview-error', previewId: window.__previewId, error: entry },
        '*'
      );
    } catch (err) {}
  }
  window.addEventListener('error', function (event) {
    report(
      event.message,
      'runtime',
      event.lineno,
      event.colno,
      event.error && event.error.stack
    );
  });
  window.addEventListener('unhandledrejection', function (event) {
    var reason = event.reason;
    report(
      reason && reason.message ? reason.message : String(reason),
      'promise',
      0,
      0,
      reason && reason.stack
    );
  });
  var originalError = console.error;
  console.error = function () {
    var text = Array.prototype.slice.call(arguments).map(function (item) {
      if (item instanceof Error) return item.message;
      if (typeof item === 'object') {
        try { return JSON.stringify(item); } catch (e) { return String(item); }
      }
      return String(item);
    }).join(' ');
    report(text, 'console', 0, 0, '');
    originalError.apply(console, arguments);
  };
})();
</script>`;
}

function escapeClosingScript(source: string): string {
  return source.replace(/<\/script/gi, '<\\/script');
}

export function buildDocument(files: ProjectFiles, options: BuildDocumentOptions = {}): string {
  const title = options.title ?? files.title ?? '校园留言板';
  const includeBridge = options.includeBridge ?? false;
  const bridge = includeBridge ? `${bridgeScript(options.previewId ?? 'preview')}\n` : '';
  const prelude = options.preludeScript
    ? `<script>\n${escapeClosingScript(options.preludeScript)}\n</script>\n`
    : '';
  const css = `${BASE_CSS}\n${options.extraCss ?? ''}\n${files.css ?? ''}`;
  const studentJs = escapeClosingScript(files.js ?? '');

  const head = `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${title.replace(/[<>]/g, '')}</title>
  <style>
${css}
  </style>
</head>
<body>
${files.html ?? ''}
${options.extraBodyHtml ?? ''}
`;
  const beforeStudentTag = `${head}${bridge}${prelude}`;
  const hasStudentJs = studentJs.trim().length > 0;
  const studentTagLine = hasStudentJs
    ? `${beforeStudentTag}<script id="student-js">\n`.split('\n').length
    : 0;
  const studentBlock = hasStudentJs
    ? `<script id="student-js">
${studentJs}
</script>
`
    : '';
  const doc = `${beforeStudentTag}${studentBlock}</body>
</html>`;
  return doc.replace(`window.__studentScriptTagLine = ${BRIDGE_PLACEHOLDER};`, `window.__studentScriptTagLine = ${studentTagLine};`);
}

function stripComments(source: string): string {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/^\s*\/\/.*$/gm, '');
}

export function isCssMeaningful(css: string): boolean {
  const stripped = stripComments(css).trim();
  return stripped.length > 12 && stripped.includes('{');
}

export function isJsMeaningful(js: string): boolean {
  return stripComments(js).trim().length > 12;
}

export function htmlHasBoard(html: string): boolean {
  const hasList = /<ul[\s>]/i.test(html) && /<li[\s>]/i.test(html);
  const hasForm = /<form[\s>]/i.test(html) && /<textarea[\s>]/i.test(html);
  return hasList && hasForm;
}

export interface EffectiveProject extends ProjectFiles {
  usedReferenceHtml: boolean;
  usedReferenceCss: boolean;
  usedFallbackJs: boolean;
}

export function effectiveProject(
  progress: ProgressState,
  lessonId: number,
  options: { forExport?: boolean } = {},
): EffectiveProject {
  const htmlDraft = progress.drafts.html.content;
  const cssDraft = progress.drafts.css.content;
  const jsDraft = progress.drafts.js.content;

  const incomplete = !htmlHasBoard(htmlDraft);
  const usedReferenceHtml = lessonId >= 2 && incomplete;
  const html = usedReferenceHtml ? REFERENCE_HTML : htmlDraft;

  const cssMeaningful = isCssMeaningful(cssDraft);
  const usedReferenceCss = lessonId >= 2 && !cssMeaningful;
  let css = cssMeaningful ? cssDraft : '';
  if (usedReferenceCss && lessonId >= 3) css = REFERENCE_CSS;

  const jsMeaningful = isJsMeaningful(jsDraft);
  const usedFallbackJs = Boolean(options.forExport) && !jsMeaningful;
  const js = usedFallbackJs ? DEFAULT_WORKING_JS : jsDraft;

  return {
    html,
    css,
    js,
    title: '校园留言板',
    usedReferenceHtml,
    usedReferenceCss,
    usedFallbackJs,
  };
}

export function fileContent(progress: ProgressState, file: CodeFile): string {
  return progress.drafts[file].content;
}
