import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppStateProvider } from './state/AppState';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { CourseMap } from './pages/CourseMap';
import { LessonPage } from './pages/LessonPage';

export default function App() {
  return (
    <AppStateProvider>
      <HashRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="map" element={<CourseMap />} />
            <Route path="lesson/:id" element={<LessonPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </HashRouter>
    </AppStateProvider>
  );
}
