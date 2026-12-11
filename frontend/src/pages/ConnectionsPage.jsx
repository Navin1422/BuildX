import { useState } from 'react';
import {
  Link2, Check, SlidersHorizontal, RefreshCw, Search,
  X, CheckCircle2, AlertCircle, Power, Loader2
} from 'lucide-react';
import {
  loadConnections,
  saveConnections,
  testConnectionLive,
  maskSecret,
} from '../services/connectionsStore';

const CATEGORIES = ['All', 'Auth', 'Backend', 'Models', 'Code', 'Storage', 'Database'];

const ConnectionsPage = () => {
  const [connections, setConnections] = useState(() => loadConnections());
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [testingIds, setTestingIds] = useState({});
  const [editingConn, setEditingConn] = useState(null);
  const [draftConfig, setDraftConfig] = useState({});

  const persist = (updater) => {
    setConnections((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      saveConnections(next);
      return next;
    });
  };

  const handleTest = async (conn) => {
    setTestingIds((prev) => ({ ...prev, [conn.id]: true }));
    const result = await testConnectionLive(conn);
    persist((prev) =>
      prev.map((item) =>
        item.id === conn.id
          ? {
              ...item,
              connected: result.ok ? true : item.connected,
              healthStatus: result.healthStatus,
              healthMessage: result.healthMessage,
              lastChecked: result.lastChecked,
            }
          : item
      )
    );
    setTestingIds((prev) => ({ ...prev, [conn.id]: false }));
  };

  const handleTestAll = async () => {
    await Promise.all(connections.map((c) => handleTest(c)));
  };

  const handleToggleConnect = async (conn) => {
    if (conn.connected) {
      persist((prev) =>
        prev.map((item) =>
          item.id === conn.id
            ? {
                ...item,
                connected: false,
                healthStatus: 'idle',
                healthMessage: 'Disconnected by user',
              }
            : item
        )
      );
      return;
    }

    // When connecting, run live test & mark connected
    setTestingIds((prev) => ({ ...prev, [conn.id]: true }));
    const result = await testConnectionLive(conn);
    persist((prev) =>
      prev.map((item) =>
        item.id === conn.id
          ? {
              ...item,
              connected: true,
              healthStatus: result.healthStatus,
              healthMessage: result.healthMessage,
              lastChecked: result.lastChecked,
            }
          : item
      )
    );
    setTestingIds((prev) => ({ ...prev, [conn.id]: false }));
  };

  const openConfigure = (conn) => {
    setEditingConn(conn);
    setDraftConfig({ ...(conn.config || {}) });
  };

  const handleSaveAndTest = async (e) => {
    e.preventDefault();
    if (!editingConn) return;

    const updated = {
      ...editingConn,
      config: { ...draftConfig },
      connected: true,
    };

    persist((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item))
    );
    setEditingConn(null);
    await handleTest(updated);
  };

  const filtered = connections.filter((c) => {
    const matchesCat = category === 'All' || c.category === category;
    const matchesQuery =
      !search.trim() ||
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.desc.toLowerCase().includes(search.toLowerCase());
    return matchesCat && matchesQuery;
  });

  const connectedCount = connections.filter((c) => c.connected).length;

  return (
    <div className="min-h-full bg-white">
      <div className="hero-sky-wash border-b border-slate-200/70 px-6 py-8">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-blue-200 text-xs font-medium text-blue-700 mb-2">
              <Link2 size={13} /> Knowledge &amp; Trust · {connectedCount}/{connections.length} Active
            </div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Connections</h1>
            <p className="text-sm text-slate-500 mt-1">
              Configure, verify, and manage MCP connectors, model gateways, and backend endpoints.
            </p>
          </div>
          <button
            onClick={handleTestAll}
            className="px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-medium flex items-center gap-1.5 self-start sm:self-auto shadow-xs"
          >
            <RefreshCw size={14} /> Test All Connections
          </button>
        </div>
      </div>

      <div className="max-w-5xl mx-auto p-6 space-y-6">
        {/* Search & Category Filter */}
        <div className="flex flex-col sm:flex-row gap-3 justify-between items-stretch sm:items-center">
          <div className="relative flex-1 max-w-md">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search connectors..."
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

        {/* Connections Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((conn) => {
            const isTesting = Boolean(testingIds[conn.id]);
            const isError = conn.healthStatus === 'error';
            const isVerified = conn.connected && conn.healthStatus === 'verified';

            return (
              <div
                key={conn.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between shadow-xs hover:border-blue-200 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-600 border border-slate-200">
                      {conn.category}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium flex items-center gap-1 border ${
                        isError
                          ? 'bg-amber-50 text-amber-700 border-amber-200'
                          : isVerified
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : conn.connected
                          ? 'bg-blue-50 text-blue-700 border-blue-200'
                          : 'bg-slate-50 text-slate-500 border-slate-200'
                      }`}
                    >
                      {isVerified ? (
                        <CheckCircle2 size={11} />
                      ) : isError ? (
                        <AlertCircle size={11} />
                      ) : null}
                      {isError
                        ? 'Needs attention'
                        : isVerified
                        ? 'Verified'
                        : conn.connected
                        ? 'Connected'
                        : 'Disconnected'}
                    </span>
                  </div>

                  <h3 className="text-[15px] font-semibold text-slate-900 mb-1">{conn.name}</h3>
                  <p className="text-xs text-slate-500 leading-relaxed mb-3">{conn.desc}</p>

                  {/* Compact Config Preview */}
                  <div className="rounded-xl bg-slate-50/80 border border-slate-200/70 p-2.5 mb-3 space-y-1">
                    {conn.fields.slice(0, 2).map((field) => {
                      const raw = conn.config?.[field.key];
                      const displayVal =
                        field.type === 'password' ? maskSecret(raw) : raw || 'Not set';
                      return (
                        <div key={field.key} className="flex items-center justify-between gap-2 text-[11px]">
                          <span className="text-slate-400 shrink-0">{field.label}:</span>
                          <span className="font-mono text-slate-700 truncate">{displayVal}</span>
                        </div>
                      );
                    })}
                  </div>

                  {conn.healthMessage && (
                    <p
                      className={`text-[11px] mb-4 px-2.5 py-1.5 rounded-lg border ${
                        isError
                          ? 'bg-amber-50/70 text-amber-800 border-amber-200/80'
                          : 'bg-emerald-50/70 text-emerald-800 border-emerald-200/80'
                      }`}
                    >
                      {conn.healthMessage}
                    </p>
                  )}
                </div>

                {/* Action Row */}
                <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                  <button
                    onClick={() => openConfigure(conn)}
                    className="flex-1 py-2 px-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <SlidersHorizontal size={13} /> Configure
                  </button>

                  <button
                    onClick={() => handleTest(conn)}
                    disabled={isTesting}
                    title="Verify connection"
                    className="py-2 px-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium flex items-center justify-center gap-1 transition-colors disabled:opacity-50"
                  >
                    {isTesting ? <Loader2 size={13} className="animate-spin" /> : <RefreshCw size={13} />}
                    Test
                  </button>

                  <button
                    onClick={() => handleToggleConnect(conn)}
                    disabled={isTesting}
                    title={conn.connected ? 'Disconnect' : 'Connect'}
                    className={`py-2 px-2.5 rounded-xl text-xs font-medium flex items-center justify-center gap-1 transition-colors ${
                      conn.connected
                        ? 'bg-slate-100 hover:bg-red-50 hover:text-red-700 text-slate-700'
                        : 'bg-zinc-900 hover:bg-zinc-800 text-white'
                    }`}
                  >
                    {conn.connected ? <Check size={13} /> : <Power size={13} />}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Configure Modal */}
      {editingConn && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/20 backdrop-blur-[2px]">
          <div className="bg-white w-full max-w-md rounded-2xl p-6 border border-slate-200 shadow-xl animate-fade-in">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">{editingConn.name}</h2>
                <p className="text-xs text-slate-500">{editingConn.category} connector settings</p>
              </div>
              <button
                onClick={() => setEditingConn(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveAndTest} className="space-y-4">
              {editingConn.fields.map((field) => (
                <div key={field.key}>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    {field.label}
                  </label>
                  {field.type === 'select' ? (
                    <select
                      value={draftConfig[field.key] || ''}
                      onChange={(e) =>
                        setDraftConfig((prev) => ({ ...prev, [field.key]: e.target.value }))
                      }
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-blue-500"
                    >
                      {field.options.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type={field.type}
                      value={draftConfig[field.key] || ''}
                      readOnly={field.readOnly}
                      onChange={(e) =>
                        setDraftConfig((prev) => ({ ...prev, [field.key]: e.target.value }))
                      }
                      placeholder={field.placeholder}
                      className={`w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-mono focus:outline-none ${
                        field.readOnly
                          ? 'bg-slate-100 text-slate-500 cursor-not-allowed'
                          : 'bg-slate-50 text-slate-900 focus:bg-white focus:border-blue-500'
                      }`}
                    />
                  )}
                </div>
              ))}

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingConn(null)}
                  className="flex-1 px-4 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-zinc-900 hover:bg-zinc-800 text-white px-4 py-2.5 rounded-xl text-sm font-medium"
                >
                  Save &amp; Test
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ConnectionsPage;
