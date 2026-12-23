import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  APP_REGISTRY,
  INITIAL_AGENTS,
  INITIAL_APPROVALS,
  INITIAL_AUDIT_LOGS,
  INITIAL_AUTOMATIONS,
  INITIAL_CAMPAIGNS,
  INITIAL_CONTACTS,
  INITIAL_EMAILS,
  INITIAL_EVENTS,
  INITIAL_FILES,
  INITIAL_INVOICES,
  INITIAL_MEMORIES,
  INITIAL_NOTES,
  INITIAL_NOTIFICATIONS,
  INITIAL_PROJECTS,
  INITIAL_STORE_LISTINGS,
  WALLPAPERS,
} from '../data/osData';
import {
  AIAgent,
  AgentId,
  AppId,
  ApprovalRequest,
  AuditLogEntry,
  AutomationWorkflow,
  CalendarEvent,
  CampaignItem,
  CrmContact,
  EmailItem,
  InvoiceItem,
  JarvisAction,
  JarvisMessage,
  MemoryItem,
  NoteItem,
  NotificationItem,
  OsFileItem,
  ProjectItem,
  SnapMode,
  StoreListing,
  ThemeMode,
  WallpaperOption,
  WindowState,
} from '../types/os';
import {
  appendAuditLogToCloud,
  auth,
  deleteFileFromCloud,
  deleteMemoryFromCloud,
  saveFileToCloud,
  saveMemoryToCloud,
  saveUserSettingsToCloud,
  signInWithGoogle,
  signOutUser,
  testFirestoreConnection,
} from '../firebase';

interface OSContextValue {
  // Appearance & Workspaces
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  wallpaper: WallpaperOption;
  setWallpaperId: (id: string) => void;
  activeWorkspace: 1 | 2 | 3;
  setActiveWorkspace: (ws: 1 | 2 | 3) => void;
  customInstructions: string;
  setCustomInstructions: (val: string) => void;

  // Auth & Cloud Sync
  user: User | null;
  authReady: boolean;
  cloudConnected: boolean;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;

  // Windows
  windows: WindowState[];
  activeWindowId: string | null;
  openApp: (appId: AppId, titleOverride?: string) => void;
  closeWindow: (id: string) => void;
  closeAllWindows: () => void;
  focusWindow: (id: string) => void;
  toggleMinimize: (id: string) => void;
  toggleMaximize: (id: string) => void;
  moveWindow: (id: string, x: number, y: number) => void;
  resizeWindow: (id: string, width: number, height: number) => void;
  snapWindow: (id: string, snap: SnapMode) => void;

  // Shell Overlays
  startMenuOpen: boolean;
  setStartMenuOpen: (v: boolean) => void;
  searchOpen: boolean;
  setSearchOpen: (v: boolean) => void;
  notificationsOpen: boolean;
  setNotificationsOpen: (v: boolean) => void;
  calendarOpen: boolean;
  setCalendarOpen: (v: boolean) => void;
  jarvisOpen: boolean;
  setJarvisOpen: (v: boolean) => void;
  selectedAgentId: AgentId;
  setSelectedAgentId: (id: AgentId) => void;
  selectedFileId: string | null;
  setSelectedFileId: (id: string | null) => void;

  // Jarvis Assistant
  jarvisMessages: JarvisMessage[];
  jarvisBusy: boolean;
  voiceEnabled: boolean;
  setVoiceEnabled: (v: boolean) => void;
  sendJarvisCommand: (prompt: string, attachments?: { name: string; content: string; size: number }[]) => Promise<void>;
  clearJarvisHistory: () => void;

  // AI Workforce
  agents: AIAgent[];
  runAgentTask: (agentId: AgentId, task: string) => Promise<void>;

  // Shared App Data
  files: OsFileItem[];
  addFile: (file: Omit<OsFileItem, 'id' | 'updatedAt'>) => OsFileItem;
  updateFile: (id: string, patch: Partial<OsFileItem>) => void;
  deleteFile: (id: string) => void;
  notes: NoteItem[];
  addNote: (note: Omit<NoteItem, 'id' | 'updatedAt'>) => void;
  updateNote: (id: string, patch: Partial<NoteItem>) => void;
  deleteNote: (id: string) => void;
  projects: ProjectItem[];
  addProject: (proj: Omit<ProjectItem, 'id'>) => void;
  updateProject: (id: string, patch: Partial<ProjectItem>) => void;
  contacts: CrmContact[];
  addContact: (c: Omit<CrmContact, 'id'>) => void;
  updateContact: (id: string, patch: Partial<CrmContact>) => void;
  campaigns: CampaignItem[];
  addCampaign: (c: Omit<CampaignItem, 'id' | 'updatedAt'>) => void;
  invoices: InvoiceItem[];
  addInvoice: (inv: Omit<InvoiceItem, 'id'>) => void;
  updateInvoice: (id: string, patch: Partial<InvoiceItem>) => void;
  emails: EmailItem[];
  addEmailDraft: (email: Omit<EmailItem, 'id' | 'timestamp'>) => void;
  markEmailRead: (id: string) => void;
  events: CalendarEvent[];
  addEvent: (evt: Omit<CalendarEvent, 'id'>) => void;
  automations: AutomationWorkflow[];
  toggleAutomation: (id: string) => void;
  runAutomation: (id: string) => void;
  storeListings: StoreListing[];
  toggleInstallListing: (id: string) => void;

