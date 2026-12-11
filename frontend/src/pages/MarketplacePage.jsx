import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Store, Search, ArrowRight, Sparkles, Check } from 'lucide-react';
import useStore from '../store/useStore';

const MARKETPLACE_ITEMS = [
  { id: 'planner', name: 'Planner Studio', category: 'Build', tag: 'Core Agent', desc: 'Transforms one-line prompts into PRDs, milestones, and user stories.', prompt: '/planner Generate a full PRD for ' },
  { id: 'architect', name: 'Architect Studio', category: 'Intelligence', tag: 'System Design', desc: 'Designs schemas, service boundaries, and architectural decisions.', prompt: '/architect Design system architecture for ' },
  { id: 'frontend', name: 'Frontend React Studio', category: 'Build', tag: 'UI Generator', desc: 'Scaffolds responsive Tailwind CSS + React components with live preview.', prompt: '/frontend Build a clean aesthetic white UI for ' },
  { id: 'backend', name: 'Django API Studio', category: 'Connect', tag: 'Backend', desc: 'Generates REST APIs, JWT auth, Celery workers, and WebSocket consumers.', prompt: '/backend Build REST & WebSocket APIs for ' },
  { id: 'testing', name: 'QA & Testing Studio', category: 'Control', tag: 'Verification', desc: 'Writes pytest & Playwright suites and validates edge cases.', prompt: '/testing Write automated test suites for ' },
  { id: 'docs', name: 'Docs & Memory Studio', category: 'Create', tag: 'Knowledge', desc: 'Documents APIs and persists architectural context into semantic memory.', prompt: '/docs Generate technical docs for ' },
  { id: 'whatsapp', name: 'WhatsApp Storefront Kit', category: 'Connect', tag: 'Template', desc: 'Ready-to-deploy conversational commerce and order status bot.', prompt: 'Build a WhatsApp storefront bot with catalog and order tracking' },
  { id: 'datalake', name: 'Vector & Data Lake Connector', category: 'Intelligence', tag: 'MCP Plugin', desc: 'Semantic embeddings search across project files and MongoDB collections.', prompt: 'Set up semantic search and vector memory indexing' },
  { id: 'voice', name: 'Voice Support Agent', category: 'Connect', tag: 'Realtime', desc: 'Low-latency voice assistant workflow with escalation rules.', prompt: 'Create a customer support voice agent with call routing' },
];

const CATEGORIES = ['All', 'Build', 'Create', 'Connect', 'Intelligence', 'Control'];

const MarketplacePage = () => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [installedIds, setInstalledIds] = useState(['planner', 'architect', 'frontend']);

  const navigate = useNavigate();
  const setComposerPrompt = useStore((s) => s.setComposerPrompt);

  const filtered = MARKETPLACE_ITEMS.filter((item) => {
    const matchesCat = category === 'All' || item.category === category;
    const matchesSearch =
      !search.trim() ||
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.desc.toLowerCase().includes(search.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const handleUseStudio = (item) => {
    setComposerPrompt(item.prompt);
    navigate('/');
  };

  const toggleInstall = (id) => {
    setInstalledIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <div className="min-h-full bg-white">
      <div className="hero-sky-wash border-b border-slate-200/70 px-6 py-8">
        <div className="max-w-5xl mx-auto">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-blue-200 text-xs font-medium text-blue-700 mb-2">
            <Store size={13} /> AI Marketplace · 1,000+ Capabilities
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">AI Marketplace</h1>
          <p className="text-sm text-slate-500 mt-1">
            Discover pre-built agents, studios, MCP connectors, and workflow templates.
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto p-6 space-y-6">
        <div className="flex flex-col sm:flex-row gap-3 justify-between items-stretch sm:items-center">
          <div className="relative flex-1 max-w-md">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search agents, studios, and plugins..."
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-blue-500"
            />
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  category === cat
                    ? 'bg-blue-50 text-blue-700 border border-blue-200'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((item) => {
            const isInstalled = installedIds.includes(item.id);
            return (
              <div key={item.id} className="bg-white rounded-2xl border border-slate-200 p-5 hover:border-blue-300 hover:shadow-sm transition-all flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-blue-50 text-blue-700 border border-blue-100">
                      {item.category}
                    </span>
                    <span className="text-[11px] font-medium text-slate-400">{item.tag}</span>
                  </div>
                  <h3 className="text-[15px] font-semibold text-slate-900 mb-1.5 flex items-center gap-1.5">
                    <Sparkles size={14} className="text-blue-600" />
                    {item.name}
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed mb-5">{item.desc}</p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                  <button
                    onClick={() => toggleInstall(item.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1 transition-colors ${
                      isInstalled
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {isInstalled ? <><Check size={12} /> Enabled</> : 'Enable'}
                  </button>
                  <button
                    onClick={() => handleUseStudio(item)}
                    className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
                  >
                    Use in Orchestrator <ArrowRight size={13} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default MarketplacePage;
