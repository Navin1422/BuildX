import { useNavigate } from 'react-router-dom';
import { Settings, LogOut, Trash2 } from 'lucide-react';
import useStore from '../store/useStore';

const SettingsPage = () => {
  const navigate = useNavigate();
  const { user, logout } = useStore();

  const handleSignOut = () => {
    logout();
    navigate('/login');
  };

  const handleClearLocalProjects = () => {
    localStorage.removeItem('buildx-local-projects');
    window.location.reload();
  };

  return (
    <div className="min-h-full bg-white">
      <div className="hero-sky-wash border-b border-slate-200/70 px-6 py-8">
        <div className="max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-blue-200 text-xs font-medium text-blue-700 mb-2">
            <Settings size={13} /> Preferences
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Settings</h1>
          <p className="text-sm text-slate-500 mt-1">Manage your account profile and local workspace storage.</p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto p-6 space-y-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-zinc-900 text-white text-lg font-bold flex items-center justify-center">
              {user?.name?.[0]?.toUpperCase() || 'U'}
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900">{user?.name || 'User'}</h2>
              <p className="text-xs text-slate-500">{user?.email || 'Local account'}</p>
            </div>
          </div>
          <button
            onClick={handleSignOut}
            className="px-4 py-2 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-medium flex items-center gap-1.5"
          >
            <LogOut size={14} /> Sign out
          </button>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Reset Local Demo Workspaces</h3>
            <p className="text-xs text-slate-500 mt-1">Restore default sample projects stored in browser localStorage.</p>
          </div>
          <button
            onClick={handleClearLocalProjects}
            className="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-medium flex items-center gap-1.5"
          >
            <Trash2 size={14} /> Reset Projects
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
