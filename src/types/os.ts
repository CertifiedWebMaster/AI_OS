export type AppId =
  | 'command-center'
  | 'agent-center'
  | 'file-explorer'
  | 'cloud-drive'
  | 'documents'
  | 'photos'
  | 'videos'
  | 'web-browser'
  | 'app-store'
  | 'business-manager'
  | 'crm'
  | 'marketing-studio'
  | 'financial-center'
  | 'email-center'
  | 'calendar'
  | 'notes'
  | 'project-manager'
  | 'task-manager'
  | 'settings'
  | 'security-center'
  | 'developer-studio'
  | 'analytics'
  | 'automation-center'
  | 'memory-vault';

export type AgentId =
  | 'executive'
  | 'business'
  | 'marketing'
  | 'sales'
  | 'financial'
  | 'legal'
  | 'developer'
  | 'research'
  | 'document'
  | 'automation'
  | 'customer-service'
  | 'data-analyst';

export type ThemeMode = 'dark' | 'light';

export type SnapMode =
  | 'none'
  | 'left'
  | 'right'
  | 'top-left'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-right'
  | 'max';

export interface WallpaperOption {
  id: string;
  name: string;
  description: string;
  url: string;
  tone: 'dark' | 'light';
}

export interface AppDefinition {
  id: AppId;
  name: string;
  shortName: string;
  category: 'Core' | 'Intelligence' | 'Business' | 'Productivity' | 'Media' | 'System';
  description: string;
  defaultWidth: number;
  defaultHeight: number;
  accentFrom: string;
  accentTo: string;
  iconName: string;
  pinned?: boolean;
  desktopShortcut?: boolean;
  requiresInstall?: boolean;
}

export interface WindowState {
  id: string;
  appId: AppId;
  title: string;
  x: number;
  y: number;
  width: number;
  height: number;
  zIndex: number;
  minimized: boolean;
  maximized: boolean;
  workspace: 1 | 2 | 3;
  snapMode: SnapMode;
}

export type FileKind = 'folder' | 'document' | 'spreadsheet' | 'image' | 'video' | 'code';

export interface OsFileItem {
  id: string;
  name: string;
  kind: FileKind;
  drive: 'local' | 'cloud';
  parentId: string;
  content: string;
  mediaUrl?: string;
  category: string;
  summary?: string;
  keyPoints?: string[];
  extractedEntities?: string[];
  sizeBytes: number;
  updatedAt: string;
}

export interface AgentMessage {
  id: string;
  role: 'user' | 'agent' | 'system';
  text: string;
  timestamp: string;
  executiveSummary?: string;
  nextSteps?: string[];
  requiresApproval?: boolean;
}

export interface AgentTask {
  id: string;
  title: string;
  description: string;
  status: 'queued' | 'running' | 'completed' | 'needs_approval';
  result?: string;
  createdAt: string;
}

export interface AIAgent {
  id: AgentId;
  name: string;
  role: string;
  department: string;
  description: string;
  instructions: string;
  status: 'ready' | 'working' | 'awaiting_approval';
  accentFrom: string;
  accentTo: string;
  iconName: string;
  permissions: {
    readFiles: boolean;
    createDrafts: boolean;
    sendExternal: boolean;
    financialActions: boolean;
  };
  messages: AgentMessage[];
  tasks: AgentTask[];
}

export interface JarvisAction {
  type:
    | 'open_app'
    | 'close_all'
    | 'delegate_agent'
    | 'create_file'
    | 'create_note'
    | 'create_project'
    | 'create_campaign'
    | 'create_invoice'
    | 'request_approval'
    | 'remember'
    | 'toggle_theme';
  appId?: AppId;
  agentId?: AgentId;
  title?: string;
  description?: string;
  content?: string;
  amount?: number;
  riskLevel?: 'low' | 'medium' | 'high';
  value?: string;
}

export interface JarvisMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  actions?: JarvisAction[];
  followUps?: string[];
  attachments?: { name: string; size: number }[];
  error?: boolean;
}

export interface NoteItem {
  id: string;
  title: string;
  content: string;
  folder: string;
  updatedAt: string;
}

export interface ProjectItem {
  id: string;
  name: string;
  owner: string;
  status: 'planning' | 'active' | 'review' | 'completed';
  progress: number;
  dueDate: string;
  description: string;
}

export interface CrmContact {
  id: string;
  name: string;
  company: string;
  email: string;
  stage: 'Lead' | 'Qualified' | 'Proposal' | 'Closed Won';
  dealValue: number;
  lastTouch: string;
}

export interface CampaignItem {
  id: string;
  title: string;
  channel: string;
  status: 'draft' | 'active' | 'paused';
  budget: number;
  copy: string;
  updatedAt: string;
}

export interface InvoiceItem {
  id: string;
  number: string;
  client: string;
  amount: number;
  status: 'draft' | 'pending_approval' | 'sent' | 'paid';
  dueDate: string;
  description: string;
}

export interface EmailItem {
  id: string;
  from: string;
  to: string;
  subject: string;
  body: string;
  folder: 'inbox' | 'sent' | 'drafts';
  read: boolean;
  timestamp: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  category: 'Executive' | 'Product' | 'Client' | 'Agent Review';
  notes: string;
}

export interface AutomationWorkflow {
  id: string;
  name: string;
  trigger: string;
  action: string;
  agentId: AgentId;
  enabled: boolean;
  lastRun: string;
  runCount: number;
}

export interface MemoryItem {
  id: string;
  title: string;
  content: string;
  category: 'Preference' | 'Project' | 'Business' | 'Document' | 'Instruction';
  updatedAt: string;
}

export interface ApprovalRequest {
  id: string;
  actor: string;
  title: string;
  description: string;
  riskLevel: 'low' | 'medium' | 'high';
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  actionType?: string;
}

export interface AuditLogEntry {
  id: string;
  actor: string;
  action: string;
  severity: 'info' | 'warning' | 'approval' | 'blocked';
  timestamp: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  appId?: AppId;
}

export interface StoreListing {
  id: string;
  appId?: AppId;
  name: string;
  publisher: string;
  category: 'Apps' | 'Agents' | 'Integrations';
  description: string;
  installed: boolean;
  requiresCredentials?: boolean;
  credentialLabel?: string;
  accentFrom: string;
  accentTo: string;
  iconName: string;
}
