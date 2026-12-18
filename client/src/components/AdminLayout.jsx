import React from 'react';
import { Home, Award, ShieldCheck, User } from 'lucide-react';
import SidebarLayout from './SidebarLayout';
import { getStoredAdminUser } from '../api/admin';
import { getInitials } from '../utils/format';

const ADMIN_NAV = [
  { label: 'Home', to: '/admin/home', icon: Home },
  { label: 'Scholarships', to: '/admin/scholarships', icon: Award },
  { label: 'Student Verification', to: '/admin/verification', icon: ShieldCheck },
  { label: 'Profile', to: '/admin/profile', icon: User },
];

export default function AdminLayout({ children }) {
  const admin = getStoredAdminUser();
  const initials = getInitials(admin?.name);

  return (
    <SidebarLayout
      navItems={ADMIN_NAV}
      homePath="/admin/home"
      avatarInitials={initials}
      isAdmin
    >
      {children}
    </SidebarLayout>
  );
}
