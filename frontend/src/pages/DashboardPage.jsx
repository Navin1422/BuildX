import { useEffect, useState, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Plus, Loader2, Code2, Clock, CheckCircle2, ArrowRight, ArrowUp,
  Sparkles, Store, Palette, Bot, FileText, Table2, Presentation,
  Workflow, MessageSquare, PhoneCall, Brain, Database, Search,
  Wand2, AudioLines, X
} from 'lucide-react';
import { projectApi } from '../services/api';
import useStore from '../store/useStore';

const CAPABILITY_GROUPS = [
  {
    title: 'BUILD',
    items: [
      { label: 'Apps & websites', icon: Code2, color: 'text-blue-600 bg-blue-50 border-blue-100', prompt: 'Build a full-stack web application with authentication and responsive UI' },
      { label: 'Design', icon: Palette, color: 'text-pink-600 bg-pink-50 border-pink-100', prompt: 'Design a clean aesthetic white component library and landing page' },
      { label: 'AI agents', icon: Bot, color: 'text-violet-600 bg-violet-50 border-violet-100', prompt: 'Create a multi-agent AI assistant with tool execution and memory' },
    ],
  },
  {
    title: 'CREATE',
    items: [
      { label: 'Docs', icon: FileText, color: 'text-sky-600 bg-sky-50 border-sky-100', prompt: 'Generate technical product specs and API documentation' },
      { label: 'Sheets', icon: Table2, color: 'text-emerald-600 bg-emerald-50 border-emerald-100', prompt: 'Build an interactive data table and spreadsheet analytics tool' },
      { label: 'Slides', icon: Presentation, color: 'text-amber-600 bg-amber-50 border-amber-100', prompt: 'Create a pitch deck and product architecture presentation builder' },
    ],
  },
  {
    title: 'CONNECT',
    items: [
      { label: 'Workflows', icon: Workflow, color: 'text-teal-600 bg-teal-50 border-teal-100', prompt: 'Orchestrate an automated CI/CD and agent workflow pipeline' },
      { label: 'WhatsApp', icon: MessageSquare, color: 'text-green-600 bg-green-50 border-green-100', prompt: 'Build a WhatsApp storefront and automated customer support bot' },
      { label: 'Voice agents', icon: PhoneCall, color: 'text-purple-600 bg-purple-50 border-purple-100', prompt: 'Design a real-time conversational voice agent with call routing' },
    ],
  },
  {
    title: 'INTELLIGENCE',
    items: [
      { label: 'Models', icon: Brain, color: 'text-indigo-600 bg-indigo-50 border-indigo-100', prompt: 'Configure multi-model LLM routing across OpenRouter endpoints' },
      { label: 'Data lakes', icon: Database, color: 'text-cyan-600 bg-cyan-50 border-cyan-100', prompt: 'Build a semantic vector memory and MongoDB analytics pipeline' },
      { label: 'Research', icon: Search, color: 'text-rose-600 bg-rose-50 border-rose-100', prompt: 'Create a deep research synthesis agent with citations' },
    ],
  },
];

const MARKETPLACE_STUDIOS = [
  { name: 'Planner Studio', category: 'Build', desc: 'Turns one-line prompts into structured PRDs, user stories, and milestones.', prompt: '/planner Generate a detailed PRD for ' },
  { name: 'Architect Studio', category: 'Intelligence', desc: 'Designs database schemas, API contracts, and system architecture decisions.', prompt: '/architect Design system architecture for ' },
  { name: 'Frontend React Studio', category: 'Build', desc: 'Generates Tailwind + React interfaces with live preview support.', prompt: '/frontend Build a modern React UI for ' },
  { name: 'Backend API Studio', category: 'Connect', desc: 'Scaffolds Django REST & WebSocket endpoints with JWT authentication.', prompt: '/backend Create REST APIs for ' },
  { name: 'QA & Testing Studio', category: 'Control', desc: 'Writes automated unit and integration tests for generated modules.', prompt: '/testing Write test suites for ' },
  { name: 'Docs & Memory Studio', category: 'Create', desc: 'Captures architectural rationale and semantic project memory.', prompt: '/docs Document the architecture for ' },
];

const SLASH_COMMANDS = [
  { cmd: '/workflow', label: 'Full Auto Workflow', desc: 'Run Planner → Architect → Build → Review' },
  { cmd: '/planner', label: 'Planner Studio', desc: 'Draft requirements & PRD' },
  { cmd: '/architect', label: 'Architect Studio', desc: 'Design system & schemas' },
  { cmd: '/frontend', label: 'Frontend Studio', desc: 'Build React & Tailwind UI' },
  { cmd: '/backend', label: 'Backend Studio', desc: 'Build Django REST & WebSockets' },
];

