import React, { useEffect, useRef, useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { Bell, Check } from 'lucide-react';
import { getNotifications, markNotificationRead } from '../api/admin';

export default function SidebarLayout({
  navItems,
  homePath,
  avatarInitials = 'U',
  isAdmin = false,
  children,
}) {
  const navigate = useNavigate();
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (!isAdmin) return;
    let mounted = true;
    getNotifications()
      .then((data) => {
        if (mounted) setNotifications(data);
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, [isAdmin]);

  useEffect(() => {
    if (!notifOpen) return;
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [notifOpen]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleMarkRead = async (notif) => {
    try {
      await markNotificationRead(notif._id);
      setNotifications((prev) =>
        prev.map((n) => (n._id === notif._id ? { ...n, read: true } : n))
      );
      if (notif.link) {
        setNotifOpen(false);
        navigate(notif.link);
      }
    } catch {
      // ignore
    }
  };

  return (
    <div className="flex min-h-screen bg-background text-text">
      <aside className="flex w-[240px] shrink-0 flex-col border-r border-border bg-white">
        <div className="flex h-14 items-center border-b border-border px-5">
          <Link
            to={homePath}
            className="text-lg font-semibold tracking-tight text-primary"
          >
            Patrata
          </Link>
        </div>
        <nav className="flex flex-1 flex-col gap-1 p-3">
          {navItems.map(({ label, to, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-[6px] px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-primary-tint text-primary'
                    : 'text-muted hover:bg-background hover:text-text'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center justify-end gap-3 border-b border-border bg-white px-6">
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              aria-label="Notifications"
              onClick={() => isAdmin && setNotifOpen((prev) => !prev)}
              className="relative flex h-8 w-8 items-center justify-center rounded-[6px] border border-border bg-white text-muted hover:bg-background hover:text-text"
            >
              <Bell className="h-4 w-4" />
              {isAdmin && unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-white">
                  {unreadCount}
                </span>
              )}
            </button>

            {isAdmin && notifOpen && (
              <div className="absolute right-0 top-10 z-40 w-80 rounded-[6px] border border-border bg-white">
                <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
                  <span className="text-xs font-semibold uppercase tracking-wide text-muted">
                    Notifications
                  </span>
                  <span className="text-xs text-muted">{unreadCount} unread</span>
                </div>
                <div className="max-h-72 divide-y divide-border overflow-y-auto">
                  {notifications.length === 0 ? (
                    <p className="px-4 py-6 text-center text-xs text-muted">
                      No notifications.
                    </p>
                  ) : (
                    notifications.map((notif) => (
                      <div
                        key={notif._id}
                        className={`flex items-start gap-2.5 px-4 py-3 ${
                          notif.read ? 'bg-white' : 'bg-primary-tint/40'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold text-text">
                            {notif.title}
                          </p>
                          <p className="mt-0.5 text-xs text-muted">
                            {notif.message}
                          </p>
                          <p className="mt-1 text-[11px] text-muted">
                            {notif.createdAt}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleMarkRead(notif)}
                          title={notif.read ? 'Open' : 'Mark as read'}
                          className="mt-0.5 rounded-[6px] border border-border bg-white p-1 text-muted hover:text-primary"
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          <Link
            to={isAdmin ? '/admin/profile' : '/profile'}
            aria-label="User avatar"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-primary-tint text-xs font-semibold text-primary"
          >
            {avatarInitials}
          </Link>
        </header>

        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
