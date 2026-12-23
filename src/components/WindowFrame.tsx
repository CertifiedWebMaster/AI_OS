import React, { useRef, useState } from 'react';
import {
  Minus,
  Square,
  Copy,
  X,
  PanelLeft,
  PanelRight,
  LayoutGrid,
} from 'lucide-react';
import { APP_REGISTRY } from '../data/osData';
import { SnapMode, WindowState } from '../types/os';
import { useOS } from '../context/OSContext';
import { AppIcon3D } from './AppIcon3D';

interface WindowFrameProps {
  win: WindowState;
  children: React.ReactNode;
}

export const WindowFrame: React.FC<WindowFrameProps> = ({ win, children }) => {
  const {
    activeWindowId,
    focusWindow,
    closeWindow,
    toggleMinimize,
    toggleMaximize,
    moveWindow,
    resizeWindow,
    snapWindow,
  } = useOS();

  const [snapMenuOpen, setSnapMenuOpen] = useState(false);
  const dragRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(null);
  const resizeRef = useRef<{ startX: number; startY: number; origW: number; origH: number } | null>(null);

  const def = APP_REGISTRY.find((a) => a.id === win.appId);
  const isActive = activeWindowId === win.id;

  if (win.minimized) return null;

  const handleDragStart = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    focusWindow(win.id);
    if (win.maximized) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: win.x,
      origY: win.y,
    };
  };

  const handleDragMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    const maxY = window.innerHeight - 108;
    moveWindow(
      win.id,
      Math.max(-win.width + 140, dragRef.current.origX + dx),
      Math.max(4, Math.min(maxY, dragRef.current.origY + dy))
    );
  };

  const handleDragEnd = () => {
    dragRef.current = null;
  };

  const handleResizeStart = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    focusWindow(win.id);
    if (win.maximized) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    resizeRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origW: win.width,
      origH: win.height,
    };
  };

  const handleResizeMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!resizeRef.current) return;
    const dw = e.clientX - resizeRef.current.startX;
    const dh = e.clientY - resizeRef.current.startY;
    resizeWindow(win.id, resizeRef.current.origW + dw, resizeRef.current.origH + dh);
  };

  const handleResizeEnd = () => {
    resizeRef.current = null;
  };

  const snapOptions: { id: SnapMode; label: string; icon: React.ReactNode }[] = [
    { id: 'left', label: 'Left half', icon: <PanelLeft className="w-3.5 h-3.5" /> },
    { id: 'right', label: 'Right half', icon: <PanelRight className="w-3.5 h-3.5" /> },
    { id: 'top-left', label: 'Top left', icon: <LayoutGrid className="w-3.5 h-3.5" /> },
    { id: 'top-right', label: 'Top right', icon: <LayoutGrid className="w-3.5 h-3.5" /> },
    { id: 'max', label: 'Maximize', icon: <Square className="w-3.5 h-3.5" /> },
  ];

  const style: React.CSSProperties = win.maximized
    ? {
        position: 'fixed',
        top: 6,
        left: 6,
        right: 6,
        bottom: 66,
        zIndex: win.zIndex,
      }
    : {
        position: 'fixed',
        top: win.y,
        left: win.x,
        width: win.width,
        height: win.height,
        zIndex: win.zIndex,
      };

  return (
    <div
      style={style}
      onMouseDown={() => focusWindow(win.id)}
      className={`animate-window-in flex flex-col overflow-hidden rounded-[14px] border transition-shadow duration-150 ${
        isActive
          ? 'border-slate-900/15 dark:border-white/15 shadow-[0_28px_72px_-16px_rgba(2,6,23,0.58)]'
          : 'border-slate-900/10 dark:border-white/8 shadow-[0_18px_40px_-14px_rgba(2,6,23,0.38)]'
      } bg-white/88 dark:bg-[#0D1320]/86 backdrop-blur-2xl text-slate-900 dark:text-slate-100`}
    >
      {/* Titlebar */}
      <div
        onPointerDown={handleDragStart}
        onPointerMove={handleDragMove}
        onPointerUp={handleDragEnd}
        onDoubleClick={() => toggleMaximize(win.id)}
        className={`relative flex items-center justify-between h-11 px-3.5 shrink-0 border-b cursor-default ${
          isActive
            ? 'border-slate-900/8 dark:border-white/8 bg-white/55 dark:bg-white/[0.03]'
            : 'border-slate-900/5 dark:border-white/5 bg-slate-100/40 dark:bg-transparent'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          {def && (
            <AppIcon3D
              iconName={def.iconName}
              accentFrom={def.accentFrom}
              accentTo={def.accentTo}
              size="xs"
            />
          )}
          <span className="font-display text-[13px] font-semibold tracking-tight truncate">
            {win.title}
          </span>
          {def && (
            <span className="hidden sm:inline text-[11px] text-slate-500 dark:text-slate-400">
              · {def.category}
            </span>
          )}
        </div>

        {/* Window Controls */}
        <div className="flex items-center gap-1 shrink-0 relative">
          <div className="relative">
            <button
              type="button"
              title="Snap layout"
              onClick={() => setSnapMenuOpen((v) => !v)}
              className="w-8 h-7 rounded-md inline-flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-900/6 dark:text-slate-400 dark:hover:text-white dark:hover:bg-white/8 transition-colors"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
            {snapMenuOpen && (
              <div
                onMouseLeave={() => setSnapMenuOpen(false)}
                className="animate-menu-in absolute right-0 top-8 w-40 p-1.5 rounded-xl border border-slate-900/10 dark:border-white/12 bg-white/95 dark:bg-[#111827]/95 backdrop-blur-2xl shadow-xl z-50"
              >
                {snapOptions.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      snapWindow(win.id, opt.id);
                      setSnapMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-slate-700 dark:text-slate-200 hover:bg-blue-600 hover:text-white transition-colors"
                  >
                    {opt.icon}
                    <span>{opt.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            aria-label="Minimize"
            onClick={() => toggleMinimize(win.id)}
            className="w-8 h-7 rounded-md inline-flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-900/6 dark:text-slate-400 dark:hover:text-white dark:hover:bg-white/8 transition-colors"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            aria-label={win.maximized ? 'Restore' : 'Maximize'}
            onClick={() => toggleMaximize(win.id)}
            className="w-8 h-7 rounded-md inline-flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-900/6 dark:text-slate-400 dark:hover:text-white dark:hover:bg-white/8 transition-colors"
          >
            {win.maximized ? <Copy className="w-3 h-3" /> : <Square className="w-3 h-3" />}
          </button>

          <button
            type="button"
            aria-label="Close"
            onClick={() => closeWindow(win.id)}
            className="w-8 h-7 rounded-md inline-flex items-center justify-center text-slate-500 hover:text-white hover:bg-rose-600 dark:text-slate-400 dark:hover:text-white dark:hover:bg-rose-600 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* App Content */}
      <div className="flex-1 min-h-0 overflow-hidden select-text">{children}</div>

      {/* Corner Resize Handle */}
      {!win.maximized && (
        <div
          onPointerDown={handleResizeStart}
          onPointerMove={handleResizeMove}
          onPointerUp={handleResizeEnd}
          title="Drag to resize"
          className="absolute bottom-0 right-0 w-4 h-4 cursor-nwse-resize z-20"
        />
      )}
    </div>
  );
};
