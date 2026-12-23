import React, { useMemo, useState } from 'react';
import { Loader2, Send, ShieldCheck, CheckCircle2, Clock } from 'lucide-react';
import { useOS } from '../context/OSContext';
import { AppIcon3D } from '../components/AppIcon3D';

export const AgentCenterApp: React.FC = () => {
  const { agents, selectedAgentId, setSelectedAgentId, runAgentTask, openApp } = useOS();
  const [departmentFilter, setDepartmentFilter] = useState<string>('All');
  const [tab, setTab] = useState<'chat' | 'tasks' | 'profile'>('chat');
  const [draft, setDraft] = useState('');

  const departments = useMemo(
    () => ['All', ...Array.from(new Set(agents.map((a) => a.department)))],
    [agents]
  );

  const visibleAgents = useMemo(
    () =>
      departmentFilter === 'All'
        ? agents
        : agents.filter((a) => a.department === departmentFilter),
    [agents, departmentFilter]
  );

  const activeAgent = agents.find((a) => a.id === selectedAgentId) ?? agents[0];

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim() || activeAgent.status === 'working') return;
    const text = draft.trim();
    setDraft('');
    await runAgentTask(activeAgent.id, text);
  };

  return (
    <div className="h-full flex min-h-0">
      {/* Left Sidebar: 12 AI Employees */}
      <div className="w-[270px] shrink-0 border-r border-slate-900/8 dark:border-white/8 flex flex-col bg-slate-900/[0.02] dark:bg-white/[0.015]">
        <div className="p-3.5 border-b border-slate-900/8 dark:border-white/8">
          <h2 className="font-display text-sm font-semibold">AI Workforce</h2>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            {agents.length} specialized agents coordinated via Executive AI
          </p>
          <div className="mt-2.5 flex flex-wrap gap-1">
            {departments.slice(0, 5).map((dept) => (
              <button
                key={dept}
                type="button"
                onClick={() => setDepartmentFilter(dept)}
                className={`px-2 py-1 rounded-md text-[10px] font-medium transition-colors ${
                  departmentFilter === dept
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-900/6 dark:bg-white/[0.06] text-slate-600 dark:text-slate-300 hover:bg-slate-900/12 dark:hover:bg-white/12'
                }`}
              >
                {dept}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-0.5">
          {visibleAgents.map((agent) => {
            const selected = agent.id === activeAgent.id;
            return (
              <button
                key={agent.id}
                type="button"
                onClick={() => setSelectedAgentId(agent.id)}
                className={`w-full flex items-center gap-2.5 p-2 rounded-xl text-left transition-colors ${
                  selected
                    ? 'bg-blue-600/12 dark:bg-blue-500/18 text-slate-900 dark:text-white'
                    : 'hover:bg-slate-900/5 dark:hover:bg-white/[0.05] text-slate-700 dark:text-slate-300'
                }`}
              >
                <AppIcon3D
                  iconName={agent.iconName}
                  accentFrom={agent.accentFrom}
                  accentTo={agent.accentTo}
                  size="sm"
                />
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold truncate">{agent.name}</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {agent.status === 'working'
                      ? 'Working...'
                      : agent.status === 'awaiting_approval'
                        ? 'Needs approval'
                        : agent.department}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Agent Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Agent Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-900/8 dark:border-white/8">
          <div className="flex items-center gap-3 min-w-0">
            <AppIcon3D
              iconName={activeAgent.iconName}
              accentFrom={activeAgent.accentFrom}
              accentTo={activeAgent.accentTo}
              size="md"
            />
            <div className="min-w-0">
              <div className="font-display text-base font-semibold truncate">{activeAgent.name}</div>
              <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {activeAgent.role} · {activeAgent.department}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-900/5 dark:bg-white/[0.06]">
            {(['chat', 'tasks', 'profile'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={`px-3 py-1 rounded-md text-xs font-medium capitalize transition-colors ${
                  tab === t
                    ? 'bg-white dark:bg-white/14 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Chat Tab */}
        {tab === 'chat' && (
          <>
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {activeAgent.messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto">
                  <AppIcon3D
                    iconName={activeAgent.iconName}
                    accentFrom={activeAgent.accentFrom}
                    accentTo={activeAgent.accentTo}
                    size="lg"
                    className="mb-4"
                  />
                  <h3 className="font-display text-lg font-semibold">Assign a task to {activeAgent.name}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                    {activeAgent.description}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-3">
                    Completed summaries automatically report back to Executive AI.
                  </p>
                </div>
              ) : (
                activeAgent.messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${
                      msg.role === 'user' ? 'items-end' : 'items-start'
                    }`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 text-[13px] leading-relaxed ${
                        msg.role === 'user'
                          ? 'bg-blue-600 text-white'
                          : msg.role === 'system'
                            ? 'bg-amber-500/10 border border-amber-500/20 text-amber-800 dark:text-amber-200 text-xs'
                            : 'bg-slate-900/[0.04] dark:bg-white/[0.06] border border-slate-900/8 dark:border-white/8'
                      }`}
                    >
                      <p className="whitespace-pre-wrap">{msg.text}</p>
                      {msg.executiveSummary && (
                        <div className="mt-2.5 pt-2 border-t border-slate-900/10 dark:border-white/10 text-[11px] text-slate-600 dark:text-slate-300">
                          Executive summary: {msg.executiveSummary}
                        </div>
                      )}
                      {msg.requiresApproval && (
                        <button
                          type="button"
                          onClick={() => openApp('security-center')}
                          className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-medium text-amber-600 dark:text-amber-300 hover:underline"
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>Pending authorization in Security Center</span>
                        </button>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 px-1 tabular-nums">
                      {msg.timestamp}
                    </span>
                  </div>
                ))
              )}
              {activeAgent.status === 'working' && (
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-500" />
                  <span>{activeAgent.name} is working on your task...</span>
                </div>
              )}
            </div>

            <form
              onSubmit={handleSend}
              className="p-4 border-t border-slate-900/8 dark:border-white/8 flex items-center gap-2"
            >
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={`Give ${activeAgent.name} a task or question...`}
                className="flex-1 h-10 px-3.5 rounded-xl bg-slate-900/5 dark:bg-white/[0.06] border border-slate-900/10 dark:border-white/10 text-sm outline-none focus:ring-2 focus:ring-blue-500/40"
              />
              <button
                type="submit"
                disabled={!draft.trim() || activeAgent.status === 'working'}
                className="px-4 h-10 rounded-xl inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white text-xs font-medium transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Assign</span>
              </button>
            </form>
          </>
        )}

        {/* Tasks Tab */}
        {tab === 'tasks' && (
          <div className="flex-1 overflow-y-auto p-5">
            <h3 className="font-display text-sm font-semibold mb-3">Task History</h3>
            {activeAgent.tasks.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                No tasks assigned yet. Switch to Chat to delegate work to {activeAgent.name}.
              </p>
            ) : (
              <div className="divide-y divide-slate-900/8 dark:divide-white/8">
                {activeAgent.tasks.map((task) => (
                  <div key={task.id} className="py-3 flex items-start justify-between gap-4">
                    <div>
                      <div className="text-sm font-medium">{task.title}</div>
                      {task.result && (
                        <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">{task.result}</div>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 shrink-0 tabular-nums">
                      {task.status === 'completed' ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                      ) : (
                        <Clock className="w-3.5 h-3.5 text-amber-500" />
                      )}
                      <span>{task.status.replace('_', ' ')}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Profile & Permissions Tab */}
        {tab === 'profile' && (
          <div className="flex-1 overflow-y-auto p-5 space-y-6 max-w-2xl">
            <div>
              <h3 className="font-display text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                Description
              </h3>
              <p className="text-sm leading-relaxed">{activeAgent.description}</p>
            </div>
            <div>
              <h3 className="font-display text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                Specialized Instructions
              </h3>
              <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {activeAgent.instructions}
              </p>
            </div>
            <div>
              <h3 className="font-display text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                Security Permissions
              </h3>
              <div className="divide-y divide-slate-900/8 dark:divide-white/8 text-sm">
                <div className="py-2.5 flex justify-between">
                  <span>Read workspace files</span>
                  <span className="font-medium text-emerald-600 dark:text-emerald-400">
                    {activeAgent.permissions.readFiles ? 'Allowed' : 'Restricted'}
                  </span>
                </div>
                <div className="py-2.5 flex justify-between">
                  <span>Create drafts & summaries</span>
                  <span className="font-medium text-emerald-600 dark:text-emerald-400">
                    {activeAgent.permissions.createDrafts ? 'Allowed' : 'Restricted'}
                  </span>
                </div>
                <div className="py-2.5 flex justify-between">
                  <span>Send external emails automatically</span>
                  <span className="font-medium text-amber-600 dark:text-amber-400">
                    {activeAgent.permissions.sendExternal ? 'Allowed' : 'Requires approval'}
                  </span>
                </div>
                <div className="py-2.5 flex justify-between">
                  <span>Execute financial transactions</span>
                  <span className="font-medium text-amber-600 dark:text-amber-400">
                    {activeAgent.permissions.financialActions ? 'Allowed' : 'Requires approval'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
