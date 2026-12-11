import { useState } from 'react';
import { Inbox, CheckCircle2, Bot, AlertCircle, CheckCheck } from 'lucide-react';
import { localProjects } from '../services/localProjects';

const DEFAULT_NOTIFICATIONS = [
  { id: 'seed-1', title: 'OpenRouter Two-Key Failover Ready', detail: 'Agents execute directly from the frontend with automatic fallback between your two API keys.', time: 'Ready', type: 'success', unread: true },
  { id: 'seed-2', title: 'Standalone Auth Enabled', detail: 'Users from src/data/users.json and localStorage are ready for frontend-only deployment.', time: 'Ready', type: 'info', unread: false },
];

const InboxPage = () => {
  const [items, setItems] = useState(() => {
    const stored = localProjects.getNotifications();
    return stored.length > 0 ? [...stored, ...DEFAULT_NOTIFICATIONS] : DEFAULT_NOTIFICATIONS;
  });
  const [filter, setFilter] = useState('all');

  const persist = (next) => {
    setItems(next);
    localProjects.saveNotifications(next.filter((i) => !String(i.id).startsWith('seed-')));
  };

  const markAllRead = () => {
    persist(items.map((i) => ({ ...i, unread: false })));
  };

  const toggleRead = (id) => {
    persist(items.map((i) => (i.id === id ? { ...i, unread: !i.unread } : i)));
  };

  const visible = items.filter((i) => (filter === 'unread' ? i.unread : true));

  return (
    <div className="min-h-full bg-white">
      <div className="hero-sky-wash border-b border-slate-200/70 px-6 py-8">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-blue-200 text-xs font-medium text-blue-700 mb-2">
              <Inbox size={13} /> Workspace Activity
            </div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Inbox</h1>
            <p className="text-sm text-slate-500 mt-1">Agent notifications, run completions, and system updates.</p>
          </div>
          <button
            onClick={markAllRead}
            className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 flex items-center gap-1.5 self-start sm:self-auto"
          >
            <CheckCheck size={14} /> Mark all read
          </button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-6 space-y-4">
        <div className="flex gap-2">
          {['all', 'unread'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize ${
                filter === f
                  ? 'bg-blue-50 text-blue-700 border border-blue-200'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
          {visible.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">You&apos;re all caught up.</div>
          ) : (
            visible.map((item) => (
              <div
                key={item.id}
                onClick={() => toggleRead(item.id)}
                className={`p-4 flex items-start gap-3.5 cursor-pointer hover:bg-slate-50/70 transition-colors ${
                  item.unread ? 'bg-blue-50/20' : ''
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
                    item.type === 'success'
                      ? 'bg-emerald-50 text-emerald-600 border-emerald-200'
                      : item.type === 'warning'
                      ? 'bg-amber-50 text-amber-600 border-amber-200'
                      : 'bg-blue-50 text-blue-600 border-blue-200'
                  }`}
                >
                  {item.type === 'success' ? <CheckCircle2 size={16} /> : item.type === 'warning' ? <AlertCircle size={16} /> : <Bot size={16} />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                      {item.title}
                      {item.unread && <span className="w-2 h-2 rounded-full bg-blue-600" />}
                    </p>
                    <span className="text-xs text-slate-400 shrink-0">{item.time}</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">{item.detail}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default InboxPage;
