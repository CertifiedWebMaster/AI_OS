import React, { useState } from 'react';
import { Loader2, Plus, Sparkles } from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
  CartesianGrid,
} from 'recharts';
import { useOS } from '../context/OSContext';

const REVENUE_DATA = [
  { month: 'Jul', mrr: 84200, expenses: 61400 },
  { month: 'Aug', mrr: 91500, expenses: 63900 },
  { month: 'Sep', mrr: 98800, expenses: 66200 },
  { month: 'Oct', mrr: 107400, expenses: 69500 },
  { month: 'Nov', mrr: 118900, expenses: 72100 },
  { month: 'Dec', mrr: 129600, expenses: 74800 },
];

export const BusinessManagerApp: React.FC = () => {
  const { projects, contacts, invoices, approvals, openApp } = useOS();
  const pipeline = contacts.reduce((sum, c) => sum + c.dealValue, 0);
  const paidRevenue = invoices.filter((i) => i.status === 'paid').reduce((s, i) => s + i.amount, 0);
  const pendingCount = approvals.filter((a) => a.status === 'pending').length;

  return (
    <div className="h-full overflow-y-auto p-6 space-y-6">
      <div>
        <h2 className="font-display text-lg font-semibold">Executive Business Overview</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Live snapshot aggregated from CRM, Projects, Financial Center, and Security Center
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 border-b border-slate-900/8 dark:border-white/8 pb-5">
        <div>
          <div className="text-xs text-slate-500 dark:text-slate-400">CRM Pipeline</div>
          <div className="text-2xl font-display font-semibold tabular-nums mt-1">
            ${pipeline.toLocaleString()}
          </div>
        </div>
        <div>
          <div className="text-xs text-slate-500 dark:text-slate-400">Paid Invoices</div>
          <div className="text-2xl font-display font-semibold tabular-nums mt-1">
            ${paidRevenue.toLocaleString()}
          </div>
        </div>
        <div>
          <div className="text-xs text-slate-500 dark:text-slate-400">Active Projects</div>
          <div className="text-2xl font-display font-semibold tabular-nums mt-1">
            {projects.filter((p) => p.status !== 'completed').length}
          </div>
        </div>
        <div>
          <div className="text-xs text-slate-500 dark:text-slate-400">Pending Approvals</div>
          <div className="text-2xl font-display font-semibold tabular-nums mt-1">{pendingCount}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { title: 'CRM Pipeline', desc: 'Review deals and move accounts through stages.', app: 'crm' as const },
          { title: 'Financial Center', desc: 'Draft invoices and review revenue trends.', app: 'financial-center' as const },
          { title: 'Marketing Studio', desc: 'Launch campaigns and draft ad variations.', app: 'marketing-studio' as const },
        ].map((card) => (
          <button
            key={card.app}
            type="button"
            onClick={() => openApp(card.app)}
            className="text-left p-4 rounded-xl border border-slate-900/10 dark:border-white/10 hover:bg-slate-900/[0.04] dark:hover:bg-white/[0.05] transition-colors"
          >
            <div className="font-display text-sm font-semibold">{card.title}</div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{card.desc}</p>
          </button>
        ))}
      </div>
    </div>
  );
};

