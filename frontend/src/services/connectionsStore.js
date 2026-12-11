import { getLocalUsers } from './localAuth';
import {
  DEFAULT_OPENROUTER_KEYS,
  getOpenRouterConfig,
  saveOpenRouterKeys,
} from './openrouterClient';

const STORAGE_KEY = 'buildx-connections-v2';
export const CUSTOM_API_URL_KEY = 'buildx-custom-api-url';
export const CUSTOM_WS_URL_KEY = 'buildx-custom-ws-url';

export const DEFAULT_CONNECTIONS = [
  {
    id: 'local-auth',
    name: 'Local Users File',
    category: 'Auth',
    desc: 'Reads src/data/users.json and localStorage for standalone login and signup.',
    connected: true,
    healthStatus: 'verified',
    healthMessage: 'Ready for standalone login',
    lastChecked: null,
    fields: [
      { key: 'seedFile', label: 'Seed File Path', type: 'text', placeholder: 'src/data/users.json', readOnly: true },
      { key: 'storageKey', label: 'Browser Storage Key', type: 'text', placeholder: 'buildx-local-users', readOnly: true },
    ],
    config: {
      seedFile: 'src/data/users.json',
      storageKey: 'buildx-local-users',
    },
  },
  {
    id: 'backend-api',
    name: 'BuildX Backend & WebSocket',
    category: 'Backend',
    desc: 'Connects to Django REST & ASGI WebSockets for live Celery multi-agent runs.',
    connected: Boolean(import.meta.env.VITE_API_URL),
    healthStatus: 'idle',
    healthMessage: '',
    lastChecked: null,
    fields: [
      { key: 'apiUrl', label: 'REST API URL', type: 'text', placeholder: 'http://localhost:8001/api/v1' },
      { key: 'wsUrl', label: 'WebSocket URL', type: 'text', placeholder: 'ws://localhost:8001' },
    ],
    config: {
      apiUrl: import.meta.env.VITE_API_URL || 'http://localhost:8001/api/v1',
      wsUrl: import.meta.env.VITE_WS_URL || 'ws://localhost:8001',
    },
  },
  {
    id: 'openrouter',
    name: 'OpenRouter LLM Gateway',
    category: 'Models',
    desc: 'Unified router for GPT-4o, Gemini, and DeepSeek models with 2-key failover.',
    connected: true,
    healthStatus: 'verified',
    healthMessage: '2 OpenRouter API keys configured',
    lastChecked: null,
    fields: [
      { key: 'baseUrl', label: 'Base URL', type: 'text', placeholder: 'https://openrouter.ai/api/v1' },
      { key: 'apiKey', label: 'Primary API Key', type: 'password', placeholder: 'sk-or-v1-...' },
      { key: 'fallbackKey', label: 'Fallback API Key', type: 'password', placeholder: 'sk-or-v1-...' },
      { key: 'defaultModel', label: 'Default Model', type: 'text', placeholder: 'openai/gpt-4o-mini' },
    ],
    config: {
      baseUrl: 'https://openrouter.ai/api/v1',
      apiKey: DEFAULT_OPENROUTER_KEYS[0],
      fallbackKey: DEFAULT_OPENROUTER_KEYS[1],
      defaultModel: 'openai/gpt-4o-mini',
    },
  },
  {
    id: 'github',
    name: 'GitHub MCP',
    category: 'Code',
    desc: 'Verify GitHub profile access, repositories, and pull request workflows.',
    connected: false,
    healthStatus: 'idle',
    healthMessage: '',
    lastChecked: null,
    fields: [
      { key: 'username', label: 'GitHub Username / Org', type: 'text', placeholder: 'octocat' },
      { key: 'token', label: 'Personal Access Token (Optional)', type: 'password', placeholder: 'ghp_...' },
    ],
    config: {
      username: '',
      token: '',
    },
  },
  {
    id: 'mcp-fs',
    name: 'MCP Filesystem',
    category: 'Storage',
    desc: 'Sandboxed workspace directory for reading and generating project files.',
    connected: true,
    healthStatus: 'verified',
    healthMessage: 'Workspace path configured',
    lastChecked: null,
    fields: [
      { key: 'rootPath', label: 'Workspace Root Path', type: 'text', placeholder: '/Users/navins/Documents/BuildX/projects' },
      { key: 'mode', label: 'Access Mode', type: 'select', options: ['read-write', 'read-only'] },
    ],
    config: {
      rootPath: '/Users/navins/Documents/BuildX/projects',
      mode: 'read-write',
    },
  },
  {
    id: 'mongodb-redis',
    name: 'MongoDB & Redis Pipeline',
    category: 'Database',
    desc: 'Stores project memory, architectural decisions, and Celery task queues.',
    connected: false,
    healthStatus: 'idle',
    healthMessage: '',
    lastChecked: null,
    fields: [
      { key: 'mongoDb', label: 'MongoDB Database Name', type: 'text', placeholder: 'buildx' },
      { key: 'redisUrl', label: 'Redis Broker URL', type: 'text', placeholder: 'redis://localhost:6379/0' },
    ],
    config: {
      mongoDb: 'buildx',
      redisUrl: 'redis://localhost:6379/0',
    },
  },
];