  // Memory, Approvals, Audit Logs, Notifications
  memories: MemoryItem[];
  addMemory: (mem: Omit<MemoryItem, 'id' | 'updatedAt'>) => void;
  updateMemory: (id: string, patch: Partial<MemoryItem>) => void;
  deleteMemory: (id: string) => void;
  approvals: ApprovalRequest[];
  requestApproval: (req: Omit<ApprovalRequest, 'id' | 'status' | 'createdAt'>) => void;
  resolveApproval: (id: string, decision: 'approved' | 'rejected') => void;
  auditLogs: AuditLogEntry[];
  logAudit: (actor: string, action: string, severity?: AuditLogEntry['severity']) => void;
  notifications: NotificationItem[];
  pushNotification: (title: string, message: string, appId?: AppId) => void;
  markAllNotificationsRead: () => void;
}

const OSContext = createContext<OSContextValue | null>(null);

const STORAGE_KEY = 'nexus_ai_os_state_v1';

function loadSaved<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    return (parsed[key] as T) ?? fallback;
  } catch {
    return fallback;
  }
}

function uid(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

function nowLabel(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export const OSProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemeMode>(() => loadSaved<ThemeMode>('theme', 'dark'));
  const [wallpaperId, setWallpaperIdState] = useState<string>(() =>
    loadSaved<string>('wallpaperId', 'horizon-dark')
  );
  const [activeWorkspace, setActiveWorkspace] = useState<1 | 2 | 3>(1);
  const [customInstructions, setCustomInstructions] = useState<string>(() =>
    loadSaved<string>(
      'customInstructions',
      'Be concise, grounded, and executive. Always ask for approval before external emails, deletions, legal signatures, or payments.'
    )
  );

  // Firebase Auth
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [cloudConnected, setCloudConnected] = useState(false);

  // Shell overlays
  const [startMenuOpen, setStartMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [jarvisOpen, setJarvisOpen] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [selectedAgentId, setSelectedAgentId] = useState<AgentId>('executive');
  const [selectedFileId, setSelectedFileId] = useState<string | null>(null);

  // Data collections
  const [files, setFiles] = useState<OsFileItem[]>(() => loadSaved('files', INITIAL_FILES));
  const [agents, setAgents] = useState<AIAgent[]>(() => loadSaved('agents', INITIAL_AGENTS));
  const [notes, setNotes] = useState<NoteItem[]>(() => loadSaved('notes', INITIAL_NOTES));
  const [projects, setProjects] = useState<ProjectItem[]>(() => loadSaved('projects', INITIAL_PROJECTS));
  const [contacts, setContacts] = useState<CrmContact[]>(() => loadSaved('contacts', INITIAL_CONTACTS));
  const [campaigns, setCampaigns] = useState<CampaignItem[]>(() => loadSaved('campaigns', INITIAL_CAMPAIGNS));
  const [invoices, setInvoices] = useState<InvoiceItem[]>(() => loadSaved('invoices', INITIAL_INVOICES));
  const [emails, setEmails] = useState<EmailItem[]>(() => loadSaved('emails', INITIAL_EMAILS));
  const [events, setEvents] = useState<CalendarEvent[]>(() => loadSaved('events', INITIAL_EVENTS));
  const [automations, setAutomations] = useState<AutomationWorkflow[]>(() =>
    loadSaved('automations', INITIAL_AUTOMATIONS)
  );
  const [storeListings, setStoreListings] = useState<StoreListing[]>(() =>
    loadSaved('storeListings', INITIAL_STORE_LISTINGS)
  );
  const [memories, setMemories] = useState<MemoryItem[]>(() => loadSaved('memories', INITIAL_MEMORIES));
  const [approvals, setApprovals] = useState<ApprovalRequest[]>(() => loadSaved('approvals', INITIAL_APPROVALS));
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(() => loadSaved('auditLogs', INITIAL_AUDIT_LOGS));
  const [notifications, setNotifications] = useState<NotificationItem[]>(() =>
    loadSaved('notifications', INITIAL_NOTIFICATIONS)
  );

  // Jarvis conversation
  const [jarvisMessages, setJarvisMessages] = useState<JarvisMessage[]>(() =>
    loadSaved<JarvisMessage[]>('jarvisMessages', [
      {
        id: 'jarvis-init',
        role: 'assistant',
        text: 'NEXUS is online. Ask me to open apps, organize files, draft documents, delegate work to your 12 AI agents, or review pending approvals.',
        timestamp: nowLabel(),
        followUps: [
          'Open AI Agent Center',
          'Create a marketing campaign',
          'Find all unfinished projects',
          'Create a draft invoice',
        ],
      },
    ])
  );
  const [jarvisBusy, setJarvisBusy] = useState(false);

  // Windows — start cleanly with AI Command Center open and positioned nicely
  const zCounterRef = useRef(20);
  const [windows, setWindows] = useState<WindowState[]>(() => {
    const def = APP_REGISTRY.find((a) => a.id === 'command-center')!;
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1440;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 900;
    const w = Math.min(def.defaultWidth, Math.max(640, vw - 180));
    const h = Math.min(def.defaultHeight, Math.max(460, vh - 140));
    return [
      {
        id: 'win-command-center',
        appId: 'command-center',
        title: def.name,
        x: Math.max(120, Math.round((vw - w) / 2) + 32),
        y: Math.max(28, Math.round((vh - h - 68) / 2)),
        width: w,
        height: h,
        zIndex: 10,
        minimized: false,
        maximized: false,
        workspace: 1,
        snapMode: 'none',
      },
    ];
  });
  const [activeWindowId, setActiveWindowId] = useState<string | null>('win-command-center');

  // Sync Tailwind dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  // Persist workspace to localStorage
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            theme,
            wallpaperId,
            customInstructions,
            files,
            agents,
            notes,
            projects,
            contacts,
            campaigns,
            invoices,
            emails,
            events,
            automations,
            storeListings,
            memories,
            approvals,
            auditLogs,
            notifications,
            jarvisMessages: jarvisMessages.slice(-40),
          })
        );
      } catch {
        // Ignore quota warnings on localStorage
      }
    }, 350);
    return () => window.clearTimeout(timer);
  }, [
    theme,
    wallpaperId,
    customInstructions,
    files,
    agents,
    notes,
    projects,
    contacts,
    campaigns,
    invoices,
    emails,
    events,
    automations,
    storeListings,
    memories,
    approvals,
    auditLogs,
    notifications,
    jarvisMessages,
  ]);

  // Firebase bootstrap & connection test
  useEffect(() => {
    testFirestoreConnection().then(setCloudConnected).catch(() => setCloudConnected(false));
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const wallpaper = useMemo(
    () => WALLPAPERS.find((w) => w.id === wallpaperId) ?? WALLPAPERS[0],
    [wallpaperId]
  );

  const setTheme = useCallback(
    (next: ThemeMode) => {
      setThemeState(next);
      if (user && user.emailVerified) {
        saveUserSettingsToCloud(user.uid, { theme: next, wallpaperId, customInstructions }).catch(() => {});
      }
    },
    [user, wallpaperId, customInstructions]
  );

  const toggleTheme = useCallback(() => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  }, [theme, setTheme]);

  const setWallpaperId = useCallback(
    (id: string) => {
      setWallpaperIdState(id);
      if (user && user.emailVerified) {
        saveUserSettingsToCloud(user.uid, { theme, wallpaperId: id, customInstructions }).catch(() => {});
      }
    },
    [user, theme, customInstructions]
  );

  const logAudit = useCallback(
    (actor: string, action: string, severity: AuditLogEntry['severity'] = 'info') => {
      const entry: AuditLogEntry = {
        id: uid('log'),
        actor,
        action,
        severity,
        timestamp: nowLabel(),
      };
      setAuditLogs((prev) => [entry, ...prev].slice(0, 100));
      if (user && user.emailVerified) {
        appendAuditLogToCloud(user.uid, {
          id: entry.id,
          actor: entry.actor,
          action: entry.action,
          severity: entry.severity,
        }).catch(() => {});
      }
    },
    [user]
  );

  const pushNotification = useCallback((title: string, message: string, appId?: AppId) => {
    const item: NotificationItem = {
      id: uid('notif'),
      title,
      message,
      timestamp: 'Just now',
      read: false,
      appId,
    };
    setNotifications((prev) => [item, ...prev].slice(0, 30));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const loginWithGoogle = useCallback(async () => {
    const cred = await signInWithGoogle();
    logAudit(cred.user.displayName || cred.user.email || 'User', 'Signed in via Google Authentication', 'info');
    pushNotification('Cloud account connected', `Signed in as ${cred.user.email ?? 'Google User'}`, 'security-center');
  }, [logAudit, pushNotification]);

  const logout = useCallback(async () => {
    await signOutUser();
    logAudit('System', 'Signed out of cloud session', 'info');
  }, [logAudit]);

  // Window Management
  const focusWindow = useCallback((id: string) => {
    zCounterRef.current += 1;
    const nextZ = zCounterRef.current;
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, zIndex: nextZ, minimized: false } : w))
    );
    setActiveWindowId(id);
  }, []);

  const openApp = useCallback(
    (appId: AppId, titleOverride?: string) => {
      const def = APP_REGISTRY.find((a) => a.id === appId);
      if (!def) return;
      setStartMenuOpen(false);
      setSearchOpen(false);

      setWindows((prev) => {
        const existing = prev.find((w) => w.appId === appId && w.workspace === activeWorkspace);
        zCounterRef.current += 1;
        const nextZ = zCounterRef.current;
        if (existing) {
          setActiveWindowId(existing.id);
          return prev.map((w) =>
            w.id === existing.id ? { ...w, minimized: false, zIndex: nextZ } : w
          );
        }

        const vw = typeof window !== 'undefined' ? window.innerWidth : 1440;
        const vh = typeof window !== 'undefined' ? window.innerHeight : 900;
        const offset = (prev.length % 6) * 28;
        const width = Math.min(def.defaultWidth, Math.max(520, vw - 100));
        const height = Math.min(def.defaultHeight, Math.max(400, vh - 120));
        const newWin: WindowState = {
          id: `win-${appId}-${Date.now()}`,
          appId,
          title: titleOverride || def.name,
          x: Math.max(36, Math.min(vw - width - 36, Math.round((vw - width) / 2) + offset)),
          y: Math.max(24, Math.min(vh - height - 88, Math.round((vh - height - 70) / 2) + offset * 0.6)),
          width,
          height,
          zIndex: nextZ,
          minimized: false,
          maximized: false,
          workspace: activeWorkspace,
          snapMode: 'none',
        };
        setActiveWindowId(newWin.id);
        return [...prev, newWin];
      });
    },
    [activeWorkspace]
  );

  const closeWindow = useCallback((id: string) => {
    setWindows((prev) => {
      const remaining = prev.filter((w) => w.id !== id);
      if (remaining.length === 0) {
        setActiveWindowId(null);
      } else {
        const top = [...remaining].sort((a, b) => b.zIndex - a.zIndex)[0];
        setActiveWindowId(top.id);
      }
      return remaining;
    });
  }, []);

  const closeAllWindows = useCallback(() => {
    setWindows([]);
    setActiveWindowId(null);
    logAudit('NEXUS', 'Closed all open desktop windows', 'info');
  }, [logAudit]);

  const toggleMinimize = useCallback((id: string) => {
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, minimized: !w.minimized } : w))
    );
  }, []);

  const toggleMaximize = useCallback((id: string) => {
    zCounterRef.current += 1;
    const nextZ = zCounterRef.current;
    setWindows((prev) =>
      prev.map((w) =>
        w.id === id
          ? {
              ...w,
              maximized: !w.maximized,
              snapMode: !w.maximized ? 'max' : 'none',
              zIndex: nextZ,
            }
          : w
      )
    );
    setActiveWindowId(id);
  }, []);

  const moveWindow = useCallback((id: string, x: number, y: number) => {
    setWindows((prev) =>
      prev.map((w) =>
        w.id === id ? { ...w, x, y, maximized: false, snapMode: 'none' } : w
      )
    );
  }, []);

  const resizeWindow = useCallback((id: string, width: number, height: number) => {
    setWindows((prev) =>
      prev.map((w) =>
        w.id === id
          ? {
              ...w,
              width: Math.max(420, width),
              height: Math.max(300, height),
              maximized: false,
              snapMode: 'none',
            }
          : w
      )
    );
  }, []);

  const snapWindow = useCallback((id: string, snap: SnapMode) => {
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1440;
    const vh = (typeof window !== 'undefined' ? window.innerHeight : 900) - 68;
    const pad = 8;
    zCounterRef.current += 1;
    const nextZ = zCounterRef.current;

    setWindows((prev) =>
      prev.map((w) => {
        if (w.id !== id) return w;
        if (snap === 'max') {
          return { ...w, maximized: true, snapMode: 'max', zIndex: nextZ, minimized: false };
        }
        if (snap === 'left') {
          return { ...w, maximized: false, snapMode: 'left', x: pad, y: pad, width: vw / 2 - pad * 1.5, height: vh - pad * 2, zIndex: nextZ };
        }
        if (snap === 'right') {
          return { ...w, maximized: false, snapMode: 'right', x: vw / 2 + pad * 0.5, y: pad, width: vw / 2 - pad * 1.5, height: vh - pad * 2, zIndex: nextZ };
        }
        if (snap === 'top-left') {
          return { ...w, maximized: false, snapMode: snap, x: pad, y: pad, width: vw / 2 - pad * 1.5, height: vh / 2 - pad * 1.5, zIndex: nextZ };
        }
        if (snap === 'top-right') {
          return { ...w, maximized: false, snapMode: snap, x: vw / 2 + pad * 0.5, y: pad, width: vw / 2 - pad * 1.5, height: vh / 2 - pad * 1.5, zIndex: nextZ };
        }
        if (snap === 'bottom-left') {
          return { ...w, maximized: false, snapMode: snap, x: pad, y: vh / 2 + pad * 0.5, width: vw / 2 - pad * 1.5, height: vh / 2 - pad * 1.5, zIndex: nextZ };
        }
        if (snap === 'bottom-right') {
          return { ...w, maximized: false, snapMode: snap, x: vw / 2 + pad * 0.5, y: vh / 2 + pad * 0.5, width: vw / 2 - pad * 1.5, height: vh / 2 - pad * 1.5, zIndex: nextZ };
        }
        return { ...w, snapMode: 'none', maximized: false, zIndex: nextZ };
      })
    );
    setActiveWindowId(id);
  }, []);

  // Data CRUD helpers
  const addFile = useCallback(
    (input: Omit<OsFileItem, 'id' | 'updatedAt'>): OsFileItem => {
      const created: OsFileItem = {
        ...input,
        id: uid('file'),
        updatedAt: todayIso(),
      };
      setFiles((prev) => [created, ...prev]);
      if (user && user.emailVerified && created.drive === 'cloud') {
        saveFileToCloud(user.uid, created).catch(() => {});
      }
      return created;
    },
    [user]
  );

  const updateFile = useCallback(
    (id: string, patch: Partial<OsFileItem>) => {
      setFiles((prev) =>
        prev.map((f) => {
          if (f.id !== id) return f;
          const updated = { ...f, ...patch, updatedAt: todayIso() };
          if (user && user.emailVerified && updated.drive === 'cloud') {
            saveFileToCloud(user.uid, updated).catch(() => {});
          }
          return updated;
        })
      );
    },
    [user]
  );

  const deleteFile = useCallback(
    (id: string) => {
      setFiles((prev) => prev.filter((f) => f.id !== id));
      if (user && user.emailVerified) {
        deleteFileFromCloud(user.uid, id).catch(() => {});
      }
      logAudit('User', `Removed file ${id} from workspace`, 'warning');
    },
    [user, logAudit]
  );

  const addNote = useCallback((note: Omit<NoteItem, 'id' | 'updatedAt'>) => {
    setNotes((prev) => [{ ...note, id: uid('note'), updatedAt: todayIso() }, ...prev]);
  }, []);

  const updateNote = useCallback((id: string, patch: Partial<NoteItem>) => {
    setNotes((prev) => prev.map((n) => (n.id === id ? { ...n, ...patch, updatedAt: todayIso() } : n)));
  }, []);

  const deleteNote = useCallback((id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const addProject = useCallback((proj: Omit<ProjectItem, 'id'>) => {
    setProjects((prev) => [{ ...proj, id: uid('proj') }, ...prev]);
  }, []);

  const updateProject = useCallback((id: string, patch: Partial<ProjectItem>) => {
    setProjects((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  }, []);

  const addContact = useCallback((c: Omit<CrmContact, 'id'>) => {
    setContacts((prev) => [{ ...c, id: uid('crm') }, ...prev]);
  }, []);

  const updateContact = useCallback((id: string, patch: Partial<CrmContact>) => {
    setContacts((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  }, []);

  const addCampaign = useCallback((c: Omit<CampaignItem, 'id' | 'updatedAt'>) => {
    setCampaigns((prev) => [{ ...c, id: uid('camp'), updatedAt: todayIso() }, ...prev]);
  }, []);

  const addInvoice = useCallback((inv: Omit<InvoiceItem, 'id'>) => {
    setInvoices((prev) => [{ ...inv, id: uid('inv') }, ...prev]);
  }, []);

  const updateInvoice = useCallback((id: string, patch: Partial<InvoiceItem>) => {
    setInvoices((prev) => prev.map((i) => (i.id === id ? { ...i, ...patch } : i)));
  }, []);

  const addEmailDraft = useCallback((email: Omit<EmailItem, 'id' | 'timestamp'>) => {
    setEmails((prev) => [{ ...email, id: uid('mail'), timestamp: nowLabel() }, ...prev]);
  }, []);

  const markEmailRead = useCallback((id: string) => {
    setEmails((prev) => prev.map((m) => (m.id === id ? { ...m, read: true } : m)));
  }, []);

  const addEvent = useCallback((evt: Omit<CalendarEvent, 'id'>) => {
    setEvents((prev) => [{ ...evt, id: uid('evt') }, ...prev]);
  }, []);

  const toggleAutomation = useCallback(
    (id: string) => {
      setAutomations((prev) =>
        prev.map((a) => (a.id === id ? { ...a, enabled: !a.enabled } : a))
      );
      logAudit('User', `Toggled automation workflow ${id}`, 'info');
    },
    [logAudit]
  );

  const runAutomation = useCallback(
    (id: string) => {
      const wf = automations.find((a) => a.id === id);
      if (!wf) return;
      setAutomations((prev) =>
        prev.map((a) =>
          a.id === id
            ? { ...a, lastRun: `${todayIso()} ${nowLabel()}`, runCount: a.runCount + 1 }
            : a
        )
      );
      logAudit('Automation AI', `Executed workflow "${wf.name}"`, 'info');
      pushNotification('Automation completed', wf.name, 'automation-center');
    },
    [automations, logAudit, pushNotification]
  );

  const toggleInstallListing = useCallback(
    (id: string) => {
      setStoreListings((prev) =>
        prev.map((item) => {
          if (item.id !== id) return item;
          const next = !item.installed;
          logAudit('App Store', `${next ? 'Installed' : 'Removed'} ${item.name}`, 'info');
          return { ...item, installed: next };
        })
      );
    },
    [logAudit]
  );

  const addMemory = useCallback(
    (mem: Omit<MemoryItem, 'id' | 'updatedAt'>) => {
      const created: MemoryItem = { ...mem, id: uid('mem'), updatedAt: todayIso() };
      setMemories((prev) => [created, ...prev]);
      if (user && user.emailVerified) {
        saveMemoryToCloud(user.uid, created).catch(() => {});
      }
      logAudit('Memory Vault', `Saved memory "${mem.title}"`, 'info');
    },
    [user, logAudit]
  );

  const updateMemory = useCallback(
    (id: string, patch: Partial<MemoryItem>) => {
      setMemories((prev) =>
        prev.map((m) => {
          if (m.id !== id) return m;
          const next = { ...m, ...patch, updatedAt: todayIso() };
          if (user && user.emailVerified) {
            saveMemoryToCloud(user.uid, next).catch(() => {});
          }
          return next;
        })
      );
    },
    [user]
  );

  const deleteMemory = useCallback(
    (id: string) => {
      setMemories((prev) => prev.filter((m) => m.id !== id));
      if (user && user.emailVerified) {
        deleteMemoryFromCloud(user.uid, id).catch(() => {});
      }
      logAudit('Memory Vault', `Deleted memory ${id}`, 'warning');
    },
    [user, logAudit]
  );

  const requestApproval = useCallback(
    (req: Omit<ApprovalRequest, 'id' | 'status' | 'createdAt'>) => {
      const created: ApprovalRequest = {
        ...req,
        id: uid('appr'),
        status: 'pending',
        createdAt: `${todayIso()} ${nowLabel()}`,
      };
      setApprovals((prev) => [created, ...prev]);
      logAudit(req.actor, `Requested authorization: ${req.title}`, 'approval');
      pushNotification('Approval required', req.title, 'security-center');
    },
    [logAudit, pushNotification]
  );

  const resolveApproval = useCallback(
    (id: string, decision: 'approved' | 'rejected') => {
      const target = approvals.find((a) => a.id === id);
      setApprovals((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status: decision } : a))
      );
      if (target) {
        logAudit(
          user?.email || 'Owner',
          `${decision === 'approved' ? 'Approved' : 'Rejected'} "${target.title}"`,
          decision === 'approved' ? 'info' : 'blocked'
        );
      }
    },
    [approvals, user, logAudit]
  );

  // Specialized Agent Execution via server-side Gemini API
  const runAgentTask = useCallback(
    async (agentId: AgentId, taskText: string) => {
      const agent = agents.find((a) => a.id === agentId);
      if (!agent || !taskText.trim()) return;

      const userMsgId = uid('msg');
      const taskId = uid('task');

      setAgents((prev) =>
        prev.map((a) =>
          a.id === agentId
            ? {
                ...a,
                status: 'working',
                messages: [
                  ...a.messages,
                  { id: userMsgId, role: 'user', text: taskText, timestamp: nowLabel() },
                ],
                tasks: [
                  {
                    id: taskId,
                    title: taskText.slice(0, 56),
                    description: taskText,
                    status: 'running',
                    createdAt: nowLabel(),
                  },
                  ...a.tasks,
                ],
              }
            : a
        )
      );

      try {
        const res = await fetch('/api/ai/agent', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            agentName: agent.name,
            role: agent.role,
            instructions: `${agent.instructions}\nUser Instructions: ${customInstructions}`,
            task: taskText,
            history: agent.messages.slice(-6).map((m) => ({ role: m.role, text: m.text })),
            context: `Active projects: ${projects.map((p) => p.name).join(', ')}. Files: ${files.map((f) => f.name).join(', ')}.`,
          }),
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Agent execution failed.');
        }

        const nextStatus = data.requiresApproval ? 'awaiting_approval' : 'ready';
        if (data.requiresApproval) {
          requestApproval({
            actor: agent.name,
            title: data.approvalTitle || `Approve output from ${agent.name}`,
            description: data.executiveSummary || taskText.slice(0, 140),
            riskLevel: 'medium',
          });
        }

        setAgents((prev) =>
          prev.map((a) => {
            if (a.id === agentId) {
              return {
                ...a,
                status: nextStatus,
                messages: [
                  ...a.messages,
                  {
                    id: uid('msg'),
                    role: 'agent',
                    text: data.output,
                    timestamp: nowLabel(),
                    executiveSummary: data.executiveSummary,
                    nextSteps: data.nextSteps,
                    requiresApproval: Boolean(data.requiresApproval),
                  },
                ],
                tasks: a.tasks.map((t) =>
                  t.id === taskId
                    ? {
                        ...t,
                        status: data.requiresApproval ? 'needs_approval' : 'completed',
                        result: data.executiveSummary,
                      }
                    : t
                ),
              };
            }
            // Coordinate brief upward to Executive AI
            if (a.id === 'executive' && agentId !== 'executive') {
              return {
                ...a,
                messages: [
                  ...a.messages,
                  {
                    id: uid('exec_sync'),
                    role: 'system',
                    text: `${agent.name} reported completion: ${data.executiveSummary}`,
                    timestamp: nowLabel(),
                  },
                ],
              };
            }
            return a;
          })
        );

        logAudit(agent.name, `Completed task: ${data.executiveSummary || taskText.slice(0, 60)}`, 'info');
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        setAgents((prev) =>
          prev.map((a) =>
            a.id === agentId
              ? {
                  ...a,
                  status: 'ready',
                  messages: [
                    ...a.messages,
                    { id: uid('err'), role: 'system', text: `Error: ${message}`, timestamp: nowLabel() },
                  ],
                  tasks: a.tasks.map((t) =>
                    t.id === taskId ? { ...t, status: 'queued', result: message } : t
                  ),
                }
              : a
          )
        );
      }
    },
    [agents, customInstructions, projects, files, requestApproval, logAudit]
  );

  // Execute structured Jarvis actions
  const executeJarvisActions = useCallback(
    (actions: JarvisAction[]) => {
      for (const act of actions) {
        switch (act.type) {
          case 'open_app':
            if (act.appId) openApp(act.appId);
            break;
          case 'close_all':
            closeAllWindows();
            break;
          case 'toggle_theme':
            if (act.value === 'dark' || act.value === 'light') {
              setTheme(act.value);
            } else {
              toggleTheme();
            }
            break;
          case 'delegate_agent':
            if (act.agentId && (act.description || act.title)) {
              setSelectedAgentId(act.agentId);
              openApp('agent-center');
              void runAgentTask(act.agentId, act.description || act.title || '');
            }
            break;
          case 'create_file':
            if (act.title) {
              const created = addFile({
                name: act.title.includes('.') ? act.title : `${act.title.replace(/\s+/g, '_')}.md`,
                kind: 'document',
                drive: 'local',
                parentId: 'root',
                content: act.content || act.description || '',
                category: 'General',
                sizeBytes: (act.content || '').length,
              });
              setSelectedFileId(created.id);
              pushNotification('File created', created.name, 'file-explorer');
            }
            break;
          case 'create_note':
            if (act.title) {
              addNote({
                title: act.title,
                content: act.content || act.description || '',
                folder: 'Inbox',
              });
              pushNotification('Note saved', act.title, 'notes');
            }
            break;
          case 'create_project':
            if (act.title) {
              addProject({
                name: act.title,
                owner: 'Executive AI',
                status: 'planning',
                progress: 10,
                dueDate: todayIso(),
                description: act.description || act.content || 'Created via NEXUS command.',
              });
              pushNotification('Project created', act.title, 'project-manager');
            }
            break;
          case 'create_campaign':
            if (act.title) {
              addCampaign({
                title: act.title,
                channel: 'Multi-Channel',
                status: 'draft',
                budget: act.amount ?? 15000,
                copy: act.content || act.description || 'Campaign brief generated via NEXUS.',
              });
              pushNotification('Campaign drafted', act.title, 'marketing-studio');
            }
            break;
          case 'create_invoice':
            if (act.title) {
              addInvoice({
                number: `INV-2026-${Math.floor(1050 + Math.random() * 900)}`,
                client: act.title,
                amount: act.amount ?? 5000,
                status: 'draft',
                dueDate: todayIso(),
                description: act.description || act.content || 'Drafted via NEXUS command.',
              });
              pushNotification('Draft invoice created', act.title, 'financial-center');
            }
            break;
          case 'request_approval':
            requestApproval({
              actor: 'NEXUS',
              title: act.title || 'Pending sensitive operation',
              description: act.description || 'Authorization required before execution.',
              riskLevel: act.riskLevel || 'medium',
            });
            break;
          case 'remember':
            if (act.title) {
              addMemory({
                title: act.title,
                content: act.content || act.description || '',
                category: 'Instruction',
              });
            }
            break;
        }
      }
    },
    [
      openApp,
      closeAllWindows,
      setTheme,
      toggleTheme,
      runAgentTask,
      addFile,
      addNote,
      addProject,
      addCampaign,
      addInvoice,
      requestApproval,
      addMemory,
      pushNotification,
    ]
  );

  // Voice synthesis helper
  const speakText = useCallback(
    (text: string) => {
      if (!voiceEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text.slice(0, 320));
        utter.rate = 1.04;
        utter.pitch = 1.0;
        window.speechSynthesis.speak(utter);
      } catch {
        // Ignore speech synthesis errors on restricted browsers
      }
    },
    [voiceEnabled]
  );

  const sendJarvisCommand = useCallback(
    async (prompt: string, attachments: { name: string; content: string; size: number }[] = []) => {
      if (!prompt.trim() || jarvisBusy) return;
      setJarvisBusy(true);

      const userMsg: JarvisMessage = {
        id: uid('jm'),
        role: 'user',
        text: prompt.trim(),
        timestamp: nowLabel(),
        attachments: attachments.map((a) => ({ name: a.name, size: a.size })),
      };
      setJarvisMessages((prev) => [...prev, userMsg]);

      try {
        const res = await fetch('/api/ai/command', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: prompt.trim(),
            history: jarvisMessages.slice(-6).map((m) => ({ role: m.role, text: m.text })),
            activeApps: windows.map((w) => w.appId),
            files: files.map((f) => ({ name: f.name, kind: f.kind, category: f.category })),
            memories: memories.map((m) => ({ title: m.title, content: m.content })),
            projects: projects.map((p) => ({ name: p.name, status: p.status, progress: p.progress })),
            attachments: attachments.map((a) => ({ name: a.name, content: a.content })),
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Command failed.');
        }

        const actions: JarvisAction[] = Array.isArray(data.actions) ? data.actions : [];
        if (actions.length > 0) {
          executeJarvisActions(actions);
        }

        const assistantMsg: JarvisMessage = {
          id: uid('jm'),
          role: 'assistant',
          text: data.reply,
          timestamp: nowLabel(),
          actions,
          followUps: data.followUps ?? [],
        };
        setJarvisMessages((prev) => [...prev, assistantMsg]);
        logAudit('NEXUS', `Executed command: "${prompt.trim().slice(0, 72)}"`, 'info');
        speakText(data.reply);
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        setJarvisMessages((prev) => [
          ...prev,
          {
            id: uid('jm_err'),
            role: 'assistant',
            text: message,
            timestamp: nowLabel(),
            error: true,
          },
        ]);
      } finally {
        setJarvisBusy(false);
      }
    },
    [jarvisBusy, jarvisMessages, windows, files, memories, projects, executeJarvisActions, logAudit, speakText]
  );

  const clearJarvisHistory = useCallback(() => {
    setJarvisMessages([
      {
        id: uid('jm_reset'),
        role: 'assistant',
        text: 'Conversation cleared. Ready for your next command.',
        timestamp: nowLabel(),
        followUps: ['Open AI Agent Center', 'Summarize Q1 Operating Plan', 'Review pending approvals'],
      },
    ]);
  }, []);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
        setStartMenuOpen(false);
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'j') {
        e.preventDefault();
        setJarvisOpen((prev) => !prev);
      } else if ((e.metaKey || e.ctrlKey) && ['1', '2', '3'].includes(e.key)) {
        e.preventDefault();
        setActiveWorkspace(Number(e.key) as 1 | 2 | 3);
      } else if (e.key === 'Escape') {
        setStartMenuOpen(false);
        setSearchOpen(false);
        setNotificationsOpen(false);
        setCalendarOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const value: OSContextValue = {
    theme,
    setTheme,
    toggleTheme,
    wallpaper,
    setWallpaperId,
    activeWorkspace,
    setActiveWorkspace,
    customInstructions,
    setCustomInstructions,
    user,
    authReady,
    cloudConnected,
    loginWithGoogle,
    logout,
    windows,
    activeWindowId,
    openApp,
    closeWindow,
    closeAllWindows,
    focusWindow,
    toggleMinimize,
    toggleMaximize,
    moveWindow,
    resizeWindow,
    snapWindow,
    startMenuOpen,
    setStartMenuOpen,
    searchOpen,
    setSearchOpen,
    notificationsOpen,
    setNotificationsOpen,
    calendarOpen,
    setCalendarOpen,
    jarvisOpen,
    setJarvisOpen,
    selectedAgentId,
    setSelectedAgentId,
    selectedFileId,
    setSelectedFileId,
    jarvisMessages,
    jarvisBusy,
    voiceEnabled,
    setVoiceEnabled,
    sendJarvisCommand,
    clearJarvisHistory,
    agents,
    runAgentTask,
    files,
    addFile,
    updateFile,
    deleteFile,
    notes,
    addNote,
    updateNote,
    deleteNote,
    projects,
    addProject,
    updateProject,
    contacts,
    addContact,
    updateContact,
    campaigns,
    addCampaign,
    invoices,
    addInvoice,
    updateInvoice,
    emails,
    addEmailDraft,
    markEmailRead,
    events,
    addEvent,
    automations,
    toggleAutomation,
    runAutomation,
    storeListings,
    toggleInstallListing,
    memories,
    addMemory,
    updateMemory,
    deleteMemory,
    approvals,
    requestApproval,
    resolveApproval,
    auditLogs,
    logAudit,
    notifications,
    pushNotification,
    markAllNotificationsRead,
  };

  return <OSContext.Provider value={value}>{children}</OSContext.Provider>;
};

export function useOS() {
  const ctx = useContext(OSContext);
  if (!ctx) throw new Error('useOS must be used inside OSProvider');
  return ctx;
}
