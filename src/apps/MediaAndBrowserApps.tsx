import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  Globe,
  Loader2,
  Play,
  RotateCw,
  Search,
  Sparkles,
} from 'lucide-react';
import { useOS } from '../context/OSContext';
import { WALLPAPERS } from '../data/osData';
import { AppIcon3D } from '../components/AppIcon3D';

export const PhotosApp: React.FC = () => {
  const { files } = useOS();
  const gallery = [
    ...files
      .filter((f) => f.kind === 'image' && f.mediaUrl)
      .map((f) => ({ id: f.id, title: f.name, url: f.mediaUrl!, meta: `${f.category} · ${f.updatedAt}` })),
    ...WALLPAPERS.map((w) => ({ id: w.id, title: w.name, url: w.url, meta: w.description })),
  ];
  const [selected, setSelected] = useState(gallery[0]);

  return (
    <div className="h-full flex flex-col overflow-hidden">
      <div className="flex-1 min-h-0 flex">
        <div className="flex-1 p-5 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 gap-4 content-start">
          {gallery.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelected(item)}
              className={`group text-left rounded-xl overflow-hidden border transition-all ${
                selected?.id === item.id
                  ? 'border-blue-500 ring-2 ring-blue-500/30'
                  : 'border-slate-900/10 dark:border-white/10'
              }`}
            >
              <img
                src={item.url}
                alt={item.title}
                referrerPolicy="no-referrer"
                className="w-full h-36 object-cover transition-transform duration-200 group-hover:scale-[1.03]"
              />
              <div className="p-2.5 bg-white/70 dark:bg-white/[0.03]">
                <div className="text-xs font-semibold truncate">{item.title}</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{item.meta}</div>
              </div>
            </button>
          ))}
        </div>

        {selected && (
          <div className="hidden lg:flex w-80 shrink-0 border-l border-slate-900/8 dark:border-white/8 p-4 flex-col gap-3">
            <img
              src={selected.url}
              alt={selected.title}
              referrerPolicy="no-referrer"
              className="w-full aspect-[4/3] object-cover rounded-xl"
            />
            <div>
              <h3 className="font-display text-sm font-semibold">{selected.title}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{selected.meta}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export const VideosApp: React.FC = () => {
  const clips = [
    {
      id: 'vid-1',
      title: 'NEXUS Workspace Architecture Overview',
      duration: '04:18',
      thumb: '/src/assets/images/wallpaper_horizon_dark_1798005233241.jpg',
      description: 'Walkthrough of window snapping, virtual desktops, and multi-agent delegation.',
    },
    {
      id: 'vid-2',
      title: 'Executive Briefing — Q1 2027 Keynote',
      duration: '07:42',
      thumb: '/src/assets/images/media_architecture_photo_1798005234571.jpg',
      description: 'Campus pavilion showcase and strategic rollout milestones.',
    },
    {
      id: 'vid-3',
      title: 'Studio Environment Design Reel',
      duration: '03:05',
      thumb: '/src/assets/images/media_spatial_workspace_1798005234489.jpg',
      description: 'Minimalist spatial desk ergonomics and ambient daylight composition.',
    },
  ];
  const [active, setActive] = useState(clips[0]);

  return (
    <div className="h-full flex min-h-0">
      <div className="flex-1 p-5 flex flex-col gap-4 overflow-y-auto">
        <div className="relative rounded-2xl overflow-hidden aspect-video bg-slate-950">
          <img
            src={active.thumb}
            alt={active.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-6 text-white">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-white/20 backdrop-blur border border-white/30 flex items-center justify-center">
                <Play className="w-5 h-5 fill-white ml-0.5" />
              </div>
              <div>
                <h3 className="font-display text-lg font-semibold">{active.title}</h3>
                <p className="text-xs text-white/80 tabular-nums">{active.duration} · Ready for preview</p>
              </div>
            </div>
          </div>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-300">{active.description}</p>
      </div>

      <div className="w-72 shrink-0 border-l border-slate-900/8 dark:border-white/8 p-3 space-y-2 overflow-y-auto">
        {clips.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setActive(c)}
            className={`w-full text-left p-2 rounded-xl transition-colors ${
              active.id === c.id
                ? 'bg-blue-600/14'
                : 'hover:bg-slate-900/5 dark:hover:bg-white/5'
            }`}
          >
            <img
              src={c.thumb}
              alt={c.title}
              referrerPolicy="no-referrer"
              className="w-full h-24 object-cover rounded-lg mb-2"
            />
            <div className="text-xs font-semibold truncate">{c.title}</div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">{c.duration}</div>
          </button>
        ))}
      </div>
    </div>
  );
};

