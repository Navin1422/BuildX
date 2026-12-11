import { useState } from 'react';
import { KeyRound, Check } from 'lucide-react';
import {
  loadConnections,
  saveConnections,
  CUSTOM_API_URL_KEY,
  CUSTOM_WS_URL_KEY,
} from '../services/connectionsStore';
import {
  getOpenRouterConfig,
  saveOpenRouterKeys,
} from '../services/openrouterClient';

const KeyConfigPage = () => {
  const initialOr = getOpenRouterConfig();

  const [primaryKey, setPrimaryKey] = useState(initialOr.keys[0] || '');
  const [fallbackKey, setFallbackKey] = useState(initialOr.keys[1] || '');
  const [defaultModel, setDefaultModel] = useState(initialOr.defaultModel);
  const [premiumModel, setPremiumModel] = useState(initialOr.premiumModel);
  const [apiUrl, setApiUrl] = useState(
    () => localStorage.getItem(CUSTOM_API_URL_KEY) || import.meta.env.VITE_API_URL || 'http://localhost:8001/api/v1'
  );
  const [wsUrl, setWsUrl] = useState(
    () => localStorage.getItem(CUSTOM_WS_URL_KEY) || import.meta.env.VITE_WS_URL || 'ws://localhost:8001'
  );
  const [saved, setSaved] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    saveOpenRouterKeys({
      primaryKey,
      fallbackKey,
      defaultModel,
      premiumModel,
    });
    localStorage.setItem(CUSTOM_API_URL_KEY, apiUrl.trim());
    localStorage.setItem(CUSTOM_WS_URL_KEY, wsUrl.trim());

    const current = loadConnections().map((c) => {
      if (c.id === 'backend-api') {
        return {
          ...c,
          config: { ...c.config, apiUrl: apiUrl.trim(), wsUrl: wsUrl.trim() },
        };
      }
      if (c.id === 'openrouter') {
        return {
          ...c,
          connected: true,
          config: {
            ...c.config,
            apiKey: primaryKey.trim(),
            fallbackKey: fallbackKey.trim(),
            defaultModel: defaultModel.trim(),
          },
        };
      }
      return c;
    });
    saveConnections(current);

    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="min-h-full bg-white">
      <div className="hero-sky-wash border-b border-slate-200/70 px-6 py-8">
        <div className="max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-blue-200 text-xs font-medium text-blue-700 mb-2">
            <KeyRound size={13} /> Configuration
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Key Configuration</h1>
          <p className="text-sm text-slate-500 mt-1">
            OpenRouter API keys (with automatic failover), model defaults, and optional backend endpoints.
          </p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto p-6 space-y-6">
        <form onSubmit={handleSave} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Primary OpenRouter API Key</label>
            <input
              type="password"
              value={primaryKey}
              onChange={(e) => setPrimaryKey(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 font-mono focus:outline-none focus:bg-white focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Fallback OpenRouter API Key</label>
            <input
              type="password"
              value={fallbackKey}
              onChange={(e) => setFallbackKey(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 font-mono focus:outline-none focus:bg-white focus:border-blue-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Default Model</label>
              <input
                type="text"
                value={defaultModel}
                onChange={(e) => setDefaultModel(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 font-mono focus:outline-none focus:bg-white focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Premium Model</label>
              <input
                type="text"
                value={premiumModel}
                onChange={(e) => setPremiumModel(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 font-mono focus:outline-none focus:bg-white focus:border-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Backend API URL (Optional)</label>
              <input
                type="text"
                value={apiUrl}
                onChange={(e) => setApiUrl(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 font-mono focus:outline-none focus:bg-white focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">WebSocket URL (Optional)</label>
              <input
                type="text"
                value={wsUrl}
                onChange={(e) => setWsUrl(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 font-mono focus:outline-none focus:bg-white focus:border-blue-500"
              />
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-blue-50/60 border border-blue-100 text-xs text-slate-600 leading-relaxed">
            In standalone frontend mode, BuildX executes studios directly via OpenRouter with automatic failover between your two keys, and authenticates users via <code className="font-mono text-slate-800">src/data/users.json</code> + <code className="font-mono text-slate-800">localStorage</code>.
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-sm font-medium flex items-center gap-1.5"
            >
              {saved ? <><Check size={15} /> Saved</> : 'Save Configuration'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default KeyConfigPage;
