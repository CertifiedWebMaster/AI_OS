import React, { useState } from 'react';
import {
  FolderOpen,
  Monitor,
  Orbit,
  RefreshCw,
  Settings,
  Sun,
  Moon,
} from 'lucide-react';
import { APP_REGISTRY } from '../data/osData';
import { AppId } from '../types/os';
import { useOS } from '../context/OSContext';
import { AppIcon3D } from './AppIcon3D';
import { WindowFrame } from './WindowFrame';
import { Taskbar } from './Taskbar';
import { StartMenu } from './StartMenu';
import { JarvisPanel } from './JarvisPanel';
import {
  CalendarPopover,
  NotificationPopover,
  SpotlightSearch,
} from './DesktopOverlays';

import { CommandCenterApp } from '../apps/CommandCenterApp';
import { AgentCenterApp } from '../apps/AgentCenterApp';
import { FileExplorerApp } from '../apps/FileExplorerApp';
import {
  CalendarApp,
  DocumentsApp,
  EmailCenterApp,
  NotesApp,
  ProjectManagerApp,
  TaskManagerApp,
} from '../apps/ProductivityApps';
import {
  AppStoreApp,
  PhotosApp,
  VideosApp,
  WebBrowserApp,
} from '../apps/MediaAndBrowserApps';
import {
  AnalyticsDashboardApp,
  BusinessManagerApp,
  CrmApp,
  FinancialCenterApp,
  MarketingStudioApp,
} from '../apps/BusinessSuiteApps';
import {
  AutomationCenterApp,
  DeveloperStudioApp,
  MemoryVaultApp,
  SecurityCenterApp,
  SystemSettingsApp,
} from '../apps/SystemAndStudioApps';

function renderAppBody(appId: AppId): React.ReactNode {
  switch (appId) {
    case 'command-center':
      return <CommandCenterApp />;
    case 'agent-center':
      return <AgentCenterApp />;
    case 'file-explorer':
      return <FileExplorerApp initialDrive="local" />;
    case 'cloud-drive':
      return <FileExplorerApp initialDrive="cloud" />;
    case 'documents':
      return <DocumentsApp />;
    case 'notes':
      return <NotesApp />;
    case 'email-center':
      return <EmailCenterApp />;
    case 'calendar':
      return <CalendarApp />;
    case 'project-manager':
      return <ProjectManagerApp />;
    case 'task-manager':
      return <TaskManagerApp />;
    case 'photos':
      return <PhotosApp />;
    case 'videos':
      return <VideosApp />;
    case 'web-browser':
      return <WebBrowserApp />;
    case 'app-store':
      return <AppStoreApp />;
    case 'business-manager':
      return <BusinessManagerApp />;
    case 'crm':
      return <CrmApp />;
    case 'marketing-studio':
      return <MarketingStudioApp />;
    case 'financial-center':
      return <FinancialCenterApp />;
    case 'analytics':
      return <AnalyticsDashboardApp />;
    case 'developer-studio':
      return <DeveloperStudioApp />;
    case 'automation-center':
      return <AutomationCenterApp />;
    case 'memory-vault':
      return <MemoryVaultApp />;
    case 'security-center':
      return <SecurityCenterApp />;
    case 'settings':
      return <SystemSettingsApp />;
    default:
      return <CommandCenterApp />;
  }
}