export const loadConnections = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const savedList = raw ? JSON.parse(raw) : [];
    const savedById = new Map(
      (Array.isArray(savedList) ? savedList : []).map((item) => [item.id, item])
    );

    const customApi = localStorage.getItem(CUSTOM_API_URL_KEY);
    const customWs = localStorage.getItem(CUSTOM_WS_URL_KEY);

    return DEFAULT_CONNECTIONS.map((def) => {
      const saved = savedById.get(def.id);
      const mergedConfig = {
        ...def.config,
        ...(saved?.config || {}),
      };
      if (def.id === 'backend-api') {
        if (customApi) mergedConfig.apiUrl = customApi;
        if (customWs) mergedConfig.wsUrl = customWs;
      }
      if (def.id === 'openrouter') {
        const orConf = getOpenRouterConfig();
        if (!saved?.config?.apiKey) mergedConfig.apiKey = orConf.keys[0] || DEFAULT_OPENROUTER_KEYS[0];
        if (!saved?.config?.fallbackKey) mergedConfig.fallbackKey = orConf.keys[1] || DEFAULT_OPENROUTER_KEYS[1];
        if (!saved?.config?.defaultModel) mergedConfig.defaultModel = orConf.defaultModel;
      }
      return {
        ...def,
        connected: typeof saved?.connected === 'boolean' ? saved.connected : def.connected,
        healthStatus: saved?.healthStatus || def.healthStatus,
        healthMessage: saved?.healthMessage || def.healthMessage,
        lastChecked: saved?.lastChecked || def.lastChecked,
        config: mergedConfig,
      };
    });
  } catch {
    return DEFAULT_CONNECTIONS;
  }
};

export const saveConnections = (connections) => {
  try {
    const compact = connections.map(({ id, connected, healthStatus, healthMessage, lastChecked, config }) => ({
      id,
      connected,
      healthStatus,
      healthMessage,
      lastChecked,
      config,
    }));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(compact));

    const backend = connections.find((c) => c.id === 'backend-api');
    if (backend) {
      if (backend.connected && backend.config?.apiUrl) {
        localStorage.setItem(CUSTOM_API_URL_KEY, backend.config.apiUrl.trim());
      } else if (!backend.connected) {
        localStorage.removeItem(CUSTOM_API_URL_KEY);
      }
      if (backend.connected && backend.config?.wsUrl) {
        localStorage.setItem(CUSTOM_WS_URL_KEY, backend.config.wsUrl.trim());
      } else if (!backend.connected) {
        localStorage.removeItem(CUSTOM_WS_URL_KEY);
      }
    }

    const openrouter = connections.find((c) => c.id === 'openrouter');
    if (openrouter) {
      saveOpenRouterKeys({
        primaryKey: openrouter.config?.apiKey,
        fallbackKey: openrouter.config?.fallbackKey,
        baseUrl: openrouter.config?.baseUrl,
        defaultModel: openrouter.config?.defaultModel,
      });
    }
  } catch {
    // Ignore storage failures
  }
};

