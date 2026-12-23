import React, { useState } from 'react';
import {
  CheckCircle2,
  Loader2,
  Mail,
  Plus,
  Save,
  Send,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useOS } from '../context/OSContext';

export const DocumentsApp: React.FC = () => {
  const { files, addFile, updateFile, pushNotification } = useOS();
  const docs = files.filter((f) => f.kind === 'document' || f.kind === 'code');
  const [activeId, setActiveId] = useState<string>(docs[0]?.id ?? '');
  const active = docs.find((d) => d.id === activeId) ?? docs[0];
  const [title, setTitle] = useState(active?.name ?? 'Untitled_Document.md');
  const [content, setContent] = useState(active?.content ?? '');
  const [prompt, setPrompt] = useState('');
  const [generating, setGenerating] = useState(false);

  const selectDoc = (id: string) => {
    const found = docs.find((d) => d.id === id);
    if (!found) return;
    setActiveId(found.id);
    setTitle(found.name);
    setContent(found.content);
  };

  const handleSave = () => {
    if (active) {
      updateFile(active.id, { name: title, content, sizeBytes: content.length });
      pushNotification('Document saved', title, 'documents');
    } else {
      const created = addFile({
        name: title || 'Untitled.md',
        kind: 'document',
        drive: 'local',
        parentId: 'root',
        content,
        category: 'General',
        sizeBytes: content.length,
      });
      setActiveId(created.id);
    }
  };

  const handleNew = () => {
    const created = addFile({
      name: `Document_${docs.length + 1}.md`,
      kind: 'document',
      drive: 'local',
      parentId: 'root',
      content: '# New Document\n\nStart writing or use AI draft below.',
      category: 'General',
      sizeBytes: 54,
    });
    setActiveId(created.id);
    setTitle(created.name);
    setContent(created.content);
  };

  const handleAiDraft = async () => {
    if (!prompt.trim() || generating) return;
    setGenerating(true);
    try {
      const res = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: `Instruction: ${prompt}\n\nExisting document:\n${content}`,
          systemInstruction: 'Return clean Markdown text only. No preamble.',
        }),
      });
      const data = await res.json();
      if (res.ok && data.text) {
        setContent((prev) => `${prev}\n\n${data.text}`.trim());
        setPrompt('');
      }
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="h-full flex min-h-0">
      <div className="w-56 shrink-0 border-r border-slate-900/8 dark:border-white/8 p-3 flex flex-col gap-2 bg-slate-900/[0.02] dark:bg-white/[0.015]">
        <button
          type="button"
          onClick={handleNew}
          className="h-8 px-3 rounded-lg inline-flex items-center justify-center gap-1.5 bg-blue-600 text-white text-xs font-medium hover:bg-blue-500"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New document</span>
        </button>
        <div className="flex-1 overflow-y-auto space-y-0.5 mt-1">
          {docs.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => selectDoc(d.id)}
              className={`w-full text-left px-2.5 py-2 rounded-lg text-xs truncate transition-colors ${
                active?.id === d.id
                  ? 'bg-blue-600/14 text-blue-700 dark:text-blue-300 font-medium'
                  : 'hover:bg-slate-900/5 dark:hover:bg-white/5 text-slate-700 dark:text-slate-300'
              }`}
            >
              {d.name}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 min-w-0 flex flex-col">
        <div className="flex items-center justify-between gap-3 px-4 py-2.5 border-b border-slate-900/8 dark:border-white/8">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="flex-1 bg-transparent font-display text-sm font-semibold outline-none"
          />
          <button
            type="button"
            onClick={handleSave}
            className="px-3 h-8 rounded-lg inline-flex items-center gap-1.5 text-xs font-medium border border-slate-900/10 dark:border-white/10 hover:bg-slate-900/6 dark:hover:bg-white/8"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save</span>
          </button>
        </div>

        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="flex-1 p-5 bg-transparent text-sm leading-relaxed outline-none resize-none font-mono"
        />

        <div className="p-3 border-t border-slate-900/8 dark:border-white/8 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-blue-500 shrink-0" />
          <input
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Ask AI to draft a section, summary, or rewrite..."
            className="flex-1 h-9 px-3 rounded-lg text-xs bg-slate-900/5 dark:bg-white/[0.06] border border-slate-900/10 dark:border-white/10 outline-none"
          />
          <button
            type="button"
            onClick={() => void handleAiDraft()}
            disabled={generating || !prompt.trim()}
            className="px-3 h-9 rounded-lg inline-flex items-center gap-1.5 bg-blue-600 text-white text-xs font-medium disabled:opacity-40"
          >
            {generating && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>Draft</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export const NotesApp: React.FC = () => {
  const { notes, addNote, updateNote, deleteNote } = useOS();
  const [selectedId, setSelectedId] = useState(notes[0]?.id ?? '');
  const active = notes.find((n) => n.id === selectedId) ?? notes[0];

  return (
    <div className="h-full flex min-h-0">
      <div className="w-60 shrink-0 border-r border-slate-900/8 dark:border-white/8 p-3 flex flex-col gap-2">
        <button
          type="button"
          onClick={() =>
            addNote({ title: 'New Note', content: '', folder: 'Work' })
          }
          className="h-8 rounded-lg bg-blue-600 text-white text-xs font-medium inline-flex items-center justify-center gap-1.5"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New note</span>
        </button>
        <div className="flex-1 overflow-y-auto space-y-1">
          {notes.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => setSelectedId(n.id)}
              className={`w-full text-left p-2.5 rounded-xl transition-colors ${
                active?.id === n.id
                  ? 'bg-blue-600/14 text-slate-900 dark:text-white'
                  : 'hover:bg-slate-900/5 dark:hover:bg-white/5 text-slate-700 dark:text-slate-300'
              }`}
            >
              <div className="text-xs font-semibold truncate">{n.title}</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5 tabular-nums">
                {n.folder} · {n.updatedAt}
              </div>
            </button>
          ))}
        </div>
      </div>

      {active ? (
        <div className="flex-1 flex flex-col p-5 gap-3">
          <div className="flex items-center justify-between gap-2">
            <input
              value={active.title}
              onChange={(e) => updateNote(active.id, { title: e.target.value })}
              className="flex-1 bg-transparent font-display text-lg font-semibold outline-none"
            />
            <button
              type="button"
              onClick={() => deleteNote(active.id)}
              className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-rose-500 hover:bg-rose-500/10"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
          <textarea
            value={active.content}
            onChange={(e) => updateNote(active.id, { content: e.target.value })}
            placeholder="Write your note..."
            className="flex-1 bg-transparent text-sm leading-relaxed outline-none resize-none"
          />
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center text-sm text-slate-500">
          Create a note to get started.
        </div>
      )}
    </div>
  );
};