const DashboardPage = () => {
  const [projects, setProjects] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectDesc, setNewProjectDesc] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);

  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('capabilities');
  const promptRef = useRef(null);
  const workspacesRef = useRef(null);

  const user = useStore((state) => state.user);
  const setActiveProject = useStore((state) => state.setActiveProject);
  const promptInput = useStore((state) => state.composerPrompt);
  const setPromptInput = useStore((state) => state.setComposerPrompt);

  useEffect(() => {
    let active = true;
    projectApi
      .list()
      .then((res) => {
        if (active) setProjects(Array.isArray(res.data) ? res.data : []);
      })
      .catch((error) => console.error('Failed to fetch projects', error))
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handlePromptSubmit = async (e) => {
    e?.preventDefault();
    const trimmed = promptInput.trim();
    if (!trimmed || isCreating) return;

    const slashMatch = trimmed.match(/^\/(workflow|planner|architect|frontend|backend|testing|docs)\b\s*(.*)$/i);
    const agentMap = {
      workflow: 'workflow',
      planner: 'planner',
      architect: 'architect',
      frontend: 'frontend',
      backend: 'backend_dev',
      testing: 'testing',
      docs: 'documentation',
    };
    const initialAgent = slashMatch ? agentMap[slashMatch[1].toLowerCase()] || 'workflow' : 'workflow';
    const cleanPrompt = slashMatch ? slashMatch[2] || trimmed : trimmed;

    setIsCreating(true);
    try {
      const cleanName = cleanPrompt.slice(0, 48) || 'New Studio Project';
      const res = await projectApi.create({
        name: cleanName,
        description: cleanPrompt,
      });
      setProjects((prev) => [res.data, ...prev]);
      setActiveProject(res.data);
      setPromptInput('');
      navigate(`/project/${res.data.id}/workspace`, {
        state: { initialPrompt: cleanPrompt, initialAgent },
      });
    } catch (error) {
      console.error('Failed to launch project from prompt', error);
    } finally {
      setIsCreating(false);
    }
  };

  const handleEnhancePrompt = () => {
    if (!promptInput.trim()) {
      setPromptInput('Build a modern SaaS web app with aesthetic white UI, user authentication, and live analytics dashboard');
    } else if (!promptInput.includes('with')) {
      setPromptInput(`${promptInput.trim()} with clean UI, authentication, and structured API endpoints`);
    }
    promptRef.current?.focus();
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    if (!newProjectName.trim()) return;

    setIsCreating(true);
    try {
      const res = await projectApi.create({
        name: newProjectName,
        description: newProjectDesc,
      });
      setProjects((prev) => [res.data, ...prev]);
      setShowCreateModal(false);
      setNewProjectName('');
      setNewProjectDesc('');
      handleOpenProject(res.data);
    } catch (error) {
      console.error('Failed to create project', error);
    } finally {
      setIsCreating(false);
    }
  };

  const handleOpenProject = (project) => {
    setActiveProject(project);
    navigate(`/project/${project.id}`);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'planning':
        return 'text-blue-700 bg-blue-50 border-blue-200';
      case 'in_progress':
        return 'text-violet-700 bg-violet-50 border-violet-200';
      case 'review':
        return 'text-amber-700 bg-amber-50 border-amber-200';
      case 'deployed':
        return 'text-emerald-700 bg-emerald-50 border-emerald-200';
      default:
        return 'text-slate-600 bg-slate-100 border-slate-200';
    }
  };

  const showSlashMenu = promptInput.startsWith('/') && !promptInput.includes(' ');
  const firstName = user?.name?.split(' ')[0] || 'there';

  return (
    <div className="min-h-full bg-white">
      {/* ─── Hero Atmospheric Sky-to-White Band ─── */}
      <section className="hero-sky-wash pt-5 pb-10 px-6">
        <div className="max-w-5xl mx-auto">
          {/* Greeting */}
          <p className="text-[13px] font-medium text-slate-600 mb-8 flex items-center gap-1.5">
            <span>👋</span>
            <span>Good to see you,</span>
            <strong className="text-slate-900 font-semibold">{firstName}</strong>
          </p>

          {/* Hero Title & Badge */}
          <div className="text-center max-w-2xl mx-auto mb-7">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/80 border border-blue-200/70 text-[12px] font-medium text-blue-700 shadow-xs mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
              BuildX · one prompt, 15 studios
            </div>

            <h1 className="text-4xl sm:text-[42px] font-bold tracking-tight text-slate-900 leading-tight mb-3">
              What would you like to <span className="text-blue-600">build?</span>
            </h1>
            <p className="text-[15px] text-slate-500 max-w-lg mx-auto leading-relaxed">
              Apps, agents, models, workflows and more. One prompt brings the right studios together.
            </p>
          </div>

          {/* ─── Prompt Composer Card ─── */}
          <div className="max-w-2xl mx-auto relative">
            <form
              onSubmit={handlePromptSubmit}
              className="bg-white rounded-2xl border border-slate-200/90 shadow-[0_12px_40px_-10px_rgba(15,23,42,0.09)] p-4 transition-shadow focus-within:border-blue-300 focus-within:shadow-[0_14px_44px_-10px_rgba(37,99,235,0.14)]"
            >
              <textarea
                ref={promptRef}
                value={promptInput}
                onChange={(e) => setPromptInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handlePromptSubmit();
                  }
                }}
                rows={3}
                placeholder="Describe what to build — or type / for skills, plugins and studios"
                className="w-full resize-none bg-transparent text-[14px] text-slate-900 placeholder-slate-400 focus:outline-none leading-relaxed"
              />

              <div className="flex items-center justify-between pt-2 mt-1">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(true)}
                  title="New Project Modal"
                  className="w-8 h-8 rounded-full text-slate-500 hover:text-slate-900 hover:bg-slate-100 flex items-center justify-center transition-colors"
                >
                  <Plus size={18} />
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleEnhancePrompt}
                    title="Enhance prompt"
                    className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-600 hover:bg-indigo-100 flex items-center justify-center transition-colors"
                  >
                    <Wand2 size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPromptInput(promptInput || 'Create a multi-agent SaaS application with live preview');
                      promptRef.current?.focus();
                    }}
                    title="Quick voice/starter prompt"
                    className="w-8 h-8 rounded-full text-slate-500 hover:text-slate-900 hover:bg-slate-100 flex items-center justify-center transition-colors"
                  >
                    <AudioLines size={16} />
                  </button>
                  <button
                    type="submit"
                    disabled={!promptInput.trim() || isCreating}
                    title="Launch Studio"
                    className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                      promptInput.trim()
                        ? 'bg-zinc-900 hover:bg-zinc-800 text-white shadow-sm'
                        : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    {isCreating ? <Loader2 size={15} className="animate-spin" /> : <ArrowUp size={16} />}
                  </button>
                </div>
              </div>
            </form>

            {/* Slash Command Popover */}
            {showSlashMenu && (
              <div className="absolute left-0 right-0 top-full mt-2 bg-white rounded-xl border border-slate-200 shadow-lg p-1.5 z-30 animate-fade-in">
                {SLASH_COMMANDS.map((item) => (
                  <button
                    key={item.cmd}
                    type="button"
                    onClick={() => {
                      setPromptInput(`${item.cmd} `);
                      promptRef.current?.focus();
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-lg hover:bg-slate-50 text-left transition-colors"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                        {item.cmd}
                      </span>
                      <span className="text-sm font-medium text-slate-800">{item.label}</span>
                    </div>
                    <span className="text-xs text-slate-400">{item.desc}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ─── Capabilities & Marketplace Section ─── */}
      <section className="max-w-5xl mx-auto px-6 pb-10">
        {/* Tabs Header */}
        <div className="flex items-center justify-between border-b border-slate-200/80 pb-3 mb-6">
          <div className="flex items-center gap-5">
            <button
              onClick={() => setActiveTab('capabilities')}
              className={`flex items-center gap-1.5 text-[13px] font-semibold pb-3 -mb-[13px] border-b-2 transition-colors ${
                activeTab === 'capabilities'
                  ? 'border-blue-600 text-slate-900'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Sparkles size={14} className={activeTab === 'capabilities' ? 'text-blue-600' : 'text-slate-400'} />
              Capabilities
            </button>

            <button
              onClick={() => setActiveTab('marketplace')}
              className={`flex items-center gap-1.5 text-[13px] font-semibold pb-3 -mb-[13px] border-b-2 transition-colors ${
                activeTab === 'marketplace'
                  ? 'border-blue-600 text-slate-900'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Store size={14} className={activeTab === 'marketplace' ? 'text-blue-600' : 'text-slate-400'} />
              Marketplace
              <span className="px-1.5 py-0.5 text-[10px] font-medium rounded-full bg-slate-100 text-slate-500">
                1,000+
              </span>
            </button>
          </div>

          <Link
            to="/studios"
            className="text-[12px] font-medium text-blue-600 hover:text-blue-700 flex items-center gap-1 transition-colors"
          >
            All 15 studios <ArrowRight size={13} />
          </Link>
        </div>

        {/* Capabilities 4-Column Grid (matching screenshot) */}
        {activeTab === 'capabilities' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-slate-200/70">
            {CAPABILITY_GROUPS.map((group) => (
              <div key={group.title} className="py-2 md:px-5 first:md:pl-0 last:md:pr-0">
                <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 mb-4">
                  {group.title}
                </p>
                <div className="grid grid-cols-3 lg:grid-cols-2 gap-3">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => {
                          setPromptInput(item.prompt);
                          promptRef.current?.focus();
                        }}
                        className="group flex flex-col items-center text-center p-2.5 rounded-xl hover:bg-slate-50 transition-all"
                      >
                        <div
                          className={`w-10 h-10 rounded-xl border flex items-center justify-center mb-2 transition-transform group-hover:scale-105 ${item.color}`}
                        >
                          <Icon size={18} strokeWidth={1.85} />
                        </div>
                        <span className="text-[12px] font-medium text-slate-700 group-hover:text-slate-900 leading-tight">
                          {item.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-fade-in">
            {MARKETPLACE_STUDIOS.map((studio) => (
              <div
                key={studio.name}
                className="bg-white rounded-2xl border border-slate-200 p-5 hover:border-blue-300 hover:shadow-sm transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-100">
                      {studio.category}
                    </span>
                  </div>
                  <h3 className="text-[15px] font-semibold text-slate-900 mb-1.5">{studio.name}</h3>
                  <p className="text-xs text-slate-500 leading-relaxed mb-4">{studio.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setPromptInput(studio.prompt);
                    promptRef.current?.focus();
                  }}
                  className="text-xs font-medium text-blue-600 hover:text-blue-700 flex items-center gap-1"
                >
                  Use studio <ArrowRight size={13} />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ─── Recent Workspaces / Projects ─── */}
      <section ref={workspacesRef} className="max-w-5xl mx-auto px-6 pb-14 pt-4 border-t border-slate-100">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 tracking-tight">Your Workspaces</h2>
            <p className="text-xs text-slate-500">Open an existing project or launch a new AI engineering workspace</p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-zinc-900 hover:bg-zinc-800 text-white px-3.5 py-2 rounded-xl text-xs font-medium transition-colors flex items-center gap-1.5 shadow-xs"
          >
            <Plus size={15} />
            New Project
          </button>
        </div>

        {isLoading ? (
          <div className="py-12 flex items-center justify-center">
            <Loader2 size={24} className="text-blue-600 animate-spin" />
          </div>
        ) : projects.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 p-10 text-center">
            <p className="text-sm font-medium text-slate-700 mb-1">No workspaces yet</p>
            <p className="text-xs text-slate-500 mb-4">
              Describe what you want to build in the prompt bar above or create a blank project.
            </p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="bg-white border border-slate-200 hover:border-slate-300 text-slate-800 px-4 py-2 rounded-xl text-xs font-medium transition-colors inline-flex items-center gap-1.5"
            >
              <Plus size={14} />
              Create Project
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {projects.map((project) => (
              <div
                key={project.id}
                onClick={() => handleOpenProject(project)}
                className="bg-white rounded-2xl p-5 border border-slate-200 hover:border-blue-300 hover:shadow-md transition-all cursor-pointer group flex flex-col min-h-[168px]"
              >
                <div className="flex justify-between items-start mb-3">
                  <span
                    className={`px-2 py-0.5 rounded-full border text-[10px] font-semibold uppercase tracking-wider ${getStatusColor(project.status)}`}
                  >
                    {project.status.replace('_', ' ')}
                  </span>
                  <ArrowRight
                    size={16}
                    className="text-slate-300 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all"
                  />
                </div>

                <h3 className="text-[15px] font-semibold text-slate-900 mb-1.5 line-clamp-1 group-hover:text-blue-600 transition-colors">
                  {project.name}
                </h3>

                <p className="text-slate-500 text-xs line-clamp-2 mb-4 flex-1 leading-relaxed">
                  {project.description || 'No description provided.'}
                </p>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400 font-medium">
                  <div className="flex items-center gap-1.5">
                    <Clock size={12} />
                    <span>{new Date(project.created_at).toLocaleDateString()}</span>
                  </div>
                  {project.status === 'deployed' && (
                    <div className="flex items-center gap-1 text-emerald-600">
                      <CheckCircle2 size={12} />
                      <span>Active</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ─── Create Project Modal ─── */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/20 backdrop-blur-[2px]">
          <div className="bg-white w-full max-w-md rounded-2xl p-6 border border-slate-200 shadow-xl animate-fade-in">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold text-slate-900">Create New Workspace</h2>
              <button
                onClick={() => setShowCreateModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleCreateProject} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Project Name</label>
                <input
                  type="text"
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-blue-500 transition-all"
                  placeholder="e.g. Acme CRM"
                  autoFocus
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Description (Optional)</label>
                <textarea
                  value={newProjectDesc}
                  onChange={(e) => setNewProjectDesc(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-blue-500 transition-all resize-none h-24"
                  placeholder="A brief description of what you want to build..."
                />
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 px-4 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreating || !newProjectName.trim()}
                  className="flex-1 bg-zinc-900 hover:bg-zinc-800 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isCreating ? <Loader2 size={16} className="animate-spin" /> : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardPage;
