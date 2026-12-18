import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { Bell } from 'lucide-react';

export default function SidebarLayout({
  navItems,
  homePath,
  avatarInitials = 'U',
  children,
}) {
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
          <button
            type="button"
            aria-label="Notifications"
            className="flex h-8 w-8 items-center justify-center rounded-[6px] border border-border bg-white text-muted hover:bg-background hover:text-text"
          >
            <Bell className="h-4 w-4" />
          </button>
          <div
            aria-label="User avatar"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-primary-tint text-xs font-semibold text-primary"
          >
            {avatarInitials}
          </div>
        </header>

        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