export const WebBrowserApp: React.FC = () => {
  const [urlInput, setUrlInput] = useState('nexus://research');
  const [query, setQuery] = useState('');
  const [brief, setBrief] = useState(
    'Use the research bar below to draft market dossiers, company comparisons, or technical briefs via Gemini. External sites can also be opened safely in a new tab.'
  );
  const [loading, setLoading] = useState(false);

  const handleResearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const target = (query || urlInput).trim();
    if (!target || loading) return;
    setLoading(true);
    try {
      const res = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: `Provide a crisp executive research brief on: ${target}`,
          systemInstruction: 'Act as a competitive intelligence analyst. Be accurate and clearly note when live browsing is unavailable.',
        }),
      });
      const data = await res.json();
      if (res.ok && data.text) setBrief(data.text);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center gap-2 px-3 py-2 border-b border-slate-900/8 dark:border-white/8 bg-slate-900/[0.02] dark:bg-white/[0.02]">
        <div className="flex items-center gap-1 text-slate-500">
          <ArrowLeft className="w-4 h-4" />
          <ArrowRight className="w-4 h-4 opacity-50" />
          <RotateCw className="w-3.5 h-3.5 ml-1" />
        </div>
        <div className="flex-1 flex items-center h-8 px-3 rounded-lg bg-slate-900/6 dark:bg-white/[0.06] text-xs gap-2">
          <Globe className="w-3.5 h-3.5 text-blue-500 shrink-0" />
          <input
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            className="flex-1 bg-transparent outline-none"
          />
        </div>
        <a
          href={`https://www.google.com/search?q=${encodeURIComponent(query || urlInput.replace('nexus://', ''))}`}
          target="_blank"
          rel="noreferrer"
          className="px-2.5 h-8 rounded-lg inline-flex items-center gap-1 text-xs border border-slate-900/10 dark:border-white/10 hover:bg-slate-900/6 dark:hover:bg-white/8"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          <span>Open web</span>
        </a>
      </div>

      <div className="flex-1 overflow-y-auto p-6 max-w-3xl mx-auto w-full space-y-6">
        <div className="text-center pt-4">
          <h2 className="font-display text-2xl font-semibold">Workspace Research Browser</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Generate quick research briefs powered by Gemini or launch external search safely.
          </p>
          <form onSubmit={handleResearch} className="mt-4 flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Research a company, technology, or market topic..."
                className="w-full h-10 pl-9 pr-3 rounded-xl bg-slate-900/5 dark:bg-white/[0.06] border border-slate-900/10 dark:border-white/10 text-sm outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-4 h-10 rounded-xl bg-blue-600 text-white text-xs font-medium inline-flex items-center gap-1.5"
            >
              {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              <span>Research</span>
            </button>
          </form>
        </div>

        <div className="rounded-xl border border-slate-900/10 dark:border-white/10 bg-white/60 dark:bg-white/[0.03] p-5 text-sm leading-relaxed whitespace-pre-wrap">
          {brief}
        </div>
      </div>
    </div>
  );
};

export const AppStoreApp: React.FC = () => {
  const { storeListings, toggleInstallListing, openApp } = useOS();
  const [cat, setCat] = useState<'All' | 'Apps' | 'Agents' | 'Integrations'>('All');
  const [search, setSearch] = useState('');

  const filtered = storeListings.filter((item) => {
    if (cat !== 'All' && item.category !== cat) return false;
    if (search && !item.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="h-full flex flex-col p-6 gap-5 overflow-y-auto">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold">Applications & Integration Store</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Install apps, agent instruction packs, and external connectors
          </p>
        </div>

        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search store..."
          className="h-9 px-3 rounded-lg text-xs bg-slate-900/5 dark:bg-white/[0.06] border border-slate-900/10 dark:border-white/10 outline-none w-48"
        />
      </div>

      <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-900/5 dark:bg-white/[0.06] w-fit">
        {(['All', 'Apps', 'Agents', 'Integrations'] as const).map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCat(c)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              cat === c
                ? 'bg-white dark:bg-white/14 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="flex items-start justify-between gap-4 p-4 rounded-xl border border-slate-900/10 dark:border-white/10 bg-white/60 dark:bg-white/[0.03]"
          >
            <div className="flex items-start gap-3 min-w-0">
              <AppIcon3D
                iconName={item.iconName}
                accentFrom={item.accentFrom}
                accentTo={item.accentTo}
                size="md"
              />
              <div className="min-w-0">
                <div className="font-display text-sm font-semibold">{item.name}</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {item.publisher} · {item.category}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                  {item.description}
                </p>
                {item.requiresCredentials && (
                  <p className="text-[11px] text-amber-600 dark:text-amber-400 mt-1">
                    {item.credentialLabel}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => toggleInstallListing(item.id)}
                className={`px-3 h-8 rounded-lg text-xs font-medium transition-colors ${
                  item.installed
                    ? 'border border-slate-900/12 dark:border-white/12 text-slate-700 dark:text-slate-200 hover:bg-slate-900/5'
                    : 'bg-blue-600 text-white hover:bg-blue-500'
                }`}
              >
                {item.installed ? 'Installed' : 'Install'}
              </button>
              {item.installed && item.appId && (
                <button
                  type="button"
                  onClick={() => openApp(item.appId!)}
                  className="text-[11px] text-blue-600 dark:text-blue-400 hover:underline"
                >
                  Open
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
