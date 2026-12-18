import React from 'react';
import { Home, Award, ClipboardList, User } from 'lucide-react';
import SidebarLayout from './SidebarLayout';

const STUDENT_NAV = [
  { label: 'Home', to: '/home', icon: Home },
  { label: 'Scholarships', to: '/scholarships', icon: Award },
  { label: 'Status Tracking', to: '/status', icon: ClipboardList },
  { label: 'Profile', to: '/profile', icon: User },
];

export default function StudentLayout({ children }) {
  return (
    <SidebarLayout navItems={STUDENT_NAV} homePath="/home" avatarInitials="ST">
      {children}
    </SidebarLayout>
  );
}