export const testConnectionLive = async (conn) => {
  const now = new Date().toISOString();

  if (conn.id === 'local-auth') {
    const users = getLocalUsers();
    return {
      ok: true,
      healthStatus: 'verified',
      healthMessage: `${users.length} local user${users.length === 1 ? '' : 's'} indexed (users.json + localStorage)`,
      lastChecked: now,
    };
  }

  if (conn.id === 'backend-api') {
    const apiUrl = (conn.config?.apiUrl || '').trim().replace(/\/+$/, '');
    if (!apiUrl) {
      return { ok: false, healthStatus: 'error', healthMessage: 'REST API URL is required', lastChecked: now };
    }
    try {
      const start = performance.now();
      const res = await fetch(`${apiUrl}/projects/`, { method: 'GET' });
      const ms = Math.round(performance.now() - start);
      // 200 or 401/403 means the Django backend is live and responding
      if (res.ok || res.status === 401 || res.status === 403) {
        return {
          ok: true,
          healthStatus: 'verified',
          healthMessage: `Backend reachable (${res.status} in ${ms}ms)`,
          lastChecked: now,
        };
      }
      return {
        ok: false,
        healthStatus: 'error',
        healthMessage: `Unexpected HTTP ${res.status} from backend`,
        lastChecked: now,
      };
    } catch {
      return {
        ok: false,
        healthStatus: 'error',
        healthMessage: 'Backend unreachable (standalone fallback active)',
        lastChecked: now,
      };
    }
  }

  if (conn.id === 'openrouter') {
    const baseUrl = (conn.config?.baseUrl || 'https://openrouter.ai/api/v1').trim().replace(/\/+$/, '');
    const candidateKeys = [conn.config?.apiKey, conn.config?.fallbackKey]
      .map((k) => (k || '').trim())
      .filter(Boolean);

    for (let idx = 0; idx < Math.max(candidateKeys.length, 1); idx += 1) {
      const apiKey = candidateKeys[idx];
      try {
        const headers = apiKey ? { Authorization: `Bearer ${apiKey}` } : {};
        const start = performance.now();
        const res = await fetch(`${baseUrl}/models`, { headers });
        const ms = Math.round(performance.now() - start);
        if (res.ok) {
          const data = await res.json();
          const count = Array.isArray(data?.data) ? data.data.length : 0;
          return {
            ok: true,
            healthStatus: 'verified',
            healthMessage: apiKey
              ? `Key #${idx + 1} verified · ${count} models available (${ms}ms)`
              : `Gateway reachable · ${count} models listed (${ms}ms)`,
            lastChecked: now,
          };
        }
      } catch {
        // Try next fallback key
      }
    }
    return {
      ok: false,
      healthStatus: 'error',
      healthMessage: 'Could not verify OpenRouter keys',
      lastChecked: now,
    };
  }

  if (conn.id === 'github') {
    const token = (conn.config?.token || '').trim();
    const username = (conn.config?.username || '').trim();
    if (!token && !username) {
      return {
        ok: false,
        healthStatus: 'error',
        healthMessage: 'Enter a GitHub username or token to verify',
        lastChecked: now,
      };
    }
    try {
      const endpoint = token ? 'https://api.github.com/user' : `https://api.github.com/users/${encodeURIComponent(username)}`;
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const res = await fetch(endpoint, { headers });
      if (!res.ok) {
        return {
          ok: false,
          healthStatus: 'error',
          healthMessage: `GitHub API returned HTTP ${res.status}`,
          lastChecked: now,
        };
      }
      const profile = await res.json();
      return {
        ok: true,
        healthStatus: 'verified',
        healthMessage: `Verified @${profile.login} (${profile.public_repos ?? 0} public repos)`,
        lastChecked: now,
      };
    } catch {
      return {
        ok: false,
        healthStatus: 'error',
        healthMessage: 'Network error reaching GitHub API',
        lastChecked: now,
      };
    }
  }

  if (conn.id === 'mcp-fs') {
    const rootPath = (conn.config?.rootPath || '').trim();
    if (!rootPath.startsWith('/')) {
      return {
        ok: false,
        healthStatus: 'error',
        healthMessage: 'Workspace root path must be an absolute path starting with /',
        lastChecked: now,
      };
    }
    return {
      ok: true,
      healthStatus: 'verified',
      healthMessage: `Sandbox configured (${conn.config?.mode || 'read-write'})`,
      lastChecked: now,
    };
  }

  if (conn.id === 'mongodb-redis') {
    const dbName = (conn.config?.mongoDb || '').trim();
    const redisUrl = (conn.config?.redisUrl || '').trim();
    if (!dbName || !/^rediss?:\/\//.test(redisUrl)) {
      return {
        ok: false,
        healthStatus: 'error',
        healthMessage: 'Provide a database name and valid redis:// or rediss:// URL',
        lastChecked: now,
      };
    }
    return {
      ok: true,
      healthStatus: 'verified',
      healthMessage: `Validated config for "${dbName}" + Redis queue`,
      lastChecked: now,
    };
  }

  return { ok: true, healthStatus: 'verified', healthMessage: 'Saved', lastChecked: now };
};

export const maskSecret = (val) => {
  if (!val || typeof val !== 'string') return 'Not set';
  if (val.length <= 8) return '••••••••';
  return `${val.slice(0, 4)}••••${val.slice(-4)}`;
};
