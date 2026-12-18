import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Home, Award, ClipboardList, User } from 'lucide-react';
import SidebarLayout from './SidebarLayout';
import {
  getMe,
  getNotifications,
  logout,
  markNotificationRead,
  subscribeStudentState,
} from '../api/student';
import { getInitials } from '../utils/format';

const STUDENT_NAV = [
  { label: 'Home', to: '/home', icon: Home },
  { label: 'Scholarships', to: '/scholarships', icon: Award },
  { label: 'Status Tracking', to: '/status', icon: ClipboardList },
  { label: 'Profile', to: '/profile', icon: User },
];

export default function StudentLayout({ children }) {
  const navigate = useNavigate();
  const [initials, setInitials] = useState('ST');
  const [notifications, setNotifications] = useState([]);

  const refreshHeaderData = useCallback(async () => {
    try {
      const [user, notifs] = await Promise.all([getMe(), getNotifications()]);
      setInitials(getInitials(user?.name));
      setNotifications(notifs || []);
    } catch {
      // Keep fallback state if unauthenticated
    }
  }, []);

  useEffect(() => {
    refreshHeaderData();
    return subscribeStudentState(refreshHeaderData);
  }, [refreshHeaderData]);

  const handleNotificationClick = async (item) => {
    if (!item.read) {
      await markNotificationRead(item._id);
    }
    navigate(item.link || '/status');
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <SidebarLayout
      navItems={STUDENT_NAV}
      homePath="/home"
      avatarInitials={initials}
      notifications={notifications}
      onNotificationClick={handleNotificationClick}
      onLogout={handleLogout}
    >
      {children}
    </SidebarLayout>
  );
}
