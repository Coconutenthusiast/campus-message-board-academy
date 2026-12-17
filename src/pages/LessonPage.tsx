import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { getLesson, nextLessonId, prevLessonId } from '../data/courses';
import { runLessonChecks } from '../lib/grader';
import { resetDatabase } from '../lib/database';
import { useAppState } from '../state/AppState';
import type { CheckResult } from '../types';
import { LessonGuide } from '../components/LessonGuide';
import { CodeWorkbench } from '../components/CodeWorkbench';
import { ApiLab } from '../components/ApiLab';
import { DbLab } from '../components/DbLab';
import { PublishLab } from '../components/PublishLab';
import { ConfirmDialog } from '../components/Modal';
import {
  IconAlert,
  IconArrowLeft,
  IconArrowRight,
  IconCheckCircle,
  IconKeyboard,
  IconRotate,
} from '../components/Icons';

type MobileTab = 'guide' | 'work' | 'result';

const TAB_LABELS = {
  code: { guide: '课程指引', work: '编辑区', result: '运行结果' },
  api: { guide: '课程指引', work: '请求', result: '响应' },
  db: { guide: '课程指引', work: 'SQL 查询', result: '结果' },
  publish: { guide: '课程指引', work: '导出下载', result: '预览' },
} as const;

export function LessonPage() {
  const params = useParams();
  const lessonId = Number(params.id);
  const lesson = Number.isInteger(lessonId) ? getLesson(lessonId) : undefined;
  const {
    progress,
    markStarted,
    completeLesson,
    resetLessonContent,
    clearQueryHistory,
    saveNow,
  } = useAppState();
  const [checkResult, setCheckResult] = useState<CheckResult | null>(null);
  const [checking, setChecking] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [resetTick, setResetTick] = useState(0);
  const [mobileTab, setMobileTab] = useState<MobileTab>('guide');
  const [toast, setToast] = useState('');

  useEffect(() => {
    if (!lesson) return;
    markStarted(lesson.id);
    setCheckResult(null);
    setChecking(false);
    setMobileTab('guide');
  }, [lesson, markStarted]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(''), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
        event.preventDefault();
        saveNow();
        setToast('草稿已保存');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [saveNow]);

  const handleCheck = useCallback(async () => {
    if (!lesson || checking) return;
    setChecking(true);
    try {
      const result = await runLessonChecks(lesson, progress);
      setCheckResult(result);
      setMobileTab('result');
      if (result.passed) {
        completeLesson(lesson.id);
        setToast('本课通过，进度已保存');
      } else {
        setToast('还有任务未通过，请查看检查反馈');
      }
    } catch (error) {
      setCheckResult({
        passed: false,
        tasks: [],
        summary: `检查过程出错：${error instanceof Error ? error.message : String(error)}`,
      });
      setToast('检查过程出错，请刷新后重试');
    } finally {
      setChecking(false);
    }
  }, [checking, completeLesson, lesson, progress]);

  const handleReset = useCallback(() => {
    if (!lesson) return;
    if (lesson.id === 6) {
      resetDatabase();
      clearQueryHistory();
    }
    resetLessonContent(lesson.id);
    setResetTick((value) => value + 1);
    setCheckResult(null);
    setResetOpen(false);
    setToast('已重置本课内容');
    if (lesson.tool === 'code') setMobileTab('work');
  }, [clearQueryHistory, lesson, resetLessonContent]);

  const resetDescription = useMemo(() => {
    if (!lesson) return '';
    if (lesson.tool === 'code') {
      const file = lesson.activeFile === 'css' ? 'CSS' : lesson.activeFile === 'js' ? 'JavaScript' : 'HTML';
      return `这会丢弃你在本课 ${file} 文件中的修改，恢复起始代码；其他文件不受影响。此操作无法撤销。`;
    }
    if (lesson.id === 4) return '这会清空 API 请求历史，恢复起始状态。此操作无法撤销。';
    if (lesson.id === 5) return '这会恢复默认校验规则，并清空 API 请求历史。此操作无法撤销。';
    if (lesson.id === 6) return '这会删除浏览器内 SQLite 的全部留言，恢复 3 条示例数据，并清空查询历史。此操作无法撤销。';
    return '这会清除导出与下载记录；已经下载到电脑的文件不会被删除。';
  }, [lesson]);

  if (!lesson) {
    return <Navigate to="/map" replace />;
  }

  const isCompleted = progress.completedLessons.includes(lesson.id);
  const nextId = nextLessonId(lesson.id);
  const prevId = prevLessonId(lesson.id);
  const labels = TAB_LABELS[lesson.tool];

  const shared = {
    lesson,
    checkResult,
    checking,
    onCheck: handleCheck,
    onResetRequest: () => setResetOpen(true),
  };

  return (
    <div className="lesson-page">
      <div className="lesson-topbar page-width">
        <Link to="/map" className="back-link">
          <IconArrowLeft size={16} />
          课程路线
        </Link>
        <div className="lesson-crumb">
          第 {lesson.id} 课 / 7 · {lesson.duration}
          {isCompleted ? (
            <span className="crumb-done">
              <IconCheckCircle size={14} /> 已完成
            </span>
          ) : null}
        </div>
        <span className="lesson-save-note">草稿自动保存</span>
      </div>

      <header className="lesson-heading page-width">
        <div>
          <span className="section-kicker">{lesson.shortTitle} · 实操课</span>
          <h1>{lesson.title}</h1>
          <p>{lesson.tagline}</p>
        </div>
        <div className="lesson-head-actions">
          <button className="button button-ghost button-small" type="button" onClick={() => setResetOpen(true)}>
            <IconRotate size={15} />
            重置本课
          </button>
          <button
            className="button button-primary button-small"
            type="button"
            onClick={handleCheck}
            disabled={checking}
          >
            <IconCheckCircle size={16} />
            {checking ? '检查中…' : '检查任务'}
          </button>
        </div>
      </header>

      <div className="mobile-tabs page-width" role="tablist" aria-label="课程工作区切换">
        {(['guide', 'work', 'result'] as MobileTab[]).map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={mobileTab === tab}
            className={mobileTab === tab ? 'active' : ''}
            onClick={() => setMobileTab(tab)}
          >
            {labels[tab]}
          </button>
        ))}
      </div>

      <div className="workbench page-width" data-mobile-tab={mobileTab}>
        <LessonGuide lesson={lesson} checkResult={checkResult} checking={checking} />
        <div key={`${lesson.id}-${resetTick}`} className="stage-panels">
          {lesson.tool === 'code' ? (
            <CodeWorkbench
              {...shared}
              onRequestWorkTab={() => setMobileTab('work')}
            />
          ) : null}
          {lesson.tool === 'api' ? <ApiLab {...shared} /> : null}
          {lesson.tool === 'db' ? <DbLab {...shared} /> : null}
          {lesson.tool === 'publish' ? <PublishLab {...shared} /> : null}
        </div>
      </div>

      <footer className="lesson-footer page-width">
        <div className="lesson-footer-nav">
          {prevId ? (
            <Link to={`/lesson/${prevId}`} className="button button-ghost button-small">
              <IconArrowLeft size={15} />
              上一课
            </Link>
          ) : (
            <span />
          )}
          {nextId ? (
            isCompleted ? (
              <Link to={`/lesson/${nextId}`} className="button button-primary button-small">
                下一课
                <IconArrowRight size={15} />
              </Link>
            ) : (
              <button
                className="button button-disabled button-small"
                type="button"
                title="先通过本课检查"
                disabled
              >
                下一课
                <IconArrowRight size={15} />
              </button>
            )
          ) : (
            <Link to="/map" className="button button-primary button-small">
              回到课程路线
              <IconArrowRight size={15} />
            </Link>
          )}
        </div>
        <div className="lesson-footer-hint">
          <IconKeyboard size={16} />
          <span>
            <kbd>Ctrl</kbd> + <kbd>Enter</kbd> 运行/发送 · <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>Enter</kbd>{' '}
            检查 · <kbd>Ctrl</kbd> + <kbd>S</kbd> 保存
          </span>
        </div>
      </footer>

      <ConfirmDialog
        open={resetOpen}
        title="确认重置本课？"
        description={resetDescription}
        confirmLabel="确认重置"
        tone="danger"
        onConfirm={handleReset}
        onCancel={() => setResetOpen(false)}
      />

      {toast ? (
        <div className="toast" role="status">
          <IconAlert size={16} />
          {toast}
        </div>
      ) : null}
    </div>
  );
}
