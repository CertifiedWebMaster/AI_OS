import React, { useEffect, useState } from 'react';
import {
  Bell,
  Search,
  Sun,
  Moon,
  LayoutGrid,
  ShieldAlert,
} from 'lucide-react';
import { APP_REGISTRY } from '../data/osData';
import { useOS } from '../context/OSContext';
import { AppIcon3D, NexusOrb } from './AppIcon3D';

export const Taskbar: React.FC = () => {
  const {
    theme,
    toggleTheme,
    activeWorkspace,
    setActiveWorkspace,
    windows,
    activeWindowId,
    openApp,
    focusWindow,
    toggleMinimize,
    startMenuOpen,
    setStartMenuOpen,
    setSearchOpen,
    notificationsOpen,
    setNotificationsOpen,
    calendarOpen,
    setCalendarOpen,
    jarvisOpen,
    setJarvisOpen,
    notifications,
    approvals,
  } = useOS();

  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 15000);
    return () => window.clearInterval(t);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const pendingApprovals = approvals.filter((a) => a.status === 'pending').length;

  const pinnedApps = APP_REGISTRY.filter((a) => a.pinned);
  const openIds = new Set(windows.map((w) => w.appId));

  // Extra open windows not pinned
  const unpinnedOpen = windows.filter(
    (w) => !pinnedApps.some((p) => p.id === w.appId) && w.workspace === activeWorkspace
  );

  const handleTaskbarAppClick = (appId: typeof pinnedApps[number]['id']) => {
    const existing = windows.find((w) => w.appId === appId && w.workspace === activeWorkspace);
    if (!existing) {
      openApp(appId);
      return;
    }
    if (activeWindowId === existing.id && !existing.minimized) {
      toggleMinimize(existing.id);
    } else {
      focusWindow(existing.id);
    }
  };

  return (
    <div className="fixed bottom-0 inset-x-0 h-[58px] px-3 flex items-center justify-between z-[900] bg-white/74 dark:bg-[#0A0F1A]/78 backdrop-blur-2xl border-t border-slate-900/10 dark:border-white/10">
      {/* Left: Workspace Switcher */}
      <div className="flex items-center gap-1.5 min-w-[170px]">
        <div className="flex items-center gap-0.5 p-1 rounded-xl bg-slate-900/5 dark:bg-white/[0.06] border border-slate-900/8 dark:border-white/8">
          {([1, 2, 3] as const).map((ws) => (
            <button
              key={ws}
              type="button"
              onClick={() => setActiveWorkspace(ws)}
              title={`Workspace ${ws} (Ctrl+${ws})`}
              className={`px-2.5 h-7 rounded-lg text-[11px] font-medium tabular-nums transition-all whitespace-nowrap ${
                activeWorkspace === ws
                  ? 'bg-white dark:bg-white/14 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              D{ws}
            </button>
          ))}
        </div>

        {pendingApprovals > 0 && (
          <button
            type="button"
            onClick={() => openApp('security-center')}
            title="Pending approvals in Security Center"
            className="hidden lg:inline-flex items-center gap-1.5 px-2.5 h-8 rounded-lg text-[11px] font-medium text-amber-700 dark:text-amber-300 bg-amber-500/10 hover:bg-amber-500/18 border border-amber-500/20 transition-colors whitespace-nowrap"
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span className="tabular-nums">{pendingApprovals} approval{pendingApprovals > 1 ? 's' : ''}</span>
          </button>
        )}
      </div>

      {/* Center: Windows 11 / visionOS App Dock */}
      <div className="flex items-center gap-1.5">
        {/* Start Menu */}
        <button
          type="button"
          onClick={() => {
            setStartMenuOpen(!startMenuOpen);
            setNotificationsOpen(false);
            setCalendarOpen(false);
          }}
          title="Start Menu"
          className={`w-10 h-10 rounded-xl inline-flex items-center justify-center transition-all ${
            startMenuOpen
              ? 'bg-blue-600 text-white shadow-md'
              : 'text-slate-800 dark:text-slate-100 hover:bg-slate-900/8 dark:hover:bg-white/10'
          }`}
        >
          <LayoutGrid className="w-5 h-5" />
        </button>

        {/* Search */}
        <button
          type="button"
          onClick={() => {
            setSearchOpen(true);
            setStartMenuOpen(false);
          }}
          title="Search (Ctrl+K)"
          className="hidden sm:inline-flex items-center gap-2 px-3 h-9 rounded-xl bg-slate-900/5 dark:bg-white/[0.06] hover:bg-slate-900/10 dark:hover:bg-white/10 border border-slate-900/8 dark:border-white/8 text-slate-600 dark:text-slate-300 text-xs transition-colors whitespace-nowrap"
        >
          <Search className="w-3.5 h-3.5" />
          <span>Search</span>
        </button>

        {/* Jarvis Orb Launcher */}
        <button
          type="button"
          onClick={() => setJarvisOpen(!jarvisOpen)}
          title="NEXUS Assistant (Ctrl+J)"
          className={`relative w-11 h-10 rounded-xl inline-flex items-center justify-center transition-all ${
            jarvisOpen
              ? 'bg-blue-500/20 ring-1 ring-blue-400/50'
              : 'hover:bg-slate-900/8 dark:hover:bg-white/10'
          }`}
        >
          <NexusOrb size={28} active={jarvisOpen} />
        </button>

        <div className="w-px h-6 bg-slate-900/10 dark:bg-white/10 mx-0.5" />

        {/* Pinned Apps */}
        <div className="flex items-center gap-1">
          {pinnedApps.map((app) => {
            const isOpen = openIds.has(app.id);
            const activeWin = windows.find(
              (w) => w.appId === app.id && w.id === activeWindowId && !w.minimized
            );
            return (
              <button
                key={app.id}
                type="button"
                title={app.name}
                onClick={() => handleTaskbarAppClick(app.id)}
                className={`group relative w-10 h-10 rounded-xl inline-flex items-center justify-center transition-transform duration-150 hover:-translate-y-0.5 ${
                  activeWin
                    ? 'bg-slate-900/10 dark:bg-white/14'
                    : 'hover:bg-slate-900/6 dark:hover:bg-white/8'
                }`}
              >
                <AppIcon3D
                  iconName={app.iconName}
                  accentFrom={app.accentFrom}
                  accentTo={app.accentTo}
                  size="sm"
                />
                {isOpen && (
                  <span
                    className={`absolute bottom-0.5 h-[3px] rounded-full transition-all ${
                      activeWin ? 'w-4 bg-blue-500' : 'w-1.5 bg-slate-400 dark:bg-slate-500'
                    }`}
                  />
                )}
              </button>
            );
          })}

          {unpinnedOpen.map((win) => {
            const def = APP_REGISTRY.find((a) => a.id === win.appId);
            if (!def) return null;
            const isActive = activeWindowId === win.id && !win.minimized;
            return (
              <button
                key={win.id}
                type="button"
                title={win.title}
                onClick={() => (isActive ? toggleMinimize(win.id) : focusWindow(win.id))}
                className={`relative w-10 h-10 rounded-xl inline-flex items-center justify-center transition-transform duration-150 hover:-translate-y-0.5 ${
                  isActive
                    ? 'bg-slate-900/10 dark:bg-white/14'
                    : 'hover:bg-slate-900/6 dark:hover:bg-white/8'
                }`}
              >
                <AppIcon3D
                  iconName={def.iconName}
                  accentFrom={def.accentFrom}
                  accentTo={def.accentTo}
                  size="sm"
                />
                <span
                  className={`absolute bottom-0.5 h-[3px] rounded-full transition-all ${
                    isActive ? 'w-4 bg-blue-500' : 'w-1.5 bg-slate-400 dark:bg-slate-500'
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* Right: Theme, Notifications, Clock */}
      <div className="flex items-center justify-end gap-1.5 min-w-[170px]">
        <button
          type="button"
          onClick={toggleTheme}
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          className="w-9 h-9 rounded-lg inline-flex items-center justify-center text-slate-700 dark:text-slate-300 hover:bg-slate-900/8 dark:hover:bg-white/10 transition-colors"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        <button
          type="button"
          onClick={() => {
            setNotificationsOpen(!notificationsOpen);
            setCalendarOpen(false);
            setStartMenuOpen(false);
          }}
          title="Notification Center"
          className="relative w-9 h-9 rounded-lg inline-flex items-center justify-center text-slate-700 dark:text-slate-300 hover:bg-slate-900/8 dark:hover:bg-white/10 transition-colors"
        >
          <Bell className="w-4 h-4" />
          {unreadCount > 0 && (
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-blue-500" />
          )}
        </button>

        <button
          type="button"
          onClick={() => {
            setCalendarOpen(!calendarOpen);
            setNotificationsOpen(false);
            setStartMenuOpen(false);
          }}
          className="px-2.5 h-10 rounded-lg text-right hover:bg-slate-900/8 dark:hover:bg-white/10 transition-colors leading-tight"
        >
          <div className="text-[12px] font-medium tabular-nums text-slate-900 dark:text-slate-100">
            {now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </div>
          <div className="text-[10px] tabular-nums text-slate-600 dark:text-slate-400">
            {now.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
          </div>
        </button>
      </div>
    </div>
  );
};
