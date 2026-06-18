import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { useThemeStore } from './store/themeStore';

// ─── Auth Pages ───
import LoginPage from './pages/auth/LoginPage';
import AdminLoginPage from './pages/auth/AdminLoginPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import EmailVerificationPage from './pages/auth/EmailVerificationPage';

// ─── User Pages ───
import { UserDashboard } from './pages/user/UserDashboard';

// ─── Admin Pages ───
import { AdminLayout } from './components/admin/AdminLayout';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AssignmentManagement } from './pages/admin/AssignmentManagement';
import { CreateAssignment } from './pages/admin/CreateAssignment';
import { TaskMonitoring } from './pages/admin/TaskMonitoring';
import { EscalationManagement } from './pages/admin/EscalationManagement';
import { UserManagement } from './pages/admin/UserManagement';
import { AdminCommunication } from './pages/admin/AdminCommunication';
import { Reports } from './pages/admin/Reports';
import { AuditTrail } from './pages/admin/AuditTrail';
import { Notifications } from './pages/admin/Notifications';
import { TaskDetails } from './pages/admin/TaskDetails';
import { CreateUser } from './pages/admin/CreateUser';
import { DepartmentManagement } from './pages/admin/DepartmentManagement';
import ProtectedRoute from './routes/ProtectedRoute';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: false,
    },
  },
});

function App() {
  const { darkMode } = useThemeStore();

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200">
        <QueryClientProvider client={queryClient}>
          <BrowserRouter
            future={{
              v7_startTransition: true,
              v7_relativeSplatPath: true,
            }}
          >
            <Routes>
              {/* ─── Public Auth Routes ─── */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/admin/login" element={<AdminLoginPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/verify-email" element={<EmailVerificationPage />} />

              {/* ─── Protected Routes ─── */}
              <Route element={<ProtectedRoute />}>
                <Route path="/dashboard" element={<UserDashboard />} />

                <Route path="/admin" element={<AdminLayout />}>
                  <Route index element={<AdminDashboard />} />
                  <Route path="assignments" element={<AssignmentManagement />} />
                  <Route path="assignments/create" element={<CreateAssignment />} />
                  <Route path="assignments/:id" element={<TaskDetails />} />
                  <Route path="monitoring" element={<TaskMonitoring />} />
                  <Route path="escalations" element={<EscalationManagement />} />
                  <Route path="users" element={<UserManagement />} />
                  <Route path="users/create" element={<CreateUser />} />
                  <Route path="departments" element={<DepartmentManagement />} />
                  <Route path="communication" element={<AdminCommunication />} />
                  <Route path="reports" element={<Reports />} />
                  <Route path="audit" element={<AuditTrail />} />
                  <Route path="notifications" element={<Notifications />} />
                </Route>
              </Route>

              {/* ─── Catch-all redirect ─── */}
              <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
          </BrowserRouter>
          <Toaster richColors position="top-right" />
        </QueryClientProvider>
      </div>
    </div>
  );
}

export default App;