export const DesktopShell: React.FC = () => {
  const {
    theme,
    toggleTheme,
    wallpaper,
    windows,
    activeWorkspace,
    openApp,
    setJarvisOpen,
    setStartMenuOpen,
    setNotificationsOpen,
    setCalendarOpen,
  } = useOS();

  const [ctxMenu, setCtxMenu] = useState<{ x: number; y: number } | null>(null);
  const shortcuts = APP_REGISTRY.filter((a) => a.desktopShortcut);
  const visibleWindows = windows.filter((w) => w.workspace === activeWorkspace);

  const handleContextMenu = (e: React.MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('[data-window]')) return;
    e.preventDefault();
    const x = Math.min(e.clientX, window.innerWidth - 210);
    const y = Math.min(e.clientY, window.innerHeight - 230);
    setCtxMenu({ x, y });
  };

  return (
    <div
      onContextMenu={handleContextMenu}
      onClick={() => {
        if (ctxMenu) setCtxMenu(null);
      }}
      className="relative w-screen h-screen overflow-hidden bg-[#070B12] text-slate-900 dark:text-slate-100"
    >
      {/* Wallpaper Backdrop */}
      <img
        src={wallpaper.url}
        alt={wallpaper.name}
        referrerPolicy="no-referrer"
        className="fixed inset-0 w-full h-full object-cover pointer-events-none select-none"
      />
      {/* Measured scrim for crisp desktop shortcut legibility */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background:
            theme === 'dark'
              ? 'radial-gradient(circle at 20% 10%, rgba(15,23,42,0.18), rgba(7,11,18,0.48))'
              : 'linear-gradient(180deg, rgba(255,255,255,0.16) 0%, rgba(15,23,42,0.08) 100%)',
        }}
      />

      {/* Desktop Shortcuts Column */}
      <div
        className="relative z-10 h-[calc(100vh-58px)] p-4 flex flex-col flex-wrap content-start gap-2 w-fit"
        onClick={() => {
          setStartMenuOpen(false);
          setNotificationsOpen(false);
          setCalendarOpen(false);
        }}
      >
        {shortcuts.map((app) => (
          <button
            key={app.id}
            type="button"
            onClick={() => openApp(app.id)}
            onDoubleClick={() => openApp(app.id)}
            className="group w-[86px] py-2.5 px-1.5 rounded-xl flex flex-col items-center gap-1.5 hover:bg-white/14 active:bg-white/20 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
          >
            <AppIcon3D
              iconName={app.iconName}
              accentFrom={app.accentFrom}
              accentTo={app.accentTo}
              size="md"
              className="transition-transform duration-150 group-hover:scale-105"
            />
            <span
              className={`text-[11px] font-medium text-center leading-tight line-clamp-2 ${
                wallpaper.tone === 'dark' || theme === 'dark'
                  ? 'text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.85)]'
                  : 'text-slate-900 drop-shadow-[0_1px_2px_rgba(255,255,255,0.9)]'
              }`}
            >
              {app.shortName}
            </span>
          </button>
        ))}
      </div>

      {/* Application Windows */}
      {visibleWindows.map((win) => (
        <div key={win.id} data-window="true">
          <WindowFrame win={win}>{renderAppBody(win.appId)}</WindowFrame>
        </div>
      ))}

      {/* Right-Click Desktop Context Menu */}
      {ctxMenu && (
        <div
          style={{ top: ctxMenu.y, left: ctxMenu.x }}
          className="animate-menu-in fixed w-52 p-1.5 rounded-xl border border-slate-900/12 dark:border-white/14 bg-white/92 dark:bg-[#0D1320]/94 backdrop-blur-2xl shadow-2xl z-[960] text-xs"
        >
          <button
            type="button"
            onClick={() => openApp('command-center')}
            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-blue-600 hover:text-white transition-colors"
          >
            <Orbit className="w-3.5 h-3.5" />
            <span>Open Command Center</span>
          </button>
          <button
            type="button"
            onClick={() => setJarvisOpen(true)}
            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-blue-600 hover:text-white transition-colors"
          >
            <Monitor className="w-3.5 h-3.5" />
            <span>Ask NEXUS Assistant</span>
          </button>
          <button
            type="button"
            onClick={() => openApp('file-explorer')}
            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-blue-600 hover:text-white transition-colors"
          >
            <FolderOpen className="w-3.5 h-3.5" />
            <span>New Folder in Files</span>
          </button>
          <div className="my-1 border-t border-slate-900/8 dark:border-white/8" />
          <button
            type="button"
            onClick={toggleTheme}
            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-blue-600 hover:text-white transition-colors"
          >
            {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            <span>Switch to {theme === 'dark' ? 'Light' : 'Dark'} Mode</span>
          </button>
          <button
            type="button"
            onClick={() => openApp('settings')}
            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-blue-600 hover:text-white transition-colors"
          >
            <Settings className="w-3.5 h-3.5" />
            <span>Personalize Wallpaper</span>
          </button>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-blue-600 hover:text-white transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh Desktop</span>
          </button>
        </div>
      )}

      {/* Persistent Shell Overlays */}
      <StartMenu />
      <SpotlightSearch />
      <NotificationPopover />
      <CalendarPopover />
      <JarvisPanel />
      <Taskbar />
    </div>
  );
};
