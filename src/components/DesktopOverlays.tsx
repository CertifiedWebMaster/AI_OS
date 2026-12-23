import React, { useMemo, useState } from 'react';
import { Bell, Calendar as CalIcon, CheckCheck, Search, X } from 'lucide-react';
import { APP_REGISTRY } from '../data/osData';
import { useOS } from '../context/OSContext';
import { AppIcon3D } from './AppIcon3D';

export const SpotlightSearch: React.FC = () => {
  const { searchOpen, setSearchOpen, openApp, files, agents, setSelectedAgentId, sendJarvisCommand, setJarvisOpen } = useOS();
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matchedApps = APP_REGISTRY.filter(
      (a) => !q || a.name.toLowerCase().includes(q) || a.category.toLowerCase().includes(q)
    ).slice(0, 6);
    const matchedAgents = agents
      .filter((a) => !q || a.name.toLowerCase().includes(q) || a.role.toLowerCase().includes(q))
      .slice(0, 4);
    const matchedFiles = q
      ? files.filter((f) => f.name.toLowerCase().includes(q) || f.category.toLowerCase().includes(q)).slice(0, 4)
      : [];
    return { matchedApps, matchedAgents, matchedFiles };
  }, [query, files, agents]);

  if (!searchOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[950] flex items-start justify-center pt-[12vh] bg-slate-950/35 backdrop-blur-sm"
      onClick={() => setSearchOpen(false)}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-menu-in w-[min(600px,calc(100vw-24px))] rounded-2xl overflow-hidden border border-slate-900/12 dark:border-white/14 bg-white/92 dark:bg-[#0D1320]/94 backdrop-blur-3xl shadow-2xl text-slate-900 dark:text-slate-100"
      >
        <div className="flex items-center px-4 h-13 border-b border-slate-900/8 dark:border-white/8">
          <Search className="w-4 h-4 text-slate-500 mr-3 shrink-0" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && query.trim()) {
                setSearchOpen(false);
                setJarvisOpen(true);
                void sendJarvisCommand(query.trim());
                setQuery('');
              }
            }}
            placeholder="Search apps, agents, files, or press Enter to ask NEXUS"
            className="flex-1 bg-transparent text-sm outline-none placeholder:text-slate-500 dark:placeholder:text-slate-400"
          />
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            className="p-1 text-slate-500 hover:text-slate-900 dark:hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[380px] overflow-y-auto p-3 space-y-4">
          {results.matchedApps.length > 0 && (
            <div>
              <div className="px-2 pb-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                Applications
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                {results.matchedApps.map((app) => (
                  <button
                    key={app.id}
                    type="button"
                    onClick={() => openApp(app.id)}
                    className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl hover:bg-slate-900/6 dark:hover:bg-white/8 text-left transition-colors"
                  >
                    <AppIcon3D
                      iconName={app.iconName}
                      accentFrom={app.accentFrom}
                      accentTo={app.accentTo}
                      size="xs"
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-medium truncate">{app.name}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{app.category}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.matchedAgents.length > 0 && (
            <div>
              <div className="px-2 pb-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                AI Agents
              </div>
              <div className="space-y-0.5">
                {results.matchedAgents.map((agent) => (
                  <button
                    key={agent.id}
                    type="button"
                    onClick={() => {
                      setSelectedAgentId(agent.id);
                      openApp('agent-center');
                    }}
                    className="w-full flex items-center justify-between px-2.5 py-2 rounded-xl hover:bg-slate-900/6 dark:hover:bg-white/8 text-left transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <AppIcon3D
                        iconName={agent.iconName}
                        accentFrom={agent.accentFrom}
                        accentTo={agent.accentTo}
                        size="xs"
                      />
                      <span className="text-xs font-medium truncate">{agent.name}</span>
                    </div>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">{agent.role}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.matchedFiles.length > 0 && (
            <div>
              <div className="px-2 pb-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                Files
              </div>
              <div className="space-y-0.5">
                {results.matchedFiles.map((file) => (
                  <button
                    key={file.id}
                    type="button"
                    onClick={() => openApp('file-explorer')}
                    className="w-full flex items-center justify-between px-2.5 py-2 rounded-xl hover:bg-slate-900/6 dark:hover:bg-white/8 text-left text-xs"
                  >
                    <span className="font-medium truncate">{file.name}</span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">{file.category}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const NotificationPopover: React.FC = () => {
  const { notificationsOpen, setNotificationsOpen, notifications, markAllNotificationsRead, openApp } = useOS();
  if (!notificationsOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-[840]" onClick={() => setNotificationsOpen(false)} />
      <div className="animate-menu-in fixed bottom-[68px] right-3 w-[340px] max-h-[440px] z-[850] flex flex-col rounded-2xl overflow-hidden border border-slate-900/12 dark:border-white/12 bg-white/90 dark:bg-[#0D1320]/90 backdrop-blur-3xl shadow-2xl text-slate-900 dark:text-slate-100">
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-900/8 dark:border-white/8">
          <div className="flex items-center gap-2 font-display text-xs font-semibold">
            <Bell className="w-3.5 h-3.5" />
            <span>Notifications</span>
          </div>
          <button
            type="button"
            onClick={markAllNotificationsRead}
            className="flex items-center gap-1 text-[11px] text-blue-600 dark:text-blue-400 hover:underline"
          >
            <CheckCheck className="w-3.5 h-3.5" />
            <span>Mark read</span>
          </button>
        </div>
        <div className="overflow-y-auto p-2 space-y-1">
          {notifications.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
              No notifications right now.
            </div>
          ) : (
            notifications.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => {
                  if (n.appId) openApp(n.appId);
                  setNotificationsOpen(false);
                }}
                className={`w-full text-left p-3 rounded-xl transition-colors ${
                  n.read
                    ? 'hover:bg-slate-900/5 dark:hover:bg-white/5 opacity-75'
                    : 'bg-blue-500/8 hover:bg-blue-500/14'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold truncate">{n.title}</span>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 shrink-0 tabular-nums">
                    {n.timestamp}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
                  {n.message}
                </p>
              </button>
            ))
          )}
        </div>
      </div>
    </>
  );
};

export const CalendarPopover: React.FC = () => {
  const { calendarOpen, setCalendarOpen, events, openApp } = useOS();
  if (!calendarOpen) return null;

  const today = new Date();
  const monthLabel = today.toLocaleDateString([], { month: 'long', year: 'numeric' });
  const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  const firstDay = new Date(today.getFullYear(), today.getMonth(), 1).getDay();

  return (
    <>
      <div className="fixed inset-0 z-[840]" onClick={() => setCalendarOpen(false)} />
      <div className="animate-menu-in fixed bottom-[68px] right-3 w-[320px] z-[850] rounded-2xl overflow-hidden border border-slate-900/12 dark:border-white/12 bg-white/90 dark:bg-[#0D1320]/90 backdrop-blur-3xl shadow-2xl text-slate-900 dark:text-slate-100 p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2 font-display text-sm font-semibold">
            <CalIcon className="w-4 h-4 text-blue-500" />
            <span>{monthLabel}</span>
          </div>
          <button
            type="button"
            onClick={() => {
              openApp('calendar');
              setCalendarOpen(false);
            }}
            className="text-[11px] font-medium text-blue-600 dark:text-blue-400 hover:underline"
          >
            Open Calendar
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center text-[10px] text-slate-500 dark:text-slate-400 mb-1">
          {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
            <div key={d}>{d}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-xs tabular-nums mb-4">
          {Array.from({ length: firstDay }).map((_, idx) => (
            <div key={`pad-${idx}`} />
          ))}
          {Array.from({ length: daysInMonth }).map((_, idx) => {
            const day = idx + 1;
            const isToday = day === today.getDate();
            return (
              <div
                key={day}
                className={`h-7 rounded-lg flex items-center justify-center ${
                  isToday
                    ? 'bg-blue-600 text-white font-semibold'
                    : 'text-slate-700 dark:text-slate-300'
                }`}
              >
                {day}
              </div>
            );
          })}
        </div>

        <div className="pt-3 border-t border-slate-900/8 dark:border-white/8 space-y-2">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            Upcoming schedule
          </div>
          {events.slice(0, 3).map((ev) => (
            <div key={ev.id} className="text-xs">
              <div className="font-medium truncate">{ev.title}</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                {ev.date} · {ev.time}
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
};
