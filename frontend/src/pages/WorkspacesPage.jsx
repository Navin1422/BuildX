import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Clock, CheckCircle2, ArrowRight, FolderKanban, Loader2, X } from 'lucide-react';
import { projectApi } from '../services/api';
import useStore from '../store/useStore';

const WorkspacesPage = () => {
  const [projects, setProjects] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  const navigate = useNavigate();
  const setActiveProject = useStore((s) => s.setActiveProject);

  useEffect(() => {
    let active = true;
    projectApi
      .list()
      .then((res) => {
        if (active) setProjects(Array.isArray(res.data) ? res.data : []);
      })
      .catch((err) => console.error('Failed to fetch workspaces', err))
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleOpen = (project) => {
    setActiveProject(project);
    navigate(`/project/${project.id}`);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setIsCreating(true);
    try {
      const res = await projectApi.create({ name: newName, description: newDesc });
      setProjects((prev) => [res.data, ...prev]);
      setShowCreateModal(false);
      setNewName('');
      setNewDesc('');
      handleOpen(res.data);
    } catch (err) {
      console.error('Failed to create workspace', err);
    } finally {
      setIsCreating(false);
    }
  };

  const filtered = projects.filter((p) => {
    const matchesQuery =
      !search.trim() ||
      p.name?.toLowerCase().includes(search.toLowerCase()) ||
      p.description?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
    return matchesQuery && matchesStatus;
  });

  const statusBadge = (status) => {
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

  return (
    <div className="min-h-full bg-white">
      <div className="hero-sky-wash border-b border-slate-200/70 px-6 py-8">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-blue-200 text-xs font-medium text-blue-700 mb-2">
              <FolderKanban size={13} /> Personal Workspace
            </div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Workspaces</h1>
            <p className="text-sm text-slate-500 mt-1">Manage all AI engineering projects, codebases, and active runs.</p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-zinc-900 hover:bg-zinc-800 text-white px-4 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2 self-start sm:self-auto shadow-xs"
          >
            <Plus size={16} /> New Workspace
          </button>
        </div>
      </div>

      <div className="max-w-5xl mx-auto p-6 space-y-6">
        {/* Search & Filter Bar */}
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search workspaces..."
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-blue-500"
            />
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            {['all', 'planning', 'in_progress', 'review', 'deployed'].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${
                  statusFilter === st
                    ? 'bg-blue-50 text-blue-700 border border-blue-200'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                {st.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="py-16 flex justify-center">
            <Loader2 size={28} className="text-blue-600 animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 p-12 text-center">
            <p className="text-sm font-medium text-slate-700 mb-1">No matching workspaces</p>
            <p className="text-xs text-slate-500 mb-4">Create a new workspace or clear your search filter.</p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="px-4 py-2 rounded-xl bg-zinc-900 text-white text-xs font-medium inline-flex items-center gap-1.5"
            >
              <Plus size={14} /> Create Workspace
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((project) => (
              <div
                key={project.id}
                onClick={() => handleOpen(project)}
                className="bg-white rounded-2xl p-5 border border-slate-200 hover:border-blue-300 hover:shadow-md transition-all cursor-pointer group flex flex-col min-h-[172px]"
              >
                <div className="flex justify-between items-start mb-3">
                  <span className={`px-2 py-0.5 rounded-full border text-[10px] font-semibold uppercase tracking-wider ${statusBadge(project.status)}`}>
                    {(project.status || 'planning').replace('_', ' ')}
                  </span>
                  <ArrowRight size={16} className="text-slate-300 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all" />
                </div>
                <h3 className="text-[15px] font-semibold text-slate-900 mb-1.5 line-clamp-1 group-hover:text-blue-600 transition-colors">
                  {project.name}
                </h3>
                <p className="text-slate-500 text-xs line-clamp-2 mb-4 flex-1 leading-relaxed">
                  {project.description || 'No description provided.'}
                </p>
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                  <span className="flex items-center gap-1.5">
                    <Clock size={12} /> {new Date(project.created_at).toLocaleDateString()}
                  </span>
                  {project.status === 'deployed' && (
                    <span className="flex items-center gap-1 text-emerald-600 font-medium">
                      <CheckCircle2 size={12} /> Active
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/20 backdrop-blur-[2px]">
          <div className="bg-white w-full max-w-md rounded-2xl p-6 border border-slate-200 shadow-xl animate-fade-in">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-slate-900">Create New Workspace</h2>
              <button onClick={() => setShowCreateModal(false)} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100">
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Project Name</label>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-blue-500"
                  placeholder="e.g. Acme AI Portal"
                  required
                  autoFocus
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Description</label>
                <textarea
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-blue-500 resize-none h-24"
                  placeholder="Describe what you want to build..."
                />
              </div>
              <div className="flex gap-2.5 pt-2">
                <button type="button" onClick={() => setShowCreateModal(false)} className="flex-1 px-4 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100">
                  Cancel
                </button>
                <button type="submit" disabled={isCreating || !newName.trim()} className="flex-1 bg-zinc-900 hover:bg-zinc-800 text-white px-4 py-2.5 rounded-xl text-sm font-medium">
                  {isCreating ? 'Creating...' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default WorkspacesPage;