export const CrmApp: React.FC = () => {
  const { contacts, addContact, updateContact } = useOS();
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [value, setValue] = useState('25000');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !company.trim()) return;
    addContact({
      name: name.trim(),
      company: company.trim(),
      email: `${name.toLowerCase().replace(/\s+/g, '.')}@example.com`,
      stage: 'Lead',
      dealValue: Number(value) || 10000,
      lastTouch: new Date().toISOString().slice(0, 10),
    });
    setName('');
    setCompany('');
  };

  return (
    <div className="h-full overflow-y-auto p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold">CRM Pipeline</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Manage leads, qualification stages, and deal values
          </p>
        </div>
        <form onSubmit={handleAdd} className="flex flex-wrap items-center gap-2">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Contact name"
            className="h-8 px-2.5 rounded-lg text-xs bg-slate-900/5 dark:bg-white/[0.06] border border-slate-900/10 dark:border-white/10 outline-none w-36"
          />
          <input
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Company"
            className="h-8 px-2.5 rounded-lg text-xs bg-slate-900/5 dark:bg-white/[0.06] border border-slate-900/10 dark:border-white/10 outline-none w-36"
          />
          <input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Deal $"
            className="h-8 px-2.5 rounded-lg text-xs bg-slate-900/5 dark:bg-white/[0.06] border border-slate-900/10 dark:border-white/10 outline-none w-24 tabular-nums"
          />
          <button type="submit" className="h-8 px-3 rounded-lg bg-blue-600 text-white text-xs font-medium inline-flex items-center gap-1">
            <Plus className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
        </form>
      </div>

      <table className="w-full text-left text-xs">
        <thead className="border-b border-slate-900/8 dark:border-white/8 text-slate-500 dark:text-slate-400">
          <tr>
            <th className="py-2 pr-3 font-medium">Contact</th>
            <th className="py-2 px-3 font-medium">Company</th>
            <th className="py-2 px-3 font-medium">Stage</th>
            <th className="py-2 px-3 font-medium text-right">Deal Value</th>
            <th className="py-2 pl-3 font-medium text-right">Last Touch</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-900/6 dark:divide-white/6">
          {contacts.map((c) => (
            <tr key={c.id}>
              <td className="py-3 pr-3 font-medium">
                {c.name}
                <div className="text-[11px] text-slate-500 dark:text-slate-400 font-normal">{c.email}</div>
              </td>
              <td className="py-3 px-3">{c.company}</td>
              <td className="py-3 px-3">
                <select
                  value={c.stage}
                  onChange={(e) => updateContact(c.id, { stage: e.target.value as typeof c.stage })}
                  className="h-7 px-2 rounded-md text-[11px] bg-slate-900/5 dark:bg-white/[0.06] border border-slate-900/10 dark:border-white/10 outline-none"
                >
                  <option>Lead</option>
                  <option>Qualified</option>
                  <option>Proposal</option>
                  <option>Closed Won</option>
                </select>
              </td>
              <td className="py-3 px-3 text-right tabular-nums font-medium">
                ${c.dealValue.toLocaleString()}
              </td>
              <td className="py-3 pl-3 text-right tabular-nums text-slate-500 dark:text-slate-400">
                {c.lastTouch}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export const MarketingStudioApp: React.FC = () => {
  const { campaigns, addCampaign } = useOS();
  const [title, setTitle] = useState('');
  const [channel, setChannel] = useState('LinkedIn & Search');
  const [loading, setLoading] = useState(false);

  const generateCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || loading) return;
    setLoading(true);
    try {
      const res = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: `Write 3 concise, high-converting ad copy variants for a campaign titled "${title}" on ${channel}.`,
          systemInstruction: 'You are a crisp B2B brand copywriter. Avoid hype and clichés.',
        }),
      });
      const data = await res.json();
      addCampaign({
        title: title.trim(),
        channel,
        status: 'draft',
        budget: 18000,
        copy: data.text || 'Draft generated.',
      });
      setTitle('');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-full overflow-y-auto p-6 space-y-6">
      <div>
        <h2 className="font-display text-lg font-semibold">Marketing Studio</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Plan campaigns and draft multi-channel ads with Gemini
        </p>
      </div>

      <form onSubmit={generateCampaign} className="flex flex-wrap gap-2">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Campaign topic (e.g. Enterprise Security Launch)"
          className="flex-1 min-w-[220px] h-9 px-3 rounded-lg text-xs bg-slate-900/5 dark:bg-white/[0.06] border border-slate-900/10 dark:border-white/10 outline-none"
        />
        <select
          value={channel}
          onChange={(e) => setChannel(e.target.value)}
          className="h-9 px-3 rounded-lg text-xs bg-slate-900/5 dark:bg-white/[0.06] border border-slate-900/10 dark:border-white/10 outline-none"
        >
          <option>LinkedIn & Search</option>
          <option>Email Sequence</option>
          <option>Executive Event</option>
        </select>
        <button
          type="submit"
          disabled={loading || !title.trim()}
          className="px-4 h-9 rounded-lg bg-blue-600 text-white text-xs font-medium inline-flex items-center gap-1.5 disabled:opacity-40"
        >
          {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
          <span>Generate ads</span>
        </button>
      </form>

      <div className="space-y-4">
        {campaigns.map((camp) => (
          <div
            key={camp.id}
            className="p-4 rounded-xl border border-slate-900/10 dark:border-white/10 bg-white/55 dark:bg-white/[0.03]"
          >
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="font-display text-sm font-semibold">{camp.title}</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                {camp.channel} · ${camp.budget.toLocaleString()} · {camp.status}
              </div>
            </div>
            <p className="text-xs leading-relaxed whitespace-pre-wrap text-slate-700 dark:text-slate-300">
              {camp.copy}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export const FinancialCenterApp: React.FC = () => {
  const { invoices, addInvoice, requestApproval } = useOS();
  const [client, setClient] = useState('');
  const [amount, setAmount] = useState('12500');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!client.trim()) return;
    addInvoice({
      number: `INV-2026-${Math.floor(1050 + Math.random() * 900)}`,
      client: client.trim(),
      amount: Number(amount) || 0,
      status: 'draft',
      dueDate: '2027-01-31',
      description: 'Consulting & workspace services',
    });
    setClient('');
  };

  return (
    <div className="h-full overflow-y-auto p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold">Financial Center</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Track monthly cashflow and draft invoices with approval gates
          </p>
        </div>
        <form onSubmit={handleCreate} className="flex items-center gap-2">
          <input
            value={client}
            onChange={(e) => setClient(e.target.value)}
            placeholder="Client name"
            className="h-8 px-2.5 rounded-lg text-xs bg-slate-900/5 dark:bg-white/[0.06] border border-slate-900/10 dark:border-white/10 outline-none w-36"
          />
          <input
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Amount"
            className="h-8 px-2.5 rounded-lg text-xs bg-slate-900/5 dark:bg-white/[0.06] border border-slate-900/10 dark:border-white/10 outline-none w-24 tabular-nums"
          />
          <button type="submit" className="h-8 px-3 rounded-lg bg-blue-600 text-white text-xs font-medium">
            Draft invoice
          </button>
        </form>
      </div>

      <div className="h-52 w-full rounded-xl border border-slate-900/10 dark:border-white/10 p-4">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={REVENUE_DATA}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.16)" />
            <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94A3B8' }} />
            <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} />
            <Tooltip />
            <Area type="monotone" dataKey="mrr" stroke="#2563EB" fill="#2563EB" fillOpacity={0.18} />
            <Area type="monotone" dataKey="expenses" stroke="#64748B" fill="#64748B" fillOpacity={0.12} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <table className="w-full text-left text-xs">
        <thead className="border-b border-slate-900/8 dark:border-white/8 text-slate-500 dark:text-slate-400">
          <tr>
            <th className="py-2 pr-3 font-medium">Invoice</th>
            <th className="py-2 px-3 font-medium">Client</th>
            <th className="py-2 px-3 font-medium">Status</th>
            <th className="py-2 px-3 font-medium text-right">Amount</th>
            <th className="py-2 pl-3 font-medium text-right">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-900/6 dark:divide-white/6">
          {invoices.map((inv) => (
            <tr key={inv.id}>
              <td className="py-3 pr-3 font-mono tabular-nums">{inv.number}</td>
              <td className="py-3 px-3 font-medium">{inv.client}</td>
              <td className="py-3 px-3 capitalize text-slate-600 dark:text-slate-300">
                {inv.status.replace('_', ' ')}
              </td>
              <td className="py-3 px-3 text-right tabular-nums font-medium">
                ${inv.amount.toLocaleString()}
              </td>
              <td className="py-3 pl-3 text-right">
                {inv.status === 'draft' && (
                  <button
                    type="button"
                    onClick={() =>
                      requestApproval({
                        actor: 'Financial Center',
                        title: `Send ${inv.number} ($${inv.amount.toLocaleString()}) to ${inv.client}`,
                        description: inv.description,
                        riskLevel: 'high',
                        actionType: 'financial',
                      })
                    }
                    className="text-blue-600 dark:text-blue-400 hover:underline font-medium"
                  >
                    Request send
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export const AnalyticsDashboardApp: React.FC = () => {
  const { contacts, agents } = useOS();
  const stageData = ['Lead', 'Qualified', 'Proposal', 'Closed Won'].map((stage) => ({
    stage,
    value: contacts.filter((c) => c.stage === stage).reduce((s, c) => s + c.dealValue, 0),
  }));

  return (
    <div className="h-full overflow-y-auto p-6 space-y-6">
      <div>
        <h2 className="font-display text-lg font-semibold">Analytics Dashboard</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Pipeline value by stage and revenue trajectory across the workspace
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-xl border border-slate-900/10 dark:border-white/10 p-4">
          <div className="text-xs font-semibold mb-3">Revenue vs Expenses (USD)</div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={REVENUE_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.16)" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94A3B8' }} />
                <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} />
                <Tooltip />
                <Area type="monotone" dataKey="mrr" stroke="#2563EB" fill="#2563EB" fillOpacity={0.2} />
                <Area type="monotone" dataKey="expenses" stroke="#94A3B8" fill="#94A3B8" fillOpacity={0.14} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-900/10 dark:border-white/10 p-4">
          <div className="text-xs font-semibold mb-3">CRM Pipeline by Stage (USD)</div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stageData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.16)" />
                <XAxis dataKey="stage" tick={{ fontSize: 11, fill: '#94A3B8' }} />
                <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} />
                <Tooltip />
                <Bar dataKey="value" fill="#0EA5E9" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="text-xs text-slate-500 dark:text-slate-400">
        Workforce coverage: {agents.length} specialized agents ready · {agents.reduce((s, a) => s + a.tasks.length, 0)} delegated tasks logged.
      </div>
    </div>
  );
};
