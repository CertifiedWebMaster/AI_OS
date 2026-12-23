import React, { useState } from 'react';
import {
  ArrowRight,
  Mic,
  MicOff,
  CheckCircle2,
  Loader2,
  ShieldAlert,
  FolderOpen,
  Users,
  Briefcase,
  Code2,
} from 'lucide-react';
import { useOS } from '../context/OSContext';
import { NexusOrb } from '../components/AppIcon3D';

const EXAMPLE_COMMANDS = [
  'Create a marketing campaign',
  'Find all unfinished projects',
  'Create an invoice for Northbridge',
  'Have Marketing AI draft five ads',
  'Open Developer Studio',
  'Switch to light mode',
];

export const CommandCenterApp: React.FC = () => {
  const {
    jarvisMessages,
    jarvisBusy,
    sendJarvisCommand,
    projects,
    files,
    agents,
    approvals,
    openApp,
  } = useOS();

  const [prompt, setPrompt] = useState('');
  const [listening, setListening] = useState(false);

  const pendingApprovals = approvals.filter((a) => a.status === 'pending').length;
  const unfinishedProjects = projects.filter((p) => p.status !== 'completed').length;
  const workingAgents = agents.filter((a) => a.status === 'working').length;

  const handleVoice = () => {
    const w = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        onresult: (e: { results: ArrayLike<{ 0: { transcript: string } }> }) => void;
        onend: () => void;
        onerror: () => void;
        start: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        onresult: (e: { results: ArrayLike<{ 0: { transcript: string } }> }) => void;
        onend: () => void;
        onerror: () => void;
        start: () => void;
      };
    };
    const SR = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SR) return;
    const rec = new SR();
    rec.lang = 'en-US';
    rec.onresult = (e) => {
      const txt = e.results[0]?.[0]?.transcript;
      if (txt) {
        setPrompt(txt);
        void sendJarvisCommand(txt);
      }
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    setListening(true);
    rec.start();
  };

  const submit = async (override?: string) => {
    const text = (override ?? prompt).trim();
    if (!text || jarvisBusy) return;
    setPrompt('');
    await sendJarvisCommand(text);
  };

  const latestReply = [...jarvisMessages].reverse().find((m) => m.role === 'assistant');

  return (
    <div className="h-full flex flex-col overflow-y-auto p-6 sm:p-8 gap-8">
      {/* Hero Command Zone */}
      <div className="flex flex-col items-center text-center max-w-2xl mx-auto w-full pt-2">
        <NexusOrb size={88} active={jarvisBusy} listening={listening} className="mb-5" />
        <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-white [text-wrap:balance]">
          What would you like NEXUS to handle?
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Your Computer. Your Intelligence. Your World. Issue natural language commands across apps, files, and 12 specialized agents.
        </p>

        {/* Central Command Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
          className="mt-6 w-full flex items-center gap-2 p-1.5 rounded-2xl border border-slate-900/12 dark:border-white/14 bg-white/75 dark:bg-white/[0.05] shadow-sm focus-within:ring-2 focus-within:ring-blue-500/40"
        >
          <button
            type="button"
            onClick={handleVoice}
            title="Voice command"
            className={`w-10 h-10 rounded-xl inline-flex items-center justify-center shrink-0 transition-colors ${
              listening
                ? 'bg-rose-600 text-white'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-900/8 dark:hover:bg-white/10'
            }`}
          >
            {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>
          <input
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Example: Create a marketing campaign or open File Explorer"
            className="flex-1 bg-transparent text-sm outline-none px-1 placeholder:text-slate-500 dark:placeholder:text-slate-400"
          />
          <button
            type="submit"
            disabled={!prompt.trim() || jarvisBusy}
            className="px-4 h-10 rounded-xl inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0"
          >
            {jarvisBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ArrowRight className="w-3.5 h-3.5" />}
            <span>Execute</span>
          </button>
        </form>

        {/* Suggestion Prompts */}
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {EXAMPLE_COMMANDS.map((cmd) => (
            <button
              key={cmd}
              type="button"
              onClick={() => void submit(cmd)}
              className="px-3 py-1.5 rounded-lg text-xs text-slate-700 dark:text-slate-300 bg-slate-900/[0.04] dark:bg-white/[0.05] hover:bg-slate-900/10 dark:hover:bg-white/10 border border-slate-900/8 dark:border-white/8 transition-colors"
            >
              {cmd}
            </button>
          ))}
        </div>
      </div>

      {/* Latest Execution Output */}
      {latestReply && (
        <div className="max-w-3xl w-full mx-auto rounded-xl border border-slate-900/10 dark:border-white/10 bg-white/60 dark:bg-white/[0.03] p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-2">
            <span className="font-semibold text-slate-800 dark:text-slate-200">Latest response</span>
            <span className="tabular-nums">{latestReply.timestamp}</span>
          </div>
          <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-200 whitespace-pre-wrap">
            {latestReply.text}
          </p>
          {latestReply.actions && latestReply.actions.length > 0 && (
            <div className="mt-3 pt-3 border-t border-slate-900/8 dark:border-white/8 flex flex-wrap gap-x-4 gap-y-1.5">
              {latestReply.actions.map((a, i) => (
                <div key={i} className="inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  <span>
                    {a.type.replace('_', ' ')}
                    {a.title || a.appId ? `: ${a.title || a.appId}` : ''}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Workspace Summary Row */}
      <div className="max-w-4xl w-full mx-auto grid grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-slate-900/8 dark:border-white/8">
        <button
          type="button"
          onClick={() => openApp('agent-center')}
          className="text-left p-4 rounded-xl hover:bg-slate-900/[0.04] dark:hover:bg-white/[0.04] transition-colors"
        >
          <Users className="w-4 h-4 text-blue-500 mb-2" />
          <div className="text-2xl font-display font-semibold tabular-nums">{agents.length}</div>
          <div className="text-xs text-slate-600 dark:text-slate-400">
            AI agents · {workingAgents} working
          </div>
        </button>

        <button
          type="button"
          onClick={() => openApp('project-manager')}
          className="text-left p-4 rounded-xl hover:bg-slate-900/[0.04] dark:hover:bg-white/[0.04] transition-colors"
        >
          <Briefcase className="w-4 h-4 text-indigo-500 mb-2" />
          <div className="text-2xl font-display font-semibold tabular-nums">{unfinishedProjects}</div>
          <div className="text-xs text-slate-600 dark:text-slate-400">Active projects open</div>
        </button>

        <button
          type="button"
          onClick={() => openApp('file-explorer')}
          className="text-left p-4 rounded-xl hover:bg-slate-900/[0.04] dark:hover:bg-white/[0.04] transition-colors"
        >
          <FolderOpen className="w-4 h-4 text-amber-500 mb-2" />
          <div className="text-2xl font-display font-semibold tabular-nums">{files.length}</div>
          <div className="text-xs text-slate-600 dark:text-slate-400">Indexed files & folders</div>
        </button>

        <button
          type="button"
          onClick={() => openApp('security-center')}
          className="text-left p-4 rounded-xl hover:bg-slate-900/[0.04] dark:hover:bg-white/[0.04] transition-colors"
        >
          <ShieldAlert className="w-4 h-4 text-amber-500 mb-2" />
          <div className="text-2xl font-display font-semibold tabular-nums">{pendingApprovals}</div>
          <div className="text-xs text-slate-600 dark:text-slate-400">Approvals pending</div>
        </button>
      </div>

      {/* Quick Launch Row */}
      <div className="max-w-4xl w-full mx-auto flex flex-wrap items-center justify-between gap-2 pb-2 text-xs text-slate-600 dark:text-slate-400">
        <span>Jump directly to a workspace module:</span>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => openApp('marketing-studio')}
            className="underline-offset-4 hover:underline text-slate-800 dark:text-slate-200"
          >
            Marketing Studio
          </button>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => openApp('financial-center')}
            className="underline-offset-4 hover:underline text-slate-800 dark:text-slate-200"
          >
            Financial Center
          </button>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => openApp('developer-studio')}
            className="inline-flex items-center gap-1 underline-offset-4 hover:underline text-slate-800 dark:text-slate-200"
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>Developer Studio</span>
          </button>
        </div>
      </div>
    </div>
  );
};
