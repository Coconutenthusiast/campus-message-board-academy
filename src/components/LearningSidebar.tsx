import type { CSSProperties } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LESSONS } from '../data/courses';
import { resumeLessonId } from '../lib/storage';
import { useAppState } from '../state/AppState';
import type { LessonId } from '../types';
import { IconArrowRight, IconCheck, IconX } from './Icons';

interface LearningSidebarProps {
  onClose: () => void;
}

const MODULES: { id: string; title: string; caption: string; lessons: LessonId[] }[] = [
  { id: 'page', title: '页面基础', caption: 'HTML · CSS · JavaScript', lessons: [1, 2, 3] },
  { id: 'api', title: '接口与校验', caption: 'HTTP · API · 后端逻辑', lessons: [4, 5] },
  { id: 'ship', title: '数据与发布', caption: 'SQLite · 导出上线', lessons: [6, 7] },
];

export function LearningSidebar({ onClose }: LearningSidebarProps) {
  const { progress } = useAppState();
  const location = useLocation();
  const completed = new Set(progress.completedLessons);
  const resumeId = resumeLessonId(progress);
  const total = LESSONS.length;
  const percent = Math.round((completed.size / total) * 100);
  const activeId = Number(location.pathname.match(/^\/lesson\/(\d+)/)?.[1] ?? 0);

  return (
    <aside id="learning-sidebar" className="learning-sidebar" aria-label="学习路径与进度">
      <div className="sidebar-head">
        <div>
          <span className="section-kicker">学习路径</span>
          <h2>七节课，做出作品</h2>
        </div>
        <button className="sidebar-close" type="button" onClick={onClose} aria-label="关闭学习路径">
          <IconX size={18} />
        </button>
      </div>

      <div className="sidebar-overview">
        <div
          className="sidebar-ring"
          style={{ '--ring-progress': `${percent}%` } as CSSProperties}
          aria-label={`总进度 ${percent}%，已完成 ${completed.size} 节，共 ${total} 节`}
        >
          <span>{percent}%</span>
        </div>
        <div className="sidebar-overview-text">
          <strong>
            {completed.size}
            <span> / {total} 节</span>
          </strong>
          <small>{percent === 100 ? '全部完成，可以去发布作品了' : '进度自动保存在当前浏览器'}</small>
        </div>
      </div>

      <nav className="sidebar-nav" aria-label="课程章节">
        {MODULES.map((module) => {
          const lessons = LESSONS.filter((lesson) => module.lessons.includes(lesson.id));
          const doneCount = lessons.filter((lesson) => completed.has(lesson.id)).length;
          return (
            <section className="sidebar-module" key={module.id}>
              <div className="sidebar-module-head">
                <div>
                  <h3>{module.title}</h3>
                  <span>{module.caption}</span>
                </div>
                <em>
                  {doneCount}/{lessons.length}
                </em>
              </div>
              <div className="sidebar-module-track" aria-hidden="true">
                <span style={{ width: `${(doneCount / lessons.length) * 100}%` }} />
              </div>
              <div className="sidebar-lessons">
                {lessons.map((lesson) => {
                  const done = completed.has(lesson.id);
                  const active = lesson.id === activeId;
                  const isResume = lesson.id === resumeId && !done && !active;
                  return (
                    <Link
                      key={lesson.id}
                      to={`/lesson/${lesson.id}`}
                      onClick={onClose}
                      className={`sidebar-lesson${done ? ' done' : ''}${active ? ' active' : ''}`}
                      aria-current={active ? 'page' : undefined}
                    >
                      <span className="sidebar-lesson-index">
                        {done ? <IconCheck size={12} /> : lesson.id}
                      </span>
                      <span className="sidebar-lesson-text">
                        <strong>{lesson.shortTitle}</strong>
                        <small>{lesson.title}</small>
                      </span>
                      {active ? (
                        <span className="sidebar-state active">当前</span>
                      ) : done ? (
                        <span className="sidebar-state done">完成</span>
                      ) : isResume ? (
                        <span className="sidebar-state">继续</span>
                      ) : null}
                    </Link>
                  );
                })}
              </div>
            </section>
          );
        })}
      </nav>

      <Link className="sidebar-resume" to={`/lesson/${resumeId}`} onClick={onClose}>
        <span>
          <small>{completed.size === total ? '重新回顾' : '继续学习'}</small>
          <strong>第 {resumeId} 课</strong>
        </span>
        <IconArrowRight size={17} />
      </Link>
    </aside>
  );
}
