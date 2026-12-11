import { useState } from 'react';
import { BarChart3, Cpu, Clock, Zap, Activity } from 'lucide-react';
import { localProjects } from '../services/localProjects';

const BASELINE_STUDIOS = [
  { key: 'planner', name: 'Planner Studio' },
  { key: 'architect', name: 'Architect Studio' },
  { key: 'frontend', name: 'Frontend React Studio' },
  { key: 'backend_dev', name: 'Backend API Studio' },
  { key: 'reviewer', name: 'Reviewer Studio' },
  { key: 'testing', name: 'QA & Testing Studio' },
  { key: 'documentation', name: 'Docs Studio' },
];

const UsagePage = () => {
  const [runs] = useState(() => localProjects.getAllRunsSummary());

  const totalTokens = runs.reduce((sum, r) => sum + (Number(r.tokens_used) || 0), 0);
  const avgDuration =
    runs.length > 0
      ? (runs.reduce((sum, r) => sum + (Number(r.duration) || 0), 0) / runs.length).toFixed(1)
      : '0.0';

  const byStudio = BASELINE_STUDIOS.map((st) => {
    const studioRuns = runs.filter((r) => r.agent_type === st.key);
    const tokens = studioRuns.reduce((s, r) => s + (Number(r.tokens_used) || 0), 0);
    const avg =
      studioRuns.length > 0
        ? (studioRuns.reduce((s, r) => s + (Number(r.duration) || 0), 0) / studioRuns.length).toFixed(1)
        : '—';
    return {
      ...st,
      runs: studioRuns.length,
      tokens,
      avgLatency: avg === '—' ? '—' : `${avg}s`,
      share: totalTokens > 0 ? Math.max(4, Math.round((tokens / totalTokens) * 100)) : 0,
    };
  });

  const summary = [
    { label: 'Total Agent Runs', value: String(runs.length), icon: Activity, color: 'text-blue-600 bg-blue-50 border-blue-100' },
    { label: 'Tokens Processed', value: totalTokens.toLocaleString(), icon: Cpu, color: 'text-violet-600 bg-violet-50 border-violet-100' },
    { label: 'Avg Turnaround', value: `${avgDuration}s`, icon: Clock, color: 'text-emerald-600 bg-emerald-50 border-emerald-100' },
    { label: 'Active Studios', value: '15', icon: Zap, color: 'text-amber-600 bg-amber-50 border-amber-100' },
  ];

  return (
    <div className="min-h-full bg-white">
      <div className="hero-sky-wash border-b border-slate-200/70 px-6 py-8">
        <div className="max-w-5xl mx-auto">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-blue-200 text-xs font-medium text-blue-700 mb-2">
            <BarChart3 size={13} /> Telemetry &amp; Quotas
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Usage</h1>
          <p className="text-sm text-slate-500 mt-1">Live studio runs, token consumption, and latency across your workspaces.</p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto p-6 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {summary.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center gap-4 shadow-xs">
                <div className={`w-11 h-11 rounded-xl border flex items-center justify-center ${item.color}`}>
                  <Icon size={19} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-900">{item.value}</p>
                  <p className="text-xs text-slate-500 font-medium">{item.label}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
          <h2 className="text-base font-semibold text-slate-900 mb-4">Usage by Studio</h2>
          <div className="space-y-4">
            {byStudio.map((row) => (
              <div key={row.key} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-800">{row.name}</span>
                  <span className="text-slate-500">
                    {row.runs} runs · {row.tokens.toLocaleString()} tokens · {row.avgLatency} avg
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div className="h-full rounded-full bg-blue-600 transition-all" style={{ width: `${row.share}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UsagePage;
