import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ToastProvider } from './components';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import OnboardingPage from './pages/OnboardingPage';
import HomePage from './pages/HomePage';
import ScholarshipsPage from './pages/ScholarshipsPage';
import ScholarshipDetailPage from './pages/ScholarshipDetailPage';
import StatusPage from './pages/StatusPage';
import ProfilePage from './pages/ProfilePage';
import AdminLoginPage from './pages/AdminLoginPage';
import AdminRegisterPage from './pages/AdminRegisterPage';
import AdminHomePage from './pages/AdminHomePage';
import AdminScholarshipsPage from './pages/AdminScholarshipsPage';
import AdminScholarshipDetailPage from './pages/AdminScholarshipDetailPage';
import AdminVerificationPage from './pages/AdminVerificationPage';
import AdminProfilePage from './pages/AdminProfilePage';

export default function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <Routes>
          {/* Admin routes (declared before catch-all) */}
          <Route path="/admin" element={<Navigate to="/admin/home" replace />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin/register" element={<AdminRegisterPage />} />
          <Route path="/admin/home" element={<AdminHomePage />} />
          <Route path="/admin/scholarships" element={<AdminScholarshipsPage />} />
          <Route path="/admin/scholarships/:id" element={<AdminScholarshipDetailPage />} />
          <Route path="/admin/verification" element={<AdminVerificationPage />} />
          <Route path="/admin/profile" element={<AdminProfilePage />} />
          <Route path="/admin/*" element={<Navigate to="/admin/home" replace />} />

          {/* Student routes */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/onboarding" element={<OnboardingPage />} />
          <Route path="/home" element={<HomePage />} />
          <Route path="/scholarships" element={<ScholarshipsPage />} />
          <Route path="/scholarships/:id" element={<ScholarshipDetailPage />} />
          <Route path="/status" element={<StatusPage />} />
          <Route path="/profile" element={<ProfilePage />} />

          {/* Catch-all for non-admin unknown paths */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </ToastProvider>
  );
}
