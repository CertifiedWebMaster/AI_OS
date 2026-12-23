import React, { useState } from 'react';
import {
  Check,
  Loader2,
  LogIn,
  LogOut,
  Play,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useOS } from '../context/OSContext';
import { WALLPAPERS } from '../data/osData';
import { MemoryItem } from '../types/os';

export const DeveloperStudioApp: React.FC = () => {
  const { files, addFile } = useOS();
  const initialHtml =
    files.find((f) => f.name.endsWith('.html'))?.content ||
    '<h1 style="font-family:sans-serif;padding:24px;">Hello from NEXUS Developer Studio</h1>';
  const [code, setCode] = useState(initialHtml);
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || loading) return;
    setLoading(true);
    try {
      const res = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: `Generate a clean self-contained HTML page with inline CSS matching this request: ${prompt}. Return HTML only without markdown fences.`,
          systemInstruction: 'Return raw valid HTML only. No explanations or code fences.',
        }),
      });
      const data = await res.json();
      if (res.ok && data.text) {
        setCode(data.text.replace(/^```html\s*/i, '').replace(/```\s*$/, '').trim());
        setPrompt('');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col">
      <form
        onSubmit={handleGenerate}
        className="flex items-center gap-2 px-4 py-2.5 border-b border-slate-900/8 dark:border-white/8"
      >
        <input
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Describe a website or UI component to build..."
          className="flex-1 h-8 px-3 rounded-lg text-xs bg-slate-900/5 dark:bg-white/[0.06] border border-slate-900/10 dark:border-white/10 outline-none"
        />
        <button
          type="submit"
          disabled={loading || !prompt.trim()}
          className="px-3 h-8 rounded-lg bg-blue-600 text-white text-xs font-medium inline-flex items-center gap-1.5 disabled:opacity-40"
        >
          {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
          <span>Generate</span>
        </button>
        <button
          type="button"
          onClick={() =>
            addFile({
              name: `build_${Date.now().toString().slice(-4)}.html`,
              kind: 'code',
              drive: 'local',
              parentId: 'root',
              content: code,
              category: 'Engineering',
              sizeBytes: code.length,
            })
          }
          className="px-3 h-8 rounded-lg border border-slate-900/10 dark:border-white/10 text-xs font-medium hover:bg-slate-900/5 dark:hover:bg-white/5"
        >
          Save to Files
        </button>
      </form>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 min-h-0">
        <textarea
          value={code}
          onChange={(e) => setCode(e.target.value)}
          spellCheck={false}
          className="p-4 bg-[#0B0F1A] text-slate-100 font-mono text-xs leading-relaxed outline-none resize-none border-r border-slate-900/10 dark:border-white/10"
        />
        <iframe
          title="Live Preview"
          sandbox="allow-scripts"
          srcDoc={code}
          className="w-full h-full bg-white"
        />
      </div>
    </div>
  );
};

