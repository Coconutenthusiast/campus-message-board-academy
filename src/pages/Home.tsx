import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { LESSONS } from '../data/courses';
import { REFERENCE_CSS, REFERENCE_HTML } from '../data/project';
import { buildDocument } from '../lib/preview';
import { resumeLessonId } from '../lib/storage';
import { useAppState } from '../state/AppState';
import {
  IconArrowRight,
  IconCheckCircle,
  IconCode,
  IconDatabase,
  IconDownload,
  IconKeyboard,
  IconLightbulb,
  IconPlay,
  IconSpark,
  IconTerminal,
} from '../components/Icons';

export function Home() {
  const { progress } = useAppState();
  const started = Boolean(progress.startedAt);
  const resumeId = resumeLessonId(progress);
  const completed = progress.completedLessons.length;

  const heroDoc = useMemo(
    () =>
      buildDocument(
        { html: REFERENCE_HTML, css: REFERENCE_CSS, js: '', title: '校园留言板' },
        { includeBridge: false },
      ),
    [],
  );

  return (
    <div className="home">
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow-pill">
            <IconSpark size={15} />
            零基础 · 浏览器内实操 · 无需注册
          </span>
          <h1>
            从一条留言开始，
            <br />
            <span className="hero-em">搭出你的第一个网站。</span>
          </h1>
          <p className="hero-lead">
            七节短课，边学边做。你会修改页面、写交互、调接口、查数据库，
            最后带走一个能打开的网页和一个真实运行的全栈项目。
          </p>
          <div className="hero-actions">
            <Link className="button button-primary button-lg" to={`/lesson/${resumeId}`}>
              <IconPlay size={17} />
              {started && completed < 7 ? '继续学习' : started ? '回顾最后一课' : '开始学习'}
              <IconArrowRight size={18} />
            </Link>
            <Link className="button button-ghost button-lg" to="/map">
              查看课程路线
            </Link>
          </div>
          <ul className="hero-facts" aria-label="课程概况">
            <li>
              <strong>7</strong>
              <span>节短课</span>
            </li>
            <li>
              <strong>3</strong>
              <span>分钟完成第一练</span>
            </li>
            <li>
              <strong>0</strong>
              <span>安装门槛</span>
            </li>
            <li>
              <strong>1</strong>
              <span>个完整作品</span>
            </li>
          </ul>
        </div>

        <div className="hero-visual" aria-label="校园留言板成品预览">
          <div className="browser-window">
            <div className="browser-bar">
              <span className="browser-dots" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              <span className="browser-address">
                <span className="lock" aria-hidden="true" />
                campus-board.html
              </span>
              <span className="browser-tag">成品预览</span>
            </div>
            <iframe
              className="hero-preview"
              title="校园留言板成品预览"
              srcDoc={heroDoc}
              sandbox="allow-same-origin"
              tabIndex={-1}
              aria-hidden="true"
            />
          </div>
          <span className="floating-tag floating-html">HTML</span>
          <span className="floating-tag floating-css">CSS</span>
          <span className="floating-tag floating-js">JavaScript</span>
          <span className="floating-tag floating-sql">SQLite</span>
          <div className="hero-caption">
            <IconCheckCircle size={18} />
            这就是你学完后能做出的作品
          </div>
        </div>
      </section>

      <section className="home-section">
        <div className="section-head">
          <span className="section-kicker">一条主线</span>
          <h2>同一个留言板，从第一课做到发布</h2>
          <p>不换项目，不背概念。每节课只加一层能力，最后拼成完整作品。</p>
        </div>
        <ol className="route-strip">
          {LESSONS.map((lesson) => {
            const done = progress.completedLessons.includes(lesson.id);
            return (
              <li key={lesson.id} className={done ? 'route-step done' : 'route-step'}>
                <Link to={`/lesson/${lesson.id}`}>
                  <span className="route-number">{done ? <IconCheckCircle size={18} /> : lesson.id}</span>
                  <span className="route-title">{lesson.shortTitle}</span>
                  <span className="route-desc">{lesson.tagline}</span>
                </Link>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="outcome-grid">
        <article className="outcome-card">
          <span className="outcome-icon tone-teal">
            <IconCode size={22} />
          </span>
          <h3>一个能打开的网页</h3>
          <p>用自己的标题、留言和样式完成静态页面，导出成独立 HTML，随时分享。</p>
          <span className="outcome-meta">HTML · CSS · JavaScript</span>
        </article>
        <article className="outcome-card">
          <span className="outcome-icon tone-amber">
            <IconTerminal size={22} />
          </span>
          <h3>一套能用的接口</h3>
          <p>用 GET 读取、POST 提交，看懂 200 / 201 / 400，理解后端校验为什么重要。</p>
          <span className="outcome-meta">HTTP · API · 后端逻辑</span>
        </article>
        <article className="outcome-card">
          <span className="outcome-icon tone-blue">
            <IconDatabase size={22} />
          </span>
          <h3>一个真实的全栈项目</h3>
          <p>带走 Node.js + SQLite 完整源码，用 PowerShell 启动，留言写入磁盘并持久保存。</p>
          <span className="outcome-meta">SQLite · Node.js · 部署</span>
        </article>
      </section>

      <section className="home-section home-how">
        <div className="section-head">
          <span className="section-kicker">怎么学</span>
          <h2>每一步都有运行结果和具体反馈</h2>
        </div>
        <div className="how-grid">
          <div className="how-item">
            <IconPlay size={20} />
            <div>
              <h3>先运行，再检查</h3>
              <p>代码在隔离预览里运行，页面、接口响应和查询结果就是判题依据。</p>
            </div>
          </div>
          <div className="how-item">
            <IconLightbulb size={20} />
            <div>
              <h3>两级提示，不直接给答案</h3>
              <p>先给思路，再给关键写法。卡住时逐步展开，KB 不再干瞪眼。</p>
            </div>
          </div>
          <div className="how-item">
            <IconKeyboard size={20} />
            <div>
              <h3>键盘也能完成全部操作</h3>
              <p>Ctrl + Enter 运行，Ctrl + Shift + Enter 检查，Ctrl + S 保存草稿。</p>
            </div>
          </div>
          <div className="how-item">
            <IconDownload size={20} />
            <div>
              <h3>成果真的能带走</h3>
              <p>导出包含你修改的静态网页，下载可运行的全栈代码，附发布清单。</p>
            </div>
          </div>
        </div>
      </section>

      <section className="home-cta">
        <div>
          <span className="section-kicker">现在开始</span>
          <h2>第一课只需要改一个标题</h2>
          <p>打开工作台，浏览器已经替你把环境准备好了。</p>
        </div>
        <div className="home-cta-actions">
          <Link className="button button-primary button-lg" to={`/lesson/${resumeId}`}>
            {started ? '继续上次学习' : '开始第一课'}
            <IconArrowRight size={18} />
          </Link>
          {completed > 0 ? (
            <Link className="button button-ghost" to="/lesson/7">
              查看发布与下载
            </Link>
          ) : null}
        </div>
      </section>
    </div>
  );
}
