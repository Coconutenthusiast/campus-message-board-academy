import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { createInitialProgress, loadProgress, saveProgress, starterFor } from '../lib/storage';
import {
  DEFAULT_RULES,
  type ApiRequestRecord,
  type CodeFile,
  type LessonId,
  type ProgressState,
  type QueryRecord,
} from '../types';

interface AppContextValue {
  progress: ProgressState;
  saveState: 'saved' | 'saving';
  saveNow: () => void;
  updateDraft: (file: CodeFile, content: string) => void;
  markStarted: (lessonId: LessonId) => void;
  completeLesson: (lessonId: LessonId) => void;
  resetLessonContent: (lessonId: LessonId) => void;
  addApiRecord: (record: ApiRequestRecord) => void;
  addQueryRecord: (record: QueryRecord) => void;
  updateRules: (rules: ProgressState['rules']) => void;
  markExported: () => void;
  markFullstackDownloaded: () => void;
  clearApiHistory: () => void;
  clearQueryHistory: () => void;
  resetAllProgress: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<ProgressState>(() => loadProgress());
  const [saveState, setSaveState] = useState<'saved' | 'saving'>('saved');
  const saveTimer = useRef<number | undefined>(undefined);
  const firstRender = useRef(true);
  const progressRef = useRef(progress);
  progressRef.current = progress;

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    setSaveState('saving');
    if (saveTimer.current) window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => {
      saveProgress(progress);
      setSaveState('saved');
    }, 280);
    return () => {
      if (saveTimer.current) window.clearTimeout(saveTimer.current);
    };
  }, [progress]);

  useEffect(() => {
    const flush = () => saveProgress(progress);
    window.addEventListener('beforeunload', flush);
    document.addEventListener('visibilitychange', flush);
    return () => {
      window.removeEventListener('beforeunload', flush);
      document.removeEventListener('visibilitychange', flush);
    };
  }, [progress]);

  const saveNow = useCallback(() => {
    if (saveTimer.current) window.clearTimeout(saveTimer.current);
    saveProgress(progressRef.current);
    setSaveState('saved');
  }, []);

  const updateDraft = useCallback((file: CodeFile, content: string) => {
    setProgress((current) => ({
      ...current,
      drafts: {
        ...current.drafts,
        [file]: { content, updatedAt: Date.now() },
      },
    }));
  }, []);

  const markStarted = useCallback((lessonId: LessonId) => {
    setProgress((current) => ({
      ...current,
      lastLessonId: lessonId,
      startedAt: current.startedAt ?? Date.now(),
    }));
  }, []);

  const completeLesson = useCallback((lessonId: LessonId) => {
    setProgress((current) => ({
      ...current,
      lastLessonId: lessonId,
      completedLessons: current.completedLessons.includes(lessonId)
        ? current.completedLessons
        : [...current.completedLessons, lessonId].sort((a, b) => a - b),
    }));
  }, []);

  const resetLessonContent = useCallback((lessonId: LessonId) => {
    setProgress((current) => {
      const next: ProgressState = {
        ...current,
        completedLessons: current.completedLessons.filter((id) => id !== lessonId),
      };
      if (lessonId === 1) {
        next.drafts = {
          ...current.drafts,
          html: { content: starterFor('html'), updatedAt: Date.now() },
        };
      }
      if (lessonId === 2) {
        next.drafts = {
          ...current.drafts,
          css: { content: starterFor('css'), updatedAt: Date.now() },
        };
      }
      if (lessonId === 3) {
        next.drafts = {
          ...current.drafts,
          js: { content: starterFor('js'), updatedAt: Date.now() },
        };
      }
      if (lessonId === 4) {
        next.apiHistory = [];
      }
      if (lessonId === 5) {
        next.rules = { ...DEFAULT_RULES };
        next.apiHistory = [];
      }
      if (lessonId === 6) {
        next.queryHistory = [];
      }
      if (lessonId === 7) {
        next.exportedAt = undefined;
        next.fullstackDownloadedAt = undefined;
      }
      return next;
    });
  }, []);

  const addApiRecord = useCallback((record: ApiRequestRecord) => {
    setProgress((current) => ({
      ...current,
      apiHistory: [record, ...current.apiHistory].slice(0, 40),
    }));
  }, []);

  const addQueryRecord = useCallback((record: QueryRecord) => {
    setProgress((current) => ({
      ...current,
      queryHistory: [record, ...current.queryHistory].slice(0, 30),
    }));
  }, []);

  const updateRules = useCallback((rules: ProgressState['rules']) => {
    setProgress((current) => ({ ...current, rules }));
  }, []);

  const markExported = useCallback(() => {
    setProgress((current) => ({ ...current, exportedAt: Date.now() }));
  }, []);

  const markFullstackDownloaded = useCallback(() => {
    setProgress((current) => ({ ...current, fullstackDownloadedAt: Date.now() }));
  }, []);

  const clearApiHistory = useCallback(() => {
    setProgress((current) => ({ ...current, apiHistory: [] }));
  }, []);

  const clearQueryHistory = useCallback(() => {
    setProgress((current) => ({ ...current, queryHistory: [] }));
  }, []);

  const resetAllProgress = useCallback(() => {
    const fresh = createInitialProgress();
    setProgress(fresh);
    saveProgress(fresh);
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      progress,
      saveState,
      saveNow,
      updateDraft,
      markStarted,
      completeLesson,
      resetLessonContent,
      addApiRecord,
      addQueryRecord,
      updateRules,
      markExported,
      markFullstackDownloaded,
      clearApiHistory,
      clearQueryHistory,
      resetAllProgress,
    }),
    [
      progress,
      saveState,
      saveNow,
      updateDraft,
      markStarted,
      completeLesson,
      resetLessonContent,
      addApiRecord,
      addQueryRecord,
      updateRules,
      markExported,
      markFullstackDownloaded,
      clearApiHistory,
      clearQueryHistory,
      resetAllProgress,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppState(): AppContextValue {
  const context = useContext(AppContext);
  if (!context) throw new Error('useAppState 必须在 AppStateProvider 内使用');
  return context;
}
