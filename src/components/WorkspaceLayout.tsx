import React, { useState } from 'react';
import { useAppState } from '../context/AppStateContext';
import { AppRoute } from '../types';

interface WorkspaceLayoutProps {
  activeNav: AppRoute;
  title: string;
  subtitle: string;
  headerAction?: React.ReactNode;
  maxWidthClass?: string;
  children: React.ReactNode;
}

const NAV_ITEMS: { route: AppRoute; icon: string; label: string }[] = [
  { route: 'dashboard', icon: 'dashboard', label: 'Overview' },
  { route: 'scanner', icon: 'radar', label: 'Scam Scanner' },
  { route: 'journey', icon: 'route', label: 'Scam Journey Map' },
  { route: 'safe-action', icon: 'verified_user', label: 'SafeAction Center' },
  { route: 'cases', icon: 'folder_managed', label: 'Scam Cases' },
  { route: 'patterns', icon: 'hub', label: 'Pattern Intelligence' },
  { route: 'learning', icon: 'school', label: 'Safety Learning' },
  { route: 'history', icon: 'history', label: 'Analysis History' },
  { route: 'settings', icon: 'settings', label: 'Settings' },
];

export const WorkspaceLayout: React.FC<WorkspaceLayoutProps> = ({
  activeNav,
  title,
  subtitle,
  headerAction,
  maxWidthClass = 'max-w-7xl',
  children,
}) => {
  const { navigate, settings } = useAppState();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const initials = settings.fullName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('') || 'AK';

  const handleNavClick = (target: AppRoute) => {
    setSidebarOpen(false);
    navigate(target);
  };

  return (
    <div className="min-h-screen flex bg-surface text-on-surface font-body antialiased">
      {/* Mobile Drawer Backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-scrim/60 z-40 lg:hidden"
          aria-hidden="true"
        />
      )}

      {/* Left Sidebar */}
      <aside
        aria-label="Application navigation"
        className={`fixed inset-y-0 left-0 z-50 w-64 min-h-screen bg-surface-dim border-r border-outline-variant flex flex-col justify-between transform transition-transform duration-surface-enter lg:translate-x-0 lg:static ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-4 flex flex-col gap-6">
          <div className="flex items-center justify-between px-2 pt-1">
            <button
              type="button"
              onClick={() => handleNavClick('landing')}
              className="flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container rounded"
            >
              <div className="w-8 h-8 rounded bg-primary-container text-on-primary-container flex items-center justify-center">
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  shield_lock
                </span>
              </div>
              <span className="font-headline text-title-lg text-on-surface">CyberRaksha</span>
            </button>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close navigation"
              className="lg:hidden text-on-surface-variant hover:text-primary"
            >
              <span className="material-symbols-outlined" aria-hidden="true">
                close
              </span>
            </button>
          </div>

          <nav className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeNav === item.route;
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => handleNavClick(item.route)}
                  aria-current={isActive ? 'page' : undefined}
                  className={
                    isActive
                      ? 'flex items-center gap-3 px-3 py-2.5 rounded bg-surface-container-high text-primary border border-outline-variant font-label text-label-lg text-left whitespace-nowrap'
                      : 'flex items-center gap-3 px-3 py-2.5 rounded text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface font-label text-label-lg transition-colors text-left whitespace-nowrap'
                  }
                >
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-outline-variant flex items-center justify-between gap-3 px-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-full bg-surface-container-high border border-outline-variant flex items-center justify-center text-primary font-headline text-title-md shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="font-title text-title-md text-on-surface truncate">{settings.fullName}</p>
              <p className="font-body text-body-sm text-on-surface-variant">Active Session</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('auth')}
            title="Log Out"
            aria-label="Log Out"
            className="p-2 rounded text-on-surface-variant hover:text-danger hover:bg-surface-container-low transition-colors shrink-0"
          >
            <span className="material-symbols-outlined" aria-hidden="true">
              logout
            </span>
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 bg-surface/90 backdrop-blur-md border-b border-outline-variant px-gutter-lg py-gutter-md flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden p-2 rounded bg-surface-container-high border border-outline-variant text-on-surface shrink-0"
            >
              <span className="material-symbols-outlined" aria-hidden="true">
                menu
              </span>
            </button>
            <div className="min-w-0">
              <h1 className="font-headline text-headline-md text-on-surface truncate">{title}</h1>
              <p className="font-body text-body-sm text-on-surface-variant truncate">{subtitle}</p>
            </div>
          </div>
          {headerAction && <div className="flex items-center gap-3 shrink-0">{headerAction}</div>}
        </header>

        <main className={`flex-1 ${maxWidthClass} w-full mx-auto px-gutter-lg py-gutter-lg flex flex-col gap-6`}>
          {children}
        </main>
      </div>
    </div>
  );
};
