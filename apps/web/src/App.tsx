import { BrowserRouter, Navigate, Route, Routes } from 'react-router';

import { AuthProvider } from './auth/AuthProvider';
import { RouteGuard } from './auth/RouteGuards';
import { AppShell } from './layout/AppShell';
import { DashboardPage } from './pages/DashboardPage';
import { LoginPage } from './pages/LoginPage';
import { PassportPage } from './pages/PassportPage';
import { ProjectPage } from './pages/ProjectPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { PublicPassportPage } from './pages/PublicPassportPage';
import { RoadmapPage } from './pages/RoadmapPage';
import { TicketPage } from './pages/TicketPage';
import { TicketsPage } from './pages/TicketsPage';
import { TrainingPage } from './pages/TrainingPage';
import { WelcomePage } from './pages/WelcomePage';
import { LessonPage } from './workspace/LessonPage';
import { WorkspacePage } from './workspace/WorkspacePage';
import { RegisterPage } from './pages/RegisterPage';

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/p/:slug" element={<PublicPassportPage />} />
          <Route path="/welcome" element={<WelcomePage />} />
          <Route element={<RouteGuard allow="anonymous" />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>
          <Route element={<RouteGuard allow="authenticated" />}>
            <Route path="/tickets/:key/code" element={<WorkspacePage />} />
            <Route path="/training/:id" element={<LessonPage />} />
            <Route element={<AppShell />}>
              <Route path="/passport" element={<PassportPage />} />
              <Route path="/roadmap" element={<RoadmapPage />} />
              <Route path="/training" element={<TrainingPage />} />
              <Route path="/" element={<DashboardPage />} />
              <Route path="/tickets" element={<TicketsPage />} />
              <Route path="/tickets/:key" element={<TicketPage />} />
              <Route path="/projects" element={<ProjectsPage />} />
              <Route path="/projects/:slug" element={<ProjectPage />} />
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
