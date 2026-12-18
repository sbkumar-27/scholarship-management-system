import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Home, Award, ShieldCheck, User } from 'lucide-react';
import SidebarLayout from './SidebarLayout';
import { getStoredAdminUser, logoutAdmin } from '../api/admin';
import { getInitials } from '../utils/format';

const ADMIN_NAV = [
  { label: 'Home', to: '/admin/home', icon: Home },
  { label: 'Scholarships', to: '/admin/scholarships', icon: Award },
  { label: 'Student Verification', to: '/admin/verification', icon: ShieldCheck },
  { label: 'Profile', to: '/admin/profile', icon: User },
];

export default function AdminLayout({ children }) {
  const navigate = useNavigate();
  const admin = getStoredAdminUser();
  const initials = getInitials(admin?.name);

  const handleLogout = () => {
    logoutAdmin();
    navigate('/login');
  };

  return (
    <SidebarLayout
      navItems={ADMIN_NAV}
      homePath="/admin/home"
      avatarInitials={initials}
      user={admin}
      onLogout={handleLogout}
      isAdmin
    >
      {children}
    </SidebarLayout>
  );
}
