import { STARTER_CSS, STARTER_HTML, STARTER_JS } from '../data/project';
import { DEFAULT_RULES, type LessonId, type ProgressState } from '../types';

export const STORAGE_KEY = 'campus-board:progress:v1';

export function starterFor(file: 'html' | 'css' | 'js'): string {
  if (file === 'html') return STARTER_HTML;
  if (file === 'css') return STARTER_CSS;
  return STARTER_JS;
}

export function createInitialProgress(): ProgressState {
  const now = Date.now();
  return {
    completedLessons: [],
    lastLessonId: 1,
    drafts: {
      html: { content: STARTER_HTML, updatedAt: now },
      css: { content: STARTER_CSS, updatedAt: now },
      js: { content: STARTER_JS, updatedAt: now },
    },
    rules: { ...DEFAULT_RULES },
    apiHistory: [],
    queryHistory: [],
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function normalizeLessonId(value: unknown): LessonId {
  const n = Number(value);
  if (Number.isInteger(n) && n >= 1 && n <= 7) return n as LessonId;
  return 1;
}

export function loadProgress(): ProgressState {
  const initial = createInitialProgress();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return initial;
    const data: unknown = JSON.parse(raw);
    if (!isRecord(data)) return initial;

    const completed = Array.isArray(data.completedLessons)
      ? (data.completedLessons
          .map(normalizeLessonId)
          .filter((id, index, arr) => arr.indexOf(id) === index) as LessonId[])
      : [];

    const drafts = { ...initial.drafts };
    if (isRecord(data.drafts)) {
      const storedDrafts = data.drafts;
      (['html', 'css', 'js'] as const).forEach((file) => {
        const stored = storedDrafts[file];
        if (isRecord(stored) && typeof stored.content === 'string') {
          drafts[file] = {
            content: stored.content,
            updatedAt: typeof stored.updatedAt === 'number' ? stored.updatedAt : Date.now(),
          };
        }
      });
    }

    const rules = isRecord(data.rules)
      ? {
          requireContent:
            typeof data.rules.requireContent === 'boolean'
              ? data.rules.requireContent
              : DEFAULT_RULES.requireContent,
          requireName:
            typeof data.rules.requireName === 'boolean'
              ? data.rules.requireName
              : DEFAULT_RULES.requireName,
          maxLength:
            typeof data.rules.maxLength === 'number' && data.rules.maxLength >= 1
              ? Math.min(500, Math.floor(data.rules.maxLength))
              : DEFAULT_RULES.maxLength,
        }
      : { ...DEFAULT_RULES };

    return {
      ...initial,
      completedLessons: completed,
      lastLessonId: normalizeLessonId(data.lastLessonId),
      drafts,
      rules,
      apiHistory: Array.isArray(data.apiHistory) ? data.apiHistory.slice(0, 40) : [],
      queryHistory: Array.isArray(data.queryHistory) ? data.queryHistory.slice(0, 30) : [],
      startedAt: typeof data.startedAt === 'number' ? data.startedAt : undefined,
      exportedAt: typeof data.exportedAt === 'number' ? data.exportedAt : undefined,
      fullstackDownloadedAt:
        typeof data.fullstackDownloadedAt === 'number' ? data.fullstackDownloadedAt : undefined,
    };
  } catch {
    return initial;
  }
}

export function saveProgress(progress: ProgressState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // 浏览器禁用存储时，课程仍可在当前页面内使用。
  }
}

export function resumeLessonId(progress: ProgressState): LessonId {
  if (!progress.startedAt) return 1;
  if (!progress.completedLessons.includes(progress.lastLessonId)) {
    return progress.lastLessonId;
  }
  const firstIncomplete = ([1, 2, 3, 4, 5, 6, 7] as LessonId[]).find(
    (id) => !progress.completedLessons.includes(id),
  );
  return firstIncomplete ?? 7;
}