export const EmailCenterApp: React.FC = () => {
  const { emails, addEmailDraft, markEmailRead, requestApproval } = useOS();
  const [folder, setFolder] = useState<'inbox' | 'drafts' | 'sent'>('inbox');
  const [selectedId, setSelectedId] = useState(emails[0]?.id ?? '');
  const [composing, setComposing] = useState(false);
  const [to, setTo] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');

  const list = emails.filter((m) => m.folder === folder);
  const active = list.find((m) => m.id === selectedId) ?? list[0];

  const handleQueueSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!to.trim() || !subject.trim()) return;
    addEmailDraft({
      from: 'you@nexus-os.local',
      to: to.trim(),
      subject: subject.trim(),
      body,
      folder: 'drafts',
      read: true,
    });
    requestApproval({
      actor: 'Email Center',
      title: `Send email "${subject.trim()}" to ${to.trim()}`,
      description: 'Outbound email saved as draft and awaiting your authorization in Security Center.',
      riskLevel: 'medium',
      actionType: 'email',
    });
    setTo('');
    setSubject('');
    setBody('');
    setComposing(false);
    setFolder('drafts');
  };

  return (
    <div className="h-full flex min-h-0">
      <div className="w-44 shrink-0 border-r border-slate-900/8 dark:border-white/8 p-3 space-y-1">
        <button
          type="button"
          onClick={() => setComposing(true)}
          className="w-full h-9 mb-2 rounded-lg bg-blue-600 text-white text-xs font-medium inline-flex items-center justify-center gap-1.5"
        >
          <Mail className="w-3.5 h-3.5" />
          <span>Compose</span>
        </button>
        {(['inbox', 'drafts', 'sent'] as const).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => {
              setFolder(f);
              setComposing(false);
            }}
            className={`w-full text-left px-3 py-2 rounded-lg text-xs capitalize transition-colors ${
              folder === f && !composing
                ? 'bg-blue-600/14 text-blue-700 dark:text-blue-300 font-medium'
                : 'hover:bg-slate-900/5 dark:hover:bg-white/5 text-slate-700 dark:text-slate-300'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {composing ? (
        <form onSubmit={handleQueueSend} className="flex-1 p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-sm font-semibold">New message (Approval protected)</h3>
            <button type="button" onClick={() => setComposing(false)} className="text-xs text-slate-500">
              Cancel
            </button>
          </div>
          <input
            value={to}
            onChange={(e) => setTo(e.target.value)}
            placeholder="Recipient email"
            className="h-9 px-3 rounded-lg bg-slate-900/5 dark:bg-white/[0.06] border border-slate-900/10 dark:border-white/10 text-xs outline-none"
          />
          <input
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Subject"
            className="h-9 px-3 rounded-lg bg-slate-900/5 dark:bg-white/[0.06] border border-slate-900/10 dark:border-white/10 text-xs outline-none"
          />
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Write message..."
            className="flex-1 p-3 rounded-lg bg-slate-900/5 dark:bg-white/[0.06] border border-slate-900/10 dark:border-white/10 text-sm outline-none resize-none"
          />
          <div className="flex justify-end">
            <button
              type="submit"
              className="px-4 h-9 rounded-lg bg-blue-600 text-white text-xs font-medium inline-flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Save draft & request approval</span>
            </button>
          </div>
        </form>
      ) : (
        <div className="flex-1 flex min-w-0">
          <div className="w-64 shrink-0 border-r border-slate-900/8 dark:border-white/8 overflow-y-auto divide-y divide-slate-900/6 dark:divide-white/6">
            {list.length === 0 ? (
              <div className="p-5 text-xs text-slate-500">No messages in {folder}.</div>
            ) : (
              list.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(m.id);
                    markEmailRead(m.id);
                  }}
                  className={`w-full text-left p-3.5 transition-colors ${
                    active?.id === m.id
                      ? 'bg-blue-600/10 dark:bg-blue-500/15'
                      : 'hover:bg-slate-900/[0.03] dark:hover:bg-white/[0.04]'
                  }`}
                >
                  <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400">
                    <span className={`truncate ${!m.read ? 'font-semibold text-slate-900 dark:text-white' : ''}`}>
                      {m.from}
                    </span>
                    <span className="shrink-0 ml-1 tabular-nums">{m.timestamp}</span>
                  </div>
                  <div className="text-xs font-medium truncate mt-0.5">{m.subject}</div>
                </button>
              ))
            )}
          </div>
          <div className="flex-1 p-6 overflow-y-auto">
            {active ? (
              <div className="space-y-4 max-w-2xl">
                <div>
                  <h2 className="font-display text-lg font-semibold">{active.subject}</h2>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    From {active.from} · To {active.to} · {active.timestamp}
                  </div>
                </div>
                <p className="text-sm leading-relaxed whitespace-pre-wrap text-slate-800 dark:text-slate-200">
                  {active.body}
                </p>
              </div>
            ) : (
              <div className="text-xs text-slate-500">Select a message to read.</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export const CalendarApp: React.FC = () => {
  const { events, addEvent } = useOS();
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('2026-12-29');
  const [time, setTime] = useState('10:00 AM');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addEvent({ title: title.trim(), date, time, category: 'Executive', notes: '' });
    setTitle('');
  };

  return (
    <div className="h-full flex flex-col p-6 gap-6 overflow-y-auto">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold">Schedule</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Executive briefings, client checkpoints, and agent reviews
          </p>
        </div>
      </div>

      <form onSubmit={handleAdd} className="flex flex-wrap gap-2">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add event title"
          className="flex-1 min-w-[200px] h-9 px-3 rounded-lg text-xs bg-slate-900/5 dark:bg-white/[0.06] border border-slate-900/10 dark:border-white/10 outline-none"
        />
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="h-9 px-3 rounded-lg text-xs bg-slate-900/5 dark:bg-white/[0.06] border border-slate-900/10 dark:border-white/10 outline-none tabular-nums"
        />
        <input
          value={time}
          onChange={(e) => setTime(e.target.value)}
          className="w-28 h-9 px-3 rounded-lg text-xs bg-slate-900/5 dark:bg-white/[0.06] border border-slate-900/10 dark:border-white/10 outline-none tabular-nums"
        />
        <button type="submit" className="px-4 h-9 rounded-lg bg-blue-600 text-white text-xs font-medium">
          Add event
        </button>
      </form>

      <div className="divide-y divide-slate-900/8 dark:divide-white/8">
        {events.map((ev) => (
          <div key={ev.id} className="py-3.5 flex items-start justify-between gap-4">
            <div>
              <div className="text-sm font-semibold">{ev.title}</div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {ev.category} {ev.notes ? `· ${ev.notes}` : ''}
              </div>
            </div>
            <div className="text-xs tabular-nums text-slate-600 dark:text-slate-300 shrink-0">
              {ev.date} · {ev.time}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const ProjectManagerApp: React.FC = () => {
  const { projects, addProject, updateProject } = useOS();
  const [name, setName] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addProject({
      name: name.trim(),
      owner: 'Executive AI',
      status: 'planning',
      progress: 0,
      dueDate: '2027-02-15',
      description: 'Added in Project Manager.',
    });
    setName('');
  };

  return (
    <div className="h-full flex flex-col p-6 gap-5 overflow-y-auto">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold">Projects</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Track milestones across active and unfinished initiatives
          </p>
        </div>
        <form onSubmit={handleCreate} className="flex items-center gap-2">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="New project name"
            className="h-9 px-3 rounded-lg text-xs bg-slate-900/5 dark:bg-white/[0.06] border border-slate-900/10 dark:border-white/10 outline-none"
          />
          <button type="submit" className="px-3 h-9 rounded-lg bg-blue-600 text-white text-xs font-medium">
            Add
          </button>
        </form>
      </div>

      <table className="w-full text-left text-xs">
        <thead className="border-b border-slate-900/8 dark:border-white/8 text-slate-500 dark:text-slate-400">
          <tr>
            <th className="py-2 pr-3 font-medium">Project</th>
            <th className="py-2 px-3 font-medium">Owner</th>
            <th className="py-2 px-3 font-medium">Status</th>
            <th className="py-2 px-3 font-medium text-right">Progress</th>
            <th className="py-2 pl-3 font-medium text-right">Due</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-900/6 dark:divide-white/6">
          {projects.map((p) => (
            <tr key={p.id}>
              <td className="py-3 pr-3">
                <div className="font-semibold text-slate-900 dark:text-slate-100">{p.name}</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{p.description}</div>
              </td>
              <td className="py-3 px-3 text-slate-600 dark:text-slate-300 whitespace-nowrap">{p.owner}</td>
              <td className="py-3 px-3">
                <select
                  value={p.status}
                  onChange={(e) =>
                    updateProject(p.id, {
                      status: e.target.value as typeof p.status,
                      progress: e.target.value === 'completed' ? 100 : p.progress,
                    })
                  }
                  className="h-7 px-2 rounded-md text-[11px] bg-slate-900/5 dark:bg-white/[0.06] border border-slate-900/10 dark:border-white/10 outline-none"
                >
                  <option value="planning">Planning</option>
                  <option value="active">Active</option>
                  <option value="review">Review</option>
                  <option value="completed">Completed</option>
                </select>
              </td>
              <td className="py-3 px-3 text-right tabular-nums">{p.progress}%</td>
              <td className="py-3 pl-3 text-right tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                {p.dueDate}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export const TaskManagerApp: React.FC = () => {
  const { windows, closeWindow, agents } = useOS();
  const runningTasks = agents.flatMap((a) => a.tasks.map((t) => ({ agent: a.name, ...t })));

  return (
    <div className="h-full overflow-y-auto p-6 space-y-6">
      <div>
        <h2 className="font-display text-lg font-semibold">Open Windows ({windows.length})</h2>
        <div className="mt-2 divide-y divide-slate-900/8 dark:divide-white/8 text-xs">
          {windows.map((w) => (
            <div key={w.id} className="py-2.5 flex items-center justify-between">
              <div>
                <span className="font-medium">{w.title}</span>
                <span className="text-slate-500 dark:text-slate-400 ml-2">
                  Workspace D{w.workspace} · {w.minimized ? 'Minimized' : w.maximized ? 'Maximized' : 'Active'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => closeWindow(w.id)}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-rose-500 hover:bg-rose-500/10"
              >
                <X className="w-3.5 h-3.5" />
                <span>End task</span>
              </button>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h2 className="font-display text-lg font-semibold">Agent Task Queue ({runningTasks.length})</h2>
        {runningTasks.length === 0 ? (
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            No delegated tasks recorded yet. Assign work in AI Agent Center.
          </p>
        ) : (
          <div className="mt-2 divide-y divide-slate-900/8 dark:divide-white/8 text-xs">
            {runningTasks.map((t) => (
              <div key={t.id} className="py-2.5 flex items-center justify-between gap-4">
                <div>
                  <div className="font-medium">{t.title}</div>
                  <div className="text-slate-500 dark:text-slate-400">{t.agent}</div>
                </div>
                <div className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  <span>{t.status}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
