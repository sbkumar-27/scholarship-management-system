import React, { useEffect, useRef, useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { Bell, LogOut, Menu, X } from 'lucide-react';
import { getNotifications, markNotificationRead } from '../api/admin';
import { timeAgo } from '../utils/format';

export default function SidebarLayout({
  navItems,
  homePath,
  avatarInitials = 'U',
  notifications: notificationsProp,
  onNotificationClick,
  onLogout,
  isAdmin = false,
  children,
}) {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [adminNotifications, setAdminNotifications] = useState([]);
  const notifRef = useRef(null);

  const usesInternalAdminNotifs = isAdmin && notificationsProp === undefined;
  const notifications = usesInternalAdminNotifs
    ? adminNotifications
    : notificationsProp || [];
  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    if (!usesInternalAdminNotifs) return;
    let mounted = true;
    getNotifications()
      .then((data) => {
        if (mounted) setAdminNotifications(data || []);
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, [usesInternalAdminNotifs]);

  useEffect(() => {
    function handleOutsideClick(e) {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    }
    function handleEscape(e) {
      if (e.key === 'Escape') {
        setNotifOpen(false);
        setMobileMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const handleItemClick = async (item) => {
    setNotifOpen(false);
    if (onNotificationClick) {
      onNotificationClick(item);
      return;
    }
    if (usesInternalAdminNotifs) {
      try {
        await markNotificationRead(item._id);
        setAdminNotifications((prev) =>
          prev.map((n) => (n._id === item._id ? { ...n, read: true } : n))
        );
      } catch {
        // ignore
      }
      if (item.link) {
        navigate(item.link);
      }
    }
  };

  const profilePath =
    isAdmin || String(homePath).startsWith('/admin')
      ? '/admin/profile'
      : '/profile';

  const renderSidebarContent = (onNavigate) => (
    <>
      <div className="flex h-14 items-center justify-between border-b border-border px-5">
        <Link
          to={homePath}
          onClick={onNavigate}
          className="flex flex-col leading-tight"
        >
          <span className="text-base font-semibold tracking-tight text-primary">
            Akatsuki
          </span>
          <span className="text-[11px] font-medium text-muted">
            Scholarship Portal
          </span>
        </Link>
        {onNavigate && (
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={onNavigate}
            className="rounded-[6px] p-1 text-muted hover:bg-background hover:text-text md:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <nav className="flex flex-1 flex-col gap-1 p-3">
        {navItems.map(({ label, to, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onNavigate}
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

      {onLogout && (
        <div className="border-t border-border p-3">
          <button
            type="button"
            onClick={() => {
              if (onNavigate) onNavigate();
              onLogout();
            }}
            className="flex w-full items-center gap-3 rounded-[6px] px-3 py-2 text-sm font-medium text-muted transition-colors hover:bg-background hover:text-text"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            <span>Sign out</span>
          </button>
        </div>
      )}
    </>
  );

  return (
    <div className="flex min-h-screen bg-background text-text">
      <aside className="hidden w-[240px] shrink-0 flex-col border-r border-border bg-white md:flex">
        {renderSidebarContent(null)}
      </aside>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 flex md:hidden">
          <div
            className="fixed inset-0 bg-text/30"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-50 flex w-[240px] max-w-[80vw] flex-col border-r border-border bg-white">
            {renderSidebarContent(() => setMobileMenuOpen(false))}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center justify-between border-b border-border bg-white px-4 md:justify-end md:px-6">
          <div className="flex items-center gap-3 md:hidden">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setMobileMenuOpen(true)}
              className="flex h-8 w-8 items-center justify-center rounded-[6px] border border-border bg-white text-muted hover:bg-background hover:text-text"
            >
              <Menu className="h-4 w-4" />
            </button>
            <Link to={homePath} className="flex flex-col leading-tight">
              <span className="text-sm font-semibold text-primary">Akatsuki</span>
              <span className="text-[10px] font-medium text-muted">
                Scholarship Portal
              </span>
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                aria-label="Notifications"
                aria-expanded={notifOpen}
                onClick={() => setNotifOpen((prev) => !prev)}
                className="relative flex h-8 w-8 items-center justify-center rounded-[6px] border border-border bg-white text-muted hover:bg-background hover:text-text"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span
                    aria-label={`${unreadCount} unread notifications`}
                    className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-danger"
                  />
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 z-40 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-[6px] border border-border bg-white">
                  <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
                    <span className="text-xs font-semibold uppercase tracking-wide text-muted">
                      Notifications
                    </span>
                    {unreadCount > 0 && (
                      <span className="text-xs font-medium text-primary">
                        {unreadCount} unread
                      </span>
                    )}
                  </div>

                  {notifications.length === 0 ? (
                    <div className="px-4 py-6 text-center text-xs text-muted">
                      No notifications yet.
                    </div>
                  ) : (
                    <ul className="max-h-80 divide-y divide-border overflow-y-auto">
                      {notifications.slice(0, 6).map((item) => (
                        <li key={item._id}>
                          <button
                            type="button"
                            onClick={() => handleItemClick(item)}
                            className={`flex w-full items-start gap-2.5 px-4 py-3 text-left transition-colors hover:bg-background ${
                              item.read ? 'bg-white' : 'bg-primary-tint/35'
                            }`}
                          >
                            <span
                              className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                                item.read ? 'bg-transparent' : 'bg-primary'
                              }`}
                            />
                            <div className="min-w-0 flex-1">
                              {item.title && (
                                <p className="text-xs font-semibold text-text">
                                  {item.title}
                                </p>
                              )}
                              <p className="text-xs leading-relaxed text-text">
                                {item.message}
                              </p>
                              <p className="mt-1 text-[11px] text-muted">
                                {timeAgo(item.createdAt)}
                              </p>
                            </div>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>

            <Link
              to={profilePath}
              aria-label="User profile"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-primary-tint text-xs font-semibold text-primary"
            >
              {avatarInitials}
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
