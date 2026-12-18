import React, { useEffect, useRef, useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  Bell,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  User as UserIcon,
  X,
} from 'lucide-react';
import { getNotifications, markNotificationRead } from '../api/admin';
import { clearStoredAuth } from '../api/client';
import { timeAgo } from '../utils/format';

const SIDEBAR_STORAGE_KEY = 'akatsuki_sidebar_collapsed';

function readCollapsedPref() {
  try {
    return localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

function writeCollapsedPref(value) {
  try {
    localStorage.setItem(SIDEBAR_STORAGE_KEY, String(value));
  } catch {
    // ignore storage errors
  }
}

export default function SidebarLayout({
  navItems,
  homePath,
  avatarInitials = 'U',
  user = null,
  notifications: notificationsProp,
  onNotificationClick,
  onLogout,
  isAdmin = false,
  children,
}) {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(() => readCollapsedPref());
  const [notifOpen, setNotifOpen] = useState(false);
  const [avatarOpen, setAvatarOpen] = useState(false);
  const [adminNotifications, setAdminNotifications] = useState([]);
  const notifRef = useRef(null);
  const avatarRef = useRef(null);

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
      if (avatarRef.current && !avatarRef.current.contains(e.target)) {
        setAvatarOpen(false);
      }
    }
    function handleEscape(e) {
      if (e.key === 'Escape') {
        setNotifOpen(false);
        setAvatarOpen(false);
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

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      writeCollapsedPref(next);
      return next;
    });
  };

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

  const handleSignOut = () => {
    setAvatarOpen(false);
    if (onLogout) {
      onLogout();
      return;
    }
    clearStoredAuth();
    navigate('/login');
  };

  const renderLogo = (onNavigate) => (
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
  );

  const renderNavLinks = (isCollapsed, onNavigate) => (
    <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-3">
      {navItems.map(({ label, to, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          onClick={onNavigate}
          title={isCollapsed ? label : undefined}
          className={({ isActive }) =>
            `flex items-center rounded-[6px] py-2 text-sm font-medium transition-colors ${
              isCollapsed ? 'justify-center px-2' : 'gap-3 px-3'
            } ${
              isActive
                ? 'bg-primary-tint text-primary'
                : 'text-muted hover:bg-background hover:text-text'
            }`
          }
        >
          <Icon className="h-4 w-4 shrink-0" />
          {!isCollapsed && <span className="truncate">{label}</span>}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-background text-text">
      {/* Desktop fixed collapsible sidebar */}
      <aside
        className={`hidden shrink-0 flex-col border-r border-border bg-white transition-[width] duration-200 md:flex ${
          collapsed ? 'w-[64px]' : 'w-[240px]'
        }`}
      >
        <div
          className={`flex h-14 shrink-0 items-center border-b border-border ${
            collapsed ? 'justify-center px-2' : 'justify-between px-4'
          }`}
        >
          {!collapsed && renderLogo(null)}
          <button
            type="button"
            onClick={toggleCollapsed}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="flex h-8 w-8 items-center justify-center rounded-[6px] text-muted hover:bg-background hover:text-text"
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>
        </div>

        {renderNavLinks(collapsed, null)}
      </aside>

      {/* Mobile overlay drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 flex md:hidden">
          <div
            className="fixed inset-0 bg-text/30"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-50 flex h-full w-[240px] max-w-[80vw] flex-col border-r border-border bg-white">
            <div className="flex h-14 shrink-0 items-center justify-between border-b border-border px-4">
              {renderLogo(() => setMobileMenuOpen(false))}
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-[6px] p-1 text-muted hover:bg-background hover:text-text"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {renderNavLinks(false, () => setMobileMenuOpen(false))}
          </aside>
        </div>
      )}

      {/* Right pane: fixed top bar + independently scrolling main content */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="flex h-14 shrink-0 items-center justify-between border-b border-border bg-white px-4 md:justify-end md:px-6">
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
            {/* Notifications dropdown */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                aria-label="Notifications"
                aria-expanded={notifOpen}
                onClick={() => {
                  setAvatarOpen(false);
                  setNotifOpen((prev) => !prev);
                }}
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

            {/* Avatar dropdown */}
            <div className="relative" ref={avatarRef}>
              <button
                type="button"
                aria-label="Account menu"
                aria-expanded={avatarOpen}
                onClick={() => {
                  setNotifOpen(false);
                  setAvatarOpen((prev) => !prev);
                }}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-primary-tint text-xs font-semibold text-primary transition-colors hover:border-primary"
              >
                {avatarInitials}
              </button>

              {avatarOpen && (
                <div className="absolute right-0 z-40 mt-2 w-64 rounded-[6px] border border-border bg-white">
                  <div className="border-b border-border px-4 py-3">
                    <p className="truncate text-sm font-semibold text-text">
                      {user?.name || (isAdmin ? 'Administrator' : 'Student')}
                    </p>
                    {user?.email && (
                      <p className="truncate text-xs text-muted">{user.email}</p>
                    )}
                    {isAdmin && user?.designation && (
                      <p className="mt-0.5 truncate text-xs text-muted">
                        {user.designation}
                      </p>
                    )}
                  </div>

                  <div className="p-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setAvatarOpen(false);
                        navigate(profilePath);
                      }}
                      className="flex w-full items-center gap-2.5 rounded-[6px] px-3 py-2 text-left text-sm text-text hover:bg-background"
                    >
                      <UserIcon className="h-4 w-4 text-muted" />
                      <span>My profile</span>
                    </button>
                  </div>

                  <div className="border-t border-border p-1.5">
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="flex w-full items-center gap-2.5 rounded-[6px] px-3 py-2 text-left text-sm text-danger hover:bg-danger/10"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Sign out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
