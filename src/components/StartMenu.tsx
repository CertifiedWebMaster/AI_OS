import React, { useMemo, useState } from 'react';
import { LogIn, LogOut, Power, Search, ShieldCheck, X } from 'lucide-react';
import { APP_REGISTRY } from '../data/osData';
import { useOS } from '../context/OSContext';
import { AppIcon3D } from './AppIcon3D';

export const StartMenu: React.FC = () => {
  const {
    startMenuOpen,
    setStartMenuOpen,
    openApp,
    closeAllWindows,
    user,
    loginWithGoogle,
    logout,
  } = useOS();
  const [query, setQuery] = useState('');
  const [showAll, setShowAll] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return APP_REGISTRY;
    return APP_REGISTRY.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q) ||
        a.description.toLowerCase().includes(q)
    );
  }, [query]);

  if (!startMenuOpen) return null;

  const displayed = showAll || query.trim() ? filtered : filtered.slice(0, 12);

  return (
    <>
      <div
        className="fixed inset-0 z-[840]"
        onClick={() => setStartMenuOpen(false)}
      />
      <div className="animate-menu-in fixed bottom-[68px] left-1/2 -translate-x-1/2 w-[min(640px,calc(100vw-24px))] max-h-[min(620px,calc(100vh-100px))] z-[850] flex flex-col rounded-2xl overflow-hidden border border-slate-900/12 dark:border-white/12 bg-white/88 dark:bg-[#0D1320]/88 backdrop-blur-3xl shadow-[0_32px_80px_-16px_rgba(2,6,23,0.65)] text-slate-900 dark:text-slate-100">
        {/* Search Header */}
        <div className="p-5 pb-3">
          <div className="relative flex items-center">
            <Search className="w-4 h-4 text-slate-500 dark:text-slate-400 absolute left-3.5" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search applications, agents, and settings"
              autoFocus
              className="w-full h-10 pl-10 pr-9 rounded-xl bg-slate-900/5 dark:bg-white/[0.06] border border-slate-900/10 dark:border-white/10 text-sm outline-none focus:ring-2 focus:ring-blue-500/50 placeholder:text-slate-500 dark:placeholder:text-slate-400"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-2.5 p-1 text-slate-500 hover:text-slate-900 dark:hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Apps Grid */}
        <div className="flex-1 overflow-y-auto px-5 pb-4">
          <div className="flex items-center justify-between mb-3">
            <span className="font-display text-xs font-semibold text-slate-600 dark:text-slate-300">
              {showAll || query ? `Applications (${filtered.length})` : 'Pinned Applications'}
            </span>
            {!query && (
              <button
                type="button"
                onClick={() => setShowAll((v) => !v)}
                className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
              >
                {showAll ? 'Show pinned' : `All apps (${APP_REGISTRY.length})`}
              </button>
            )}
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
            {displayed.map((app) => (
              <button
                key={app.id}
                type="button"
                onClick={() => openApp(app.id)}
                className="group flex flex-col items-center gap-2 p-2.5 rounded-xl hover:bg-slate-900/6 dark:hover:bg-white/8 transition-colors text-center"
              >
                <AppIcon3D
                  iconName={app.iconName}
                  accentFrom={app.accentFrom}
                  accentTo={app.accentTo}
                  size="md"
                  className="transition-transform duration-150 group-hover:scale-105"
                />
                <span className="text-[11px] font-medium leading-tight text-slate-800 dark:text-slate-200 line-clamp-2">
                  {app.shortName}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Account Footer */}
        <div className="flex items-center justify-between px-5 py-3 border-t border-slate-900/8 dark:border-white/8 bg-slate-900/[0.025] dark:bg-white/[0.02]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-blue-600 text-white text-xs font-semibold flex items-center justify-center shrink-0">
              {(user?.displayName || user?.email || 'N')[0].toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold truncate">
                {user?.displayName || 'Local Workspace'}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {user?.email || 'Sign in to sync with cloud'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => openApp('security-center')}
              title="Security Center"
              className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-900/8 dark:hover:bg-white/10"
            >
              <ShieldCheck className="w-4 h-4" />
            </button>
            {user ? (
              <button
                type="button"
                onClick={() => void logout()}
                title="Sign out"
                className="px-2.5 h-8 rounded-lg inline-flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-900/8 dark:hover:bg-white/10"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign out</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void loginWithGoogle().catch(() => {})}
                className="px-2.5 h-8 rounded-lg inline-flex items-center gap-1.5 text-xs font-medium bg-blue-600 text-white hover:bg-blue-500 transition-colors"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign in</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                closeAllWindows();
                setStartMenuOpen(false);
              }}
              title="Close all windows"
              className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-rose-500/15 hover:text-rose-500 transition-colors"
            >
              <Power className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </>
  );
};