export const AutomationCenterApp: React.FC = () => {
  const { automations, toggleAutomation, runAutomation } = useOS();

  return (
    <div className="h-full overflow-y-auto p-6 space-y-5">
      <div>
        <h2 className="font-display text-lg font-semibold">Automation Center</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Configure event-driven triggers that route work to specialized agents
        </p>
      </div>

      <div className="divide-y divide-slate-900/8 dark:divide-white/8">
        {automations.map((wf) => (
          <div key={wf.id} className="py-4 flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0 flex-1">
              <div className="font-display text-sm font-semibold">{wf.name}</div>
              <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                Trigger: {wf.trigger}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                {wf.action} · {wf.runCount} runs · Last: {wf.lastRun}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => runAutomation(wf.id)}
                className="px-2.5 h-8 rounded-lg inline-flex items-center gap-1 text-xs border border-slate-900/10 dark:border-white/10 hover:bg-slate-900/6 dark:hover:bg-white/8"
              >
                <Play className="w-3 h-3" />
                <span>Run now</span>
              </button>
              <button
                type="button"
                onClick={() => toggleAutomation(wf.id)}
                className={`px-3 h-8 rounded-lg text-xs font-medium transition-colors ${
                  wf.enabled
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-900/8 dark:bg-white/10 text-slate-600 dark:text-slate-300'
                }`}
              >
                {wf.enabled ? 'Enabled' : 'Paused'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const MemoryVaultApp: React.FC = () => {
  const { memories, addMemory, deleteMemory } = useOS();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState<MemoryItem['category']>('Preference');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    addMemory({ title: title.trim(), content: content.trim(), category });
    setTitle('');
    setContent('');
  };

  return (
    <div className="h-full overflow-y-auto p-6 space-y-6">
      <div>
        <h2 className="font-display text-lg font-semibold">Memory Vault</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Persistent facts, preferences, and custom instructions referenced by NEXUS
        </p>
      </div>

      <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-4 gap-2">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Memory title"
          className="h-9 px-3 rounded-lg text-xs bg-slate-900/5 dark:bg-white/[0.06] border border-slate-900/10 dark:border-white/10 outline-none"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as MemoryItem['category'])}
          className="h-9 px-3 rounded-lg text-xs bg-slate-900/5 dark:bg-white/[0.06] border border-slate-900/10 dark:border-white/10 outline-none"
        >
          <option>Preference</option>
          <option>Project</option>
          <option>Business</option>
          <option>Document</option>
          <option>Instruction</option>
        </select>
        <input
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="What should NEXUS remember?"
          className="h-9 px-3 rounded-lg text-xs bg-slate-900/5 dark:bg-white/[0.06] border border-slate-900/10 dark:border-white/10 outline-none"
        />
        <button
          type="submit"
          className="h-9 px-3 rounded-lg bg-blue-600 text-white text-xs font-medium inline-flex items-center justify-center gap-1.5"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Save memory</span>
        </button>
      </form>

      <div className="divide-y divide-slate-900/8 dark:divide-white/8">
        {memories.map((m) => (
          <div key={m.id} className="py-3.5 flex items-start justify-between gap-4">
            <div>
              <div className="text-sm font-semibold">{m.title}</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                {m.category} · Updated {m.updatedAt}
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300 mt-1 leading-relaxed">{m.content}</p>
            </div>
            <button
              type="button"
              onClick={() => deleteMemory(m.id)}
              className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-rose-500 hover:bg-rose-500/10 shrink-0"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export const SecurityCenterApp: React.FC = () => {
  const { user, loginWithGoogle, logout, approvals, resolveApproval, auditLogs, cloudConnected } = useOS();

  return (
    <div className="h-full overflow-y-auto p-6 space-y-6">
      {/* Account & Cloud Status */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-900/8 dark:border-white/8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600/15 text-blue-500 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="font-display text-sm font-semibold">
              {user ? `Signed in as ${user.email}` : 'Local Workspace Session'}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {cloudConnected ? 'Firestore cloud persistence configured' : 'Local browser storage active'} · Sensitive actions require approval
            </div>
          </div>
        </div>
        {user ? (
          <button
            type="button"
            onClick={() => void logout()}
            className="px-3 h-9 rounded-lg border border-slate-900/12 dark:border-white/12 text-xs font-medium inline-flex items-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign out</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => void loginWithGoogle().catch(() => {})}
            className="px-4 h-9 rounded-lg bg-blue-600 text-white text-xs font-medium inline-flex items-center gap-1.5"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Sign in with Google</span>
          </button>
        )}
      </div>

      {/* Approval Queue */}
      <div>
        <h3 className="font-display text-sm font-semibold mb-3">
          Approval Queue ({approvals.filter((a) => a.status === 'pending').length} pending)
        </h3>
        <div className="space-y-2">
          {approvals.map((req) => (
            <div
              key={req.id}
              className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl border border-slate-900/10 dark:border-white/10 bg-white/55 dark:bg-white/[0.03]"
            >
              <div className="min-w-0">
                <div className="text-xs font-semibold">{req.title}</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {req.actor} · Risk: {req.riskLevel} · {req.createdAt}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{req.description}</p>
              </div>
              {req.status === 'pending' ? (
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => resolveApproval(req.id, 'approved')}
                    className="px-2.5 h-8 rounded-lg bg-emerald-600 text-white text-xs font-medium inline-flex items-center gap-1"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Approve</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => resolveApproval(req.id, 'rejected')}
                    className="px-2.5 h-8 rounded-lg border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-medium inline-flex items-center gap-1"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Deny</span>
                  </button>
                </div>
              ) : (
                <span className="text-xs font-medium capitalize text-slate-500 dark:text-slate-400">
                  {req.status}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Audit Logs */}
      <div>
        <h3 className="font-display text-sm font-semibold mb-2">Security Audit Log</h3>
        <div className="divide-y divide-slate-900/6 dark:divide-white/6 text-xs">
          {auditLogs.slice(0, 18).map((log) => (
            <div key={log.id} className="py-2.5 flex items-start justify-between gap-4">
              <div>
                <span className="font-medium">{log.actor}</span>
                <span className="text-slate-600 dark:text-slate-300 ml-2">{log.action}</span>
              </div>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 shrink-0 tabular-nums">
                {log.timestamp}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const SystemSettingsApp: React.FC = () => {
  const {
    theme,
    setTheme,
    wallpaper,
    setWallpaperId,
    voiceEnabled,
    setVoiceEnabled,
    customInstructions,
    setCustomInstructions,
  } = useOS();

  return (
    <div className="h-full overflow-y-auto p-6 space-y-7 max-w-3xl">
      <div>
        <h2 className="font-display text-lg font-semibold">System Settings</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Personalize appearance, wallpapers, voice responses, and assistant instructions
        </p>
      </div>

      {/* Theme Mode */}
      <div className="space-y-2">
        <div className="text-xs font-semibold">Appearance</div>
        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-900/5 dark:bg-white/[0.06] w-fit">
          {(['dark', 'light'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setTheme(m)}
              className={`px-4 py-1.5 rounded-md text-xs font-medium capitalize transition-colors ${
                theme === m
                  ? 'bg-white dark:bg-white/14 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {m} mode
            </button>
          ))}
        </div>
      </div>

      {/* Wallpapers */}
      <div className="space-y-2.5">
        <div className="text-xs font-semibold">Desktop Wallpaper</div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {WALLPAPERS.map((wp) => (
            <button
              key={wp.id}
              type="button"
              onClick={() => setWallpaperId(wp.id)}
              className={`group text-left rounded-xl overflow-hidden border transition-all ${
                wallpaper.id === wp.id
                  ? 'border-blue-500 ring-2 ring-blue-500/35'
                  : 'border-slate-900/10 dark:border-white/10'
              }`}
            >
              <img
                src={wp.url}
                alt={wp.name}
                referrerPolicy="no-referrer"
                className="w-full h-20 object-cover"
              />
              <div className="p-2 text-[11px] font-medium truncate">{wp.name}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Voice */}
      <div className="flex items-center justify-between py-3 border-y border-slate-900/8 dark:border-white/8">
        <div>
          <div className="text-xs font-semibold">Voice Responses</div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            Speak NEXUS replies aloud using browser speech synthesis
          </div>
        </div>
        <button
          type="button"
          onClick={() => setVoiceEnabled(!voiceEnabled)}
          className={`px-3 h-8 rounded-lg text-xs font-medium ${
            voiceEnabled ? 'bg-blue-600 text-white' : 'bg-slate-900/8 dark:bg-white/10'
          }`}
        >
          {voiceEnabled ? 'On' : 'Off'}
        </button>
      </div>

      {/* Custom Instructions */}
      <div className="space-y-2">
        <div className="text-xs font-semibold">Global AI Instructions</div>
        <textarea
          value={customInstructions}
          onChange={(e) => setCustomInstructions(e.target.value)}
          rows={4}
          className="w-full p-3 rounded-xl bg-slate-900/5 dark:bg-white/[0.06] border border-slate-900/10 dark:border-white/10 text-xs leading-relaxed outline-none resize-none"
        />
      </div>
    </div>
  );
};
