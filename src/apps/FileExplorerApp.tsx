import React, { useMemo, useRef, useState } from 'react';
import {
  Cloud,
  Download,
  FileCode,
  FileSpreadsheet,
  FileText,
  Folder,
  FolderPlus,
  HardDrive,
  Image as ImageIcon,
  Loader2,
  Search,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { useOS } from '../context/OSContext';
import { FileKind, OsFileItem } from '../types/os';

interface FileExplorerAppProps {
  initialDrive?: 'local' | 'cloud';
}

function formatBytes(b: number): string {
  if (!b) return '—';
  if (b < 1024) return `${b} B`;
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
  return `${(b / (1024 * 1024)).toFixed(1)} MB`;
}

function FileIcon({ kind }: { kind: FileKind }) {
  switch (kind) {
    case 'folder':
      return <Folder className="w-4 h-4 text-amber-500" />;
    case 'spreadsheet':
      return <FileSpreadsheet className="w-4 h-4 text-emerald-500" />;
    case 'image':
      return <ImageIcon className="w-4 h-4 text-sky-500" />;
    case 'code':
      return <FileCode className="w-4 h-4 text-indigo-500" />;
    default:
      return <FileText className="w-4 h-4 text-blue-500" />;
  }
}

export const FileExplorerApp: React.FC<FileExplorerAppProps> = ({ initialDrive = 'local' }) => {
  const { files, addFile, updateFile, deleteFile, selectedFileId, setSelectedFileId, requestApproval, user } = useOS();
  const [drive, setDrive] = useState<'local' | 'cloud'>(initialDrive);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'date' | 'type'>('date');
  const [newFolderName, setNewFolderName] = useState('');
  const [showFolderInput, setShowFolderInput] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [renameDraft, setRenameDraft] = useState('');
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const uploadRef = useRef<HTMLInputElement>(null);

  const visibleFiles = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = files.filter((f) => {
      if (f.drive !== drive) return false;
      if (!q) return true;
      return (
        f.name.toLowerCase().includes(q) ||
        f.category.toLowerCase().includes(q) ||
        f.content.toLowerCase().includes(q)
      );
    });
    return [...list].sort((a, b) => {
      if (a.kind === 'folder' && b.kind !== 'folder') return -1;
      if (a.kind !== 'folder' && b.kind === 'folder') return 1;
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'type') return a.kind.localeCompare(b.kind);
      return b.updatedAt.localeCompare(a.updatedAt);
    });
  }, [files, drive, search, sortBy]);

  const activeFile = files.find((f) => f.id === selectedFileId) ?? visibleFiles[0] ?? null;

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const list = e.target.files;
    if (!list) return;
    Array.from(list).forEach((f) => {
      const isImage = f.type.startsWith('image/');
      const reader = new FileReader();
      reader.onload = () => {
        const result = typeof reader.result === 'string' ? reader.result : '';
        const created = addFile({
          name: f.name,
          kind: isImage
            ? 'image'
            : f.name.endsWith('.csv')
              ? 'spreadsheet'
              : f.name.match(/\.(ts|tsx|js|html|css|json)$/)
                ? 'code'
                : 'document',
          drive,
          parentId: 'root',
          content: isImage ? f.name : result.slice(0, 80000),
          mediaUrl: isImage ? result : undefined,
          category: 'Uploaded',
          sizeBytes: f.size,
        });
        setSelectedFileId(created.id);
      };
      if (isImage) {
        reader.readAsDataURL(f);
      } else {
        reader.readAsText(f);
      }
    });
    e.target.value = '';
  };

  const handleDownload = (file: OsFileItem) => {
    const blob = new Blob([file.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.name;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCreateFolder = () => {
    if (!newFolderName.trim()) return;
    addFile({
      name: newFolderName.trim(),
      kind: 'folder',
      drive,
      parentId: 'root',
      content: '',
      category: 'Folder',
      sizeBytes: 0,
    });
    setNewFolderName('');
    setShowFolderInput(false);
  };

  const handleAnalyzeWithAI = async (file: OsFileItem) => {
    if (file.kind === 'folder' || analyzing) return;
    setAnalyzing(true);
    try {
      const res = await fetch('/api/ai/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: file.name,
          fileType: file.kind,
          content: file.content || file.name,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        updateFile(file.id, {
          summary: data.summary,
          category: data.category || file.category,
          keyPoints: Array.isArray(data.keyPoints) ? data.keyPoints : [],
          extractedEntities: Array.isArray(data.extractedEntities) ? data.extractedEntities : [],
        });
      }
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="h-full flex min-h-0">
      {/* Sidebar Drives */}
      <div className="w-48 shrink-0 border-r border-slate-900/8 dark:border-white/8 p-3 space-y-1 bg-slate-900/[0.02] dark:bg-white/[0.015]">
        <div className="px-2 pb-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
          Locations
        </div>
        <button
          type="button"
          onClick={() => setDrive('local')}
          className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors ${
            drive === 'local'
              ? 'bg-blue-600/14 text-blue-700 dark:text-blue-300'
              : 'hover:bg-slate-900/5 dark:hover:bg-white/5 text-slate-700 dark:text-slate-300'
          }`}
        >
          <HardDrive className="w-4 h-4" />
          <span>Local Files</span>
        </button>
        <button
          type="button"
          onClick={() => setDrive('cloud')}
          className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors ${
            drive === 'cloud'
              ? 'bg-blue-600/14 text-blue-700 dark:text-blue-300'
              : 'hover:bg-slate-900/5 dark:hover:bg-white/5 text-slate-700 dark:text-slate-300'
          }`}
        >
          <Cloud className="w-4 h-4" />
          <span>Cloud Drive</span>
        </button>

        <div className="pt-4 px-2 text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
          {user ? 'Cloud sync active with Firestore.' : 'Sign in via Security Center to sync Cloud Drive.'}
        </div>
      </div>

      {/* Main List */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-slate-900/8 dark:border-white/8">
          <div className="flex items-center gap-1.5">
            <input ref={uploadRef} type="file" multiple className="hidden" onChange={handleUpload} />
            <button
              type="button"
              onClick={() => uploadRef.current?.click()}
              className="px-2.5 h-8 rounded-lg inline-flex items-center gap-1.5 text-xs font-medium bg-blue-600 text-white hover:bg-blue-500 transition-colors"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Upload</span>
            </button>
            <button
              type="button"
              onClick={() => setShowFolderInput((v) => !v)}
              className="px-2.5 h-8 rounded-lg inline-flex items-center gap-1.5 text-xs font-medium border border-slate-900/10 dark:border-white/10 hover:bg-slate-900/5 dark:hover:bg-white/5"
            >
              <FolderPlus className="w-3.5 h-3.5" />
              <span>New folder</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-500" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search files"
                className="h-8 pl-8 pr-3 rounded-lg text-xs bg-slate-900/5 dark:bg-white/[0.06] border border-slate-900/10 dark:border-white/10 outline-none w-44"
              />
            </div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'name' | 'date' | 'type')}
              className="h-8 px-2 rounded-lg text-xs bg-slate-900/5 dark:bg-white/[0.06] border border-slate-900/10 dark:border-white/10 outline-none"
            >
              <option value="date">Sort: Date</option>
              <option value="name">Sort: Name</option>
              <option value="type">Sort: Type</option>
            </select>
          </div>
        </div>

        {showFolderInput && (
          <div className="flex items-center gap-2 px-4 py-2 border-b border-slate-900/8 dark:border-white/8 bg-slate-900/[0.02]">
            <input
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              placeholder="Folder name"
              className="h-8 px-2.5 rounded-lg text-xs bg-white dark:bg-slate-900 border border-slate-900/12 dark:border-white/12 outline-none"
            />
            <button
              type="button"
              onClick={handleCreateFolder}
              className="px-3 h-8 rounded-lg bg-blue-600 text-white text-xs font-medium"
            >
              Create
            </button>
          </div>
        )}

        <div className="flex-1 overflow-y-auto">
          <table className="w-full text-left text-xs">
            <thead className="sticky top-0 bg-white/85 dark:bg-[#0D1320]/90 backdrop-blur border-b border-slate-900/8 dark:border-white/8 text-slate-500 dark:text-slate-400">
              <tr>
                <th className="py-2 px-4 font-medium">Name</th>
                <th className="py-2 px-3 font-medium">Category</th>
                <th className="py-2 px-3 font-medium text-right">Size</th>
                <th className="py-2 px-4 font-medium text-right">Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-900/5 dark:divide-white/5">
              {visibleFiles.map((file) => {
                const selected = activeFile?.id === file.id;
                return (
                  <tr
                    key={file.id}
                    onClick={() => setSelectedFileId(file.id)}
                    onDoubleClick={() => {
                      setRenamingId(file.id);
                      setRenameDraft(file.name);
                    }}
                    className={`cursor-pointer transition-colors ${
                      selected
                        ? 'bg-blue-600/10 dark:bg-blue-500/15'
                        : 'hover:bg-slate-900/[0.03] dark:hover:bg-white/[0.04]'
                    }`}
                  >
                    <td className="py-2.5 px-4 flex items-center gap-2.5 font-medium">
                      <FileIcon kind={file.kind} />
                      {renamingId === file.id ? (
                        <input
                          autoFocus
                          value={renameDraft}
                          onChange={(e) => setRenameDraft(e.target.value)}
                          onBlur={() => {
                            if (renameDraft.trim()) updateFile(file.id, { name: renameDraft.trim() });
                            setRenamingId(null);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              if (renameDraft.trim()) updateFile(file.id, { name: renameDraft.trim() });
                              setRenamingId(null);
                            }
                          }}
                          className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 border border-blue-500 outline-none text-xs"
                        />
                      ) : (
                        <span className="truncate max-w-[240px]">{file.name}</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400">{file.category}</td>
                    <td className="py-2.5 px-3 text-right tabular-nums text-slate-600 dark:text-slate-400">
                      {formatBytes(file.sizeBytes)}
                    </td>
                    <td className="py-2.5 px-4 text-right tabular-nums text-slate-600 dark:text-slate-400">
                      {file.updatedAt}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Preview & AI Analysis Panel */}
      <div className="hidden lg:flex w-[300px] shrink-0 border-l border-slate-900/8 dark:border-white/8 flex-col p-4 overflow-y-auto bg-slate-900/[0.015] dark:bg-white/[0.015]">
        {activeFile ? (
          <div className="space-y-4">
            <div>
              <div className="flex items-center gap-2">
                <FileIcon kind={activeFile.kind} />
                <h3 className="font-display text-sm font-semibold truncate">{activeFile.name}</h3>
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                {activeFile.category} · {formatBytes(activeFile.sizeBytes)} · {activeFile.drive}
              </div>
            </div>

            {activeFile.kind === 'image' && activeFile.mediaUrl && (
              <img
                src={activeFile.mediaUrl}
                alt={activeFile.name}
                referrerPolicy="no-referrer"
                className="w-full h-40 object-cover rounded-xl border border-slate-900/10 dark:border-white/10"
              />
            )}

            {activeFile.kind !== 'folder' && activeFile.kind !== 'image' && (
              <pre className="p-3 rounded-xl bg-slate-900/[0.04] dark:bg-black/25 text-[11px] font-mono leading-relaxed max-h-44 overflow-auto whitespace-pre-wrap">
                {activeFile.content.slice(0, 900)}
              </pre>
            )}

            {activeFile.kind !== 'folder' && (
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => void handleAnalyzeWithAI(activeFile)}
                  disabled={analyzing}
                  className="px-2.5 h-8 rounded-lg inline-flex items-center gap-1.5 text-xs font-medium bg-blue-600 hover:bg-blue-500 text-white disabled:opacity-50"
                >
                  {analyzing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                  <span>AI Summarize</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDownload(activeFile)}
                  className="px-2.5 h-8 rounded-lg inline-flex items-center gap-1 text-xs border border-slate-900/10 dark:border-white/10 hover:bg-slate-900/6 dark:hover:bg-white/8"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (activeFile.category === 'Legal' || activeFile.category === 'Finance') {
                      requestApproval({
                        actor: 'File Explorer',
                        title: `Delete protected file "${activeFile.name}"`,
                        description: 'Deletion of Legal or Finance documents requires authorization.',
                        riskLevel: 'high',
                      });
                    } else {
                      deleteFile(activeFile.id);
                    }
                  }}
                  title="Delete file"
                  className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-rose-500 hover:bg-rose-500/10 border border-slate-900/10 dark:border-white/10"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {activeFile.summary && (
              <div className="pt-3 border-t border-slate-900/8 dark:border-white/8 space-y-2">
                <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">AI Summary</div>
                <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">{activeFile.summary}</p>
                {activeFile.keyPoints && activeFile.keyPoints.length > 0 && (
                  <ul className="space-y-1 text-[11px] text-slate-600 dark:text-slate-400 list-disc pl-4">
                    {activeFile.keyPoints.map((kp, i) => (
                      <li key={i}>{kp}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="h-full flex items-center justify-center text-xs text-slate-500 dark:text-slate-400">
            Select a file to preview
          </div>
        )}
      </div>
    </div>
  );
};
