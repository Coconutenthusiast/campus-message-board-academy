import { Link } from 'react-router-dom';
import { LESSONS } from '../data/courses';
import { resumeLessonId } from '../lib/storage';
import { useAppState } from '../state/AppState';
import {
  IconArrowRight,
  IconBook,
  IconCheckCircle,
  IconCode,
  IconDatabase,
  IconDownload,
  IconSend,
  IconTerminal,
} from '../components/Icons';

const TOOL_META = {
  code: { label: '前端实操', icon: IconCode },
  api: { label: 'API 实验台', icon: IconSend },
  db: { label: 'SQLite 实验台', icon: IconDatabase },
  publish: { label: '导出与部署', icon: IconDownload },
} as const;

export function CourseMap() {
  const { progress } = useAppState();
  const currentId = resumeLessonId(progress);
  const completed = progress.completedLessons.length;

  return (
    <div className="course-map page-width">
      <header className="map-hero">
        <div>
          <span className="section-kicker">课程路线</span>
          <h1>七节课，做出一个完整作品</h1>
          <p>
            按顺序学习最顺，也可以随时返回复习。每节课的完成状态会保存在当前浏览器里。
          </p>
        </div>
        <div className="map-progress-card">
          <div className="map-progress-top">
            <span>总进度</span>
            <strong>
              {completed}
              <small>/ 7 节</small>
            </strong>
          </div>
          <div className="map-progress-track" aria-hidden="true">
            <span style={{ width: `${(completed / 7) * 100}%` }} />
          </div>
          <div className="map-progress-bottom">
            <IconBook size={16} />
            {completed === 7
              ? '全部完成，可以开始发布作品了'
              : `建议从第 ${currentId} 课继续`}
          </div>
        </div>
      </header>

      <div className="lesson-grid">
        {LESSONS.map((lesson) => {
          const done = progress.completedLessons.includes(lesson.id);
          const isCurrent = lesson.id === currentId && !done;
          const meta = TOOL_META[lesson.tool];
          const ToolIcon = meta.icon;
          return (
            <Link
              key={lesson.id}
              to={`/lesson/${lesson.id}`}
              className={`lesson-card${isCurrent ? ' current' : ''}${done ? ' done' : ''}`}
            >
              <div className="lesson-card-top">
                <span className="lesson-number">{done ? <IconCheckCircle size={20} /> : lesson.id}</span>
                <span className={`status-pill ${done ? 'status-done' : isCurrent ? 'status-current' : ''}`}>
                  {done ? '已完成' : isCurrent ? '进行中' : '未开始'}
                </span>
              </div>
              <div className="lesson-card-body">
                <span className="lesson-kicker">
                  <ToolIcon size={15} />
                  {meta.label} · {lesson.duration}
                </span>
                <h2>{lesson.title}</h2>
                <p>{lesson.tagline}</p>
                <ul className="lesson-goal-preview">
                  {lesson.goals.slice(0, 2).map((goal) => (
                    <li key={goal}>{goal}</li>
                  ))}
                </ul>
              </div>
              <div className="lesson-card-foot">
                <span>{done ? '复习本课' : isCurrent ? '继续学习' : '开始学习'}</span>
                <IconArrowRight size={17} />
              </div>
            </Link>
          );
        })}

        <div className="lesson-card bonus-card">
          <div className="lesson-card-top">
            <span className="lesson-number">
              <IconTerminal size={20} />
            </span>
            <span className="status-pill">交付物</span>
          </div>
          <div className="lesson-card-body">
            <span className="lesson-kicker">
              <IconDownload size={15} />
              完成后自动获得
            </span>
            <h2>你的作品包</h2>
            <p>静态网页、全栈源码、部署说明，全都可以带走。</p>
            <ul className="lesson-goal-preview">
              <li>campus-message-board.html</li>
              <li>message-board-fullstack.zip</li>
            </ul>
          </div>
          <div className="lesson-card-foot">
            <Link to="/lesson/7">查看发布与下载</Link>
            <IconArrowRight size={17} />
          </div>
        </div>
      </div>

      <div className="map-note">
        <IconBook size={18} />
        <p>
          学习建议：每节课先读「学习目标」，再运行一次起始代码观察效果。卡住时先展开第一级提示，
          仍然不理解再看第二级。完成检查后再进入下一课。
        </p>
      </div>
    </div>
  );
}
