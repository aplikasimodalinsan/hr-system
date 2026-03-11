import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './store/AuthContext';
import { LabelProvider } from './store/LabelContext';
import { ThemeProvider } from './store/ThemeContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ClaimForm from './pages/ClaimForm';
import ClaimEdit from './pages/ClaimEdit';
import DraftClaims from './pages/DraftClaims';
import ClaimHistory from './pages/ClaimHistory';
import PendingApprovals from './pages/PendingApprovals';
import Notifications from './pages/Notifications';
import UserManagement from './pages/admin/UserManagement';
import SystemSettings from './pages/admin/SystemSettings';
import UiLabelManager from './pages/admin/UiLabelManager';
import UiMessageManager from './pages/admin/UiMessageManager';
import ThemeConfig from './pages/admin/ThemeConfig';
import AuditLogs from './pages/admin/AuditLogs';

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <LabelProvider>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
                <Route index element={<Navigate to="/dashboard" replace />} />
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="claims/new" element={<ClaimForm />} />
                <Route path="claims/edit/:id" element={<ClaimEdit />} />
                <Route path="claims/drafts" element={<DraftClaims />} />
                <Route path="claims/history" element={<ClaimHistory />} />
                <Route path="approvals" element={<ProtectedRoute roles={['supervisor']}><PendingApprovals /></ProtectedRoute>} />
                <Route path="notifications" element={<Notifications />} />
                <Route path="admin/users" element={<ProtectedRoute roles={['admin']}><UserManagement /></ProtectedRoute>} />
                <Route path="admin/settings" element={<ProtectedRoute roles={['admin']}><SystemSettings /></ProtectedRoute>} />
                <Route path="admin/labels" element={<ProtectedRoute roles={['admin']}><UiLabelManager /></ProtectedRoute>} />
                <Route path="admin/messages" element={<ProtectedRoute roles={['admin']}><UiMessageManager /></ProtectedRoute>} />
                <Route path="admin/theme" element={<ProtectedRoute roles={['admin']}><ThemeConfig /></ProtectedRoute>} />
                <Route path="admin/audit" element={<ProtectedRoute roles={['admin']}><AuditLogs /></ProtectedRoute>} />
              </Route>
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </LabelProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
