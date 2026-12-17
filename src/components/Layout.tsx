import { useCallback, useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAppState } from '../state/AppState';
import { IconHome, IconLogo, IconMap, IconMenu } from './Icons';
import { LearningSidebar } from './LearningSidebar';

export function Layout() {
  const { progress } = useAppState();
  const location = useLocation();
  const isLesson = location.pathname.startsWith('/lesson/');
  const completed = progress.completedLessons.length;
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const closeSidebar = useCallback(() => setSidebarOpen(false), []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setSidebarOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!sidebarOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSidebarOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    document.body.classList.add('sidebar-lock');
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.classList.remove('sidebar-lock');
    };
  }, [sidebarOpen]);

  return (
    <div className={`app${isLesson ? ' app-lesson' : ''}${sidebarOpen ? ' sidebar-open' : ''}`}>
      <LearningSidebar onClose={closeSidebar} />

      <div className="app-body">
        <a className="skip-link" href="#main-content">
          跳到主要内容
        </a>
        <header className="app-header">
          <div className="header-inner">
            <button
              className="sidebar-toggle"
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="打开学习路径"
              aria-expanded={sidebarOpen}
              aria-controls="learning-sidebar"
            >
              <IconMenu size={20} />
            </button>

            <Link to="/" className="brand" aria-label="校园留言板学习平台首页">
              <span className="brand-mark">
                <IconLogo size={22} />
              </span>
              <span className="brand-text">
                <strong>校园留言板</strong>
                <small>网站搭建 · 实操课堂</small>
              </span>
            </Link>

            <nav className="main-nav" aria-label="主导航">
              <NavLink to="/" end className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                <IconHome size={17} />
                <span>首页</span>
              </NavLink>
              <NavLink
                to="/map"
                className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
              >
                <IconMap size={17} />
                <span>课程路线</span>
              </NavLink>
            </nav>

            <Link to="/map" className="progress-chip" aria-label={`学习进度：已完成 ${completed} 节，共 7 节`}>
              <span className="progress-chip-label">学习进度</span>
              <span className="progress-chip-track" aria-hidden="true">
                <span style={{ width: `${(completed / 7) * 100}%` }} />
              </span>
              <strong>
                {completed}
                <span>/7</span>
              </strong>
            </Link>
          </div>
        </header>

        <main id="main-content" className={isLesson ? 'app-main app-main-lesson' : 'app-main'}>
          <Outlet />
        </main>

        {!isLesson ? (
          <footer className="app-footer">
            <div className="footer-inner">
              <span>校园留言板 · 网站搭建学习与实操模拟平台</span>
              <span>课程、模拟 API 与 SQLite 均随站点打包 · 无需注册</span>
            </div>
          </footer>
        ) : null}
      </div>

      <button
        className="sidebar-backdrop"
        type="button"
        aria-label="关闭学习路径"
        tabIndex={sidebarOpen ? 0 : -1}
        onClick={closeSidebar}
      />
    </div>
  );
}

