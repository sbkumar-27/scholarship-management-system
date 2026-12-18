import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ToastProvider } from './components';
import { getStoredToken, getStoredUser } from './api/client';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import OnboardingPage from './pages/OnboardingPage';
import HomePage from './pages/HomePage';
import ScholarshipsPage from './pages/ScholarshipsPage';
import ScholarshipDetailPage from './pages/ScholarshipDetailPage';
import StatusPage from './pages/StatusPage';
import ProfilePage from './pages/ProfilePage';
import AdminRegisterPage from './pages/AdminRegisterPage';
import AdminHomePage from './pages/AdminHomePage';
import AdminScholarshipsPage from './pages/AdminScholarshipsPage';
import AdminScholarshipDetailPage from './pages/AdminScholarshipDetailPage';
import AdminVerificationPage from './pages/AdminVerificationPage';
import AdminProfilePage from './pages/AdminProfilePage';

function RequireRole({ role, children }) {
  const token = getStoredToken();
  const user = getStoredUser();

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== role) {
    return (
      <Navigate
        to={user.role === 'admin' ? '/admin/home' : '/home'}
        replace
      />
    );
  }

  return children;
}

export default function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <Routes>
          {/* Public auth routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/admin/register" element={<AdminRegisterPage />} />
          <Route path="/admin/login" element={<Navigate to="/login" replace />} />

          {/* Admin routes (declared before catch-all) */}
          <Route
            path="/admin"
            element={
              <RequireRole role="admin">
                <Navigate to="/admin/home" replace />
              </RequireRole>
            }
          />
          <Route
            path="/admin/home"
            element={
              <RequireRole role="admin">
                <AdminHomePage />
              </RequireRole>
            }
          />
          <Route
            path="/admin/scholarships"
            element={
              <RequireRole role="admin">
                <AdminScholarshipsPage />
              </RequireRole>
            }
          />
          <Route
            path="/admin/scholarships/:id"
            element={
              <RequireRole role="admin">
                <AdminScholarshipDetailPage />
              </RequireRole>
            }
          />
          <Route
            path="/admin/verification"
            element={
              <RequireRole role="admin">
                <AdminVerificationPage />
              </RequireRole>
            }
          />
          <Route
            path="/admin/profile"
            element={
              <RequireRole role="admin">
                <AdminProfilePage />
              </RequireRole>
            }
          />
          <Route
            path="/admin/*"
            element={
              <RequireRole role="admin">
                <Navigate to="/admin/home" replace />
              </RequireRole>
            }
          />

          {/* Student routes */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route
            path="/onboarding"
            element={
              <RequireRole role="student">
                <OnboardingPage />
              </RequireRole>
            }
          />
          <Route
            path="/home"
            element={
              <RequireRole role="student">
                <HomePage />
              </RequireRole>
            }
          />
          <Route
            path="/scholarships"
            element={
              <RequireRole role="student">
                <ScholarshipsPage />
              </RequireRole>
            }
          />
          <Route
            path="/scholarships/:id"
            element={
              <RequireRole role="student">
                <ScholarshipDetailPage />
              </RequireRole>
            }
          />
          <Route
            path="/status"
            element={
              <RequireRole role="student">
                <StatusPage />
              </RequireRole>
            }
          />
          <Route
            path="/profile"
            element={
              <RequireRole role="student">
                <ProfilePage />
              </RequireRole>
            }
          />

          {/* Catch-all for non-admin unknown paths */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </ToastProvider>
  );
}
