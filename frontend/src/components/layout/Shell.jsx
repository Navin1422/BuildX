import { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Home, Briefcase, Inbox, BarChart3, BrainCircuit, Store, LayoutGrid,
  KeyRound, Users, ShieldCheck, Settings, ChevronLeft, ChevronRight,
  FolderKanban, Link2, LogOut, Sparkles, TerminalSquare, FileText,
  Workflow, Compass
} from 'lucide-react';
import useStore from '../../store/useStore';
import BrandLogo from '../BrandLogo';

const Shell = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [devMode, setDevMode] = useState(false);

  const { user, activeProject, logout, setComposerPrompt } = useStore();

  const projectMatch = location.pathname.match(/\/project\/([^/]+)/);
  const currentProjectId = projectMatch ? projectMatch[1] : activeProject?.id || null;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isRouteActive = (path) =>
    path === '/'
      ? location.pathname === '/' || location.pathname === '/orchestrator'
      : location.pathname === path || location.pathname.startsWith(`${path}/`);

  const railTopItems = [
    { id: 'home', label: 'Home', icon: Home, to: '/', active: isRouteActive('/') },
    { id: 'work', label: 'Work', icon: Briefcase, to: '/workspaces', active: isRouteActive('/workspaces') || location.pathname.startsWith('/project') },
    { id: 'inbox', label: 'Inbox', icon: Inbox, to: '/inbox', active: isRouteActive('/inbox') },
    { id: 'usage', label: 'Usage', icon: BarChart3, to: '/usage', active: isRouteActive('/usage') },
    { id: 'memory', label: 'Memory', icon: BrainCircuit, to: currentProjectId ? `/project/${currentProjectId}/memory` : '/memory', active: location.pathname.includes('/memory') },
    { id: 'marketplace', label: 'Marketplace', icon: Store, to: '/marketplace', active: isRouteActive('/marketplace') },
    { id: 'studios', label: 'Studios', icon: LayoutGrid, to: '/studios', active: isRouteActive('/studios') },
  ];

  const railBottomItems = [
    { id: 'keys', label: 'Key Config', icon: KeyRound, to: '/keys', active: isRouteActive('/keys') },
    { id: 'people', label: 'People', icon: Users, to: '/people', active: isRouteActive('/people') },
    { id: 'control', label: 'Control', icon: ShieldCheck, to: '/control', active: isRouteActive('/control') },
    { id: 'settings', label: 'Settings', icon: Settings, to: '/settings', active: isRouteActive('/settings') },
  ];

  const pinnedTemplates = [
    { label: 'SaaS Starter App', icon: LayoutGrid, prompt: 'Build a full-stack SaaS dashboard with auth and analytics' },
    { label: 'Weekly Planning', icon: Workflow, prompt: 'Create a weekly planning agent workflow with task prioritization' },
    { label: 'API Orchestrator', icon: TerminalSquare, prompt: 'Design a REST & WebSocket API backend with rate limiting' },
    { label: 'Report Rules', icon: FileText, prompt: 'Build an automated reporting pipeline and markdown documentation' },
    { label: 'Storefront UI', icon: Store, prompt: 'Create a modern storefront UI with cart and checkout flow' },
    { label: 'Explore Studios', icon: Compass, prompt: 'Plan an AI multi-agent system architecture from scratch' },
  ];

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-white text-slate-900">
      {/* ─── Far-left Narrow Icon Rail ─── */}
      <aside className="w-[68px] shrink-0 bg-white border-r border-slate-200/80 flex flex-col items-center py-3 justify-between z-30">
        <div className="flex flex-col items-center w-full gap-1 px-1.5">
          <Link
            to="/"
            className="w-10 h-10 rounded-xl flex items-center justify-center mb-2 hover:bg-slate-50 transition-colors"
            title="Navin · BuildX Orchestrator"
          >
            <BrandLogo size={32} />
          </Link>

          {railTopItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.id}
                to={item.to}
                className={`w-full flex flex-col items-center justify-center py-1.5 px-1 rounded-xl transition-all text-[10px] font-medium gap-0.5 ${
                  item.active
                    ? 'bg-blue-50/90 text-blue-600 border border-blue-200/70 shadow-[0_1px_2px_rgba(37,99,235,0.06)]'
                    : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100/70 border border-transparent'
                }`}
              >
                <Icon size={17} strokeWidth={item.active ? 2.1 : 1.75} />
                <span className="truncate max-w-full leading-tight">{item.label}</span>
              </Link>
            );
          })}
        </div>

        <div className="flex flex-col items-center w-full gap-1 px-1.5 pt-2 border-t border-slate-100">
          {railBottomItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.id}
                to={item.to}
                className={`w-full flex flex-col items-center justify-center py-1.5 px-1 rounded-xl transition-all text-[10px] font-medium gap-0.5 ${
                  item.active
                    ? 'bg-blue-50/90 text-blue-600 border border-blue-200/70'
                    : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100/70 border border-transparent'
                }`}
              >
                <Icon size={16} strokeWidth={item.active ? 2.1 : 1.75} />
                <span className="truncate max-w-full leading-tight">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </aside>

      {/* ─── Secondary Workspace Sidebar ─── */}
      {sidebarOpen && (
        <aside className="w-[228px] shrink-0 bg-[#fcfcfd] border-r border-slate-200/80 flex flex-col z-20">
          <div className="h-14 px-4 flex items-center justify-between border-b border-slate-200/70 shrink-0">
            <Link to="/" className="font-semibold text-[17px] tracking-tight text-slate-900">
              BuildX
            </Link>
            <button
              onClick={() => setSidebarOpen(false)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              title="Collapse sidebar"
            >
              <ChevronLeft size={15} />
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
            {/* PERSONAL WORKSPACE */}
            <div>
              <p className="px-2.5 mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Personal Workspace
              </p>
              <div className="space-y-0.5">
                <SidebarLink to="/" icon={Home} label="Overview" active={isRouteActive('/')} />
                <SidebarLink
                  to="/workspaces"
                  icon={FolderKanban}
                  label="Workspaces"
                  active={isRouteActive('/workspaces') || location.pathname.startsWith('/project')}
                />
              </div>
            </div>

            {/* ACTIVE PROJECT SHORTCUTS */}
            {currentProjectId && (
              <div>
                <p className="px-2.5 mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  {activeProject?.name || 'Active Project'}
                </p>
                <div className="space-y-0.5">
                  <SidebarLink
                    to={`/project/${currentProjectId}`}
                    icon={FolderKanban}
                    label="Project Overview"
                    active={location.pathname === `/project/${currentProjectId}`}
                  />
                  <SidebarLink
                    to={`/project/${currentProjectId}/workspace`}
                    icon={TerminalSquare}
                    label="Agent Workspace"
                    active={location.pathname.includes('/workspace')}
                  />
                  <SidebarLink
                    to={`/project/${currentProjectId}/memory`}
                    icon={BrainCircuit}
                    label="Memory & Decisions"
                    active={location.pathname.includes('/memory')}
                  />
                </div>
              </div>
            )}

            {/* PINNED FOR YOU */}
            <div>
              <p className="px-2.5 mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Pinned For You
              </p>
              <div className="space-y-0.5">
                {pinnedTemplates.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.label}
                      onClick={() => {
                        setComposerPrompt(item.prompt);
                        navigate('/');
                      }}
                      className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-[13px] text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 transition-colors text-left"
                    >
                      <Icon size={15} className="text-slate-400 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* KNOWLEDGE & TRUST */}
            <div>
              <p className="px-2.5 mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Knowledge &amp; Trust
              </p>
              <div className="space-y-0.5">
                <SidebarLink
                  to={currentProjectId ? `/project/${currentProjectId}/memory` : '/memory'}
                  icon={BrainCircuit}
                  label="Personal memory"
                  active={location.pathname.includes('/memory')}
                />
                <SidebarLink
                  to="/connections"
                  icon={Link2}
                  label="Connections"
                  active={isRouteActive('/connections')}
                />
              </div>
            </div>

            {/* CONFIGURATION */}
            <div>
              <p className="px-2.5 mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Configuration
              </p>
              <div className="space-y-0.5">
                <SidebarLink
                  to="/keys"
                  icon={KeyRound}
                  label="Key Configuration"
                  active={isRouteActive('/keys')}
                />
              </div>
            </div>
          </nav>
        </aside>
      )}

      {/* ─── Main Content Column ─── */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden bg-white">
        <header className="h-14 shrink-0 bg-white/95 backdrop-blur border-b border-slate-200/80 flex items-center justify-between px-5 z-20">
          <div className="flex items-center gap-1">
            {!sidebarOpen && (
              <button
                onClick={() => setSidebarOpen(true)}
                className="mr-2 p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                title="Expand sidebar"
              >
                <ChevronRight size={16} />
              </button>
            )}

            <nav className="hidden md:flex items-center gap-1 text-[13px] font-medium text-slate-600">
              <TopNavLink to="/community" label="Community" active={isRouteActive('/community')} />
              <TopNavLink to="/pricing" label="Pricing" active={isRouteActive('/pricing')} />
              <TopNavLink to="/enterprise" label="Enterprise" active={isRouteActive('/enterprise')} />
              <TopNavLink to="/docs" label="Docs" active={isRouteActive('/docs')} />
              <TopNavLink to="/marketplace" label="AI Marketplace" active={isRouteActive('/marketplace')} />
              <button
                onClick={() => setDevMode((v) => !v)}
                className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 ${
                  devMode ? 'bg-blue-50 text-blue-700' : 'hover:text-slate-900 hover:bg-slate-100/70'
                }`}
              >
                Dev Mode
                {devMode && <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />}
              </button>
            </nav>
          </div>

          <div className="flex items-center gap-3 relative">
            {devMode && (
              <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-blue-50 text-blue-700 border border-blue-200/70">
                <Sparkles size={12} /> Dev Mode On
              </span>
            )}

            <button
              onClick={() => setUserMenuOpen((v) => !v)}
              className="flex items-center gap-2.5 pl-2 pr-3 py-1 rounded-full border border-slate-200 hover:border-slate-300 bg-white transition-all shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
            >
              <div className="w-6 h-6 rounded-full bg-zinc-900 text-white text-xs font-semibold flex items-center justify-center">
                {user?.name?.[0]?.toUpperCase() || 'U'}
              </div>
              <span className="text-[13px] font-medium text-slate-800 max-w-[120px] truncate">
                {user?.name || 'Account'}
              </span>
            </button>

            <button
              onClick={handleLogout}
              className="px-3.5 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-[13px] font-medium transition-colors"
            >
              Sign out
            </button>

            {userMenuOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setUserMenuOpen(false)} />
                <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-xl border border-slate-200 shadow-lg py-2 z-50">
                  <div className="px-4 py-2 border-b border-slate-100">
                    <p className="text-sm font-semibold text-slate-900 truncate">{user?.name || 'User'}</p>
                    <p className="text-xs text-slate-500 truncate">{user?.email || 'Local workspace'}</p>
                  </div>
                  <Link
                    to="/keys"
                    onClick={() => setUserMenuOpen(false)}
                    className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                  >
                    <KeyRound size={15} className="text-slate-400" />
                    Key Configuration
                  </Link>
                  <Link
                    to="/settings"
                    onClick={() => setUserMenuOpen(false)}
                    className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                  >
                    <Settings size={15} className="text-slate-400" />
                    Settings
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <LogOut size={15} />
                    Sign out
                  </button>
                </div>
              </>
            )}
          </div>
        </header>

        <main className="flex-1 overflow-y-auto bg-white">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

const SidebarLink = ({ to, icon: Icon, label, active }) => (
  <Link
    to={to}
    className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-[13px] font-medium transition-colors ${
      active
        ? 'bg-blue-50/90 text-blue-700'
        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
    }`}
  >
    <Icon size={15} className={active ? 'text-blue-600 shrink-0' : 'text-slate-400 shrink-0'} />
    <span className="truncate">{label}</span>
  </Link>
);

const TopNavLink = ({ to, label, active }) => (
  <Link
    to={to}
    className={`px-3 py-1.5 rounded-lg transition-colors ${
      active ? 'bg-blue-50 text-blue-700' : 'hover:text-slate-900 hover:bg-slate-100/70'
    }`}
  >
    {label}
  </Link>
);

export default Shell;
