import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './routes/ProtectedRoute';
import AppLayout from './components/layout/AppLayout';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import ApplicationsPage from './pages/ApplicationsPage';
import PipelinePage from './pages/PipelinePage';
import InterviewsPage from './pages/InterviewsPage';
import ImportApplicationsPage from './pages/ImportApplicationsPage';
import AnalyticsPage from './pages/AnalyticsPage';
import SyncActivityPage from './pages/SyncActivityPage';
import SettingsPage from './pages/SettingsPage';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/applications" element={<ApplicationsPage />} />
          <Route path="/pipeline" element={<PipelinePage />} />
          <Route path="/interviews" element={<InterviewsPage />} />
          <Route path="/integrations" element={<ImportApplicationsPage />} />
          <Route path="/imports" element={<ImportApplicationsPage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
          <Route path="/sync" element={<SyncActivityPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
