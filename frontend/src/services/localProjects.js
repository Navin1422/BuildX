const PROJECTS_KEY = 'buildx-local-projects';
const FILES_PREFIX = 'buildx-local-files:';
const DECISIONS_PREFIX = 'buildx-local-decisions:';
const MEMORY_PREFIX = 'buildx-local-memory:';
const RUNS_PREFIX = 'buildx-local-runs:';
const INBOX_KEY = 'buildx-local-inbox';

const DEFAULT_SAMPLE_PROJECTS = [
  {
    id: 'demo-saas-app',
    name: 'SaaS Analytics Studio',
    description: 'Full-stack AI workspace with auth, billing dashboard, and real-time analytics.',
    status: 'in_progress',
    created_at: '2026-06-15T10:00:00.000Z',
    stats: { files: 2, agent_runs: 2, decisions: 1 },
  },
  {
    id: 'demo-agent-flow',
    name: 'Customer Support Copilot',
    description: 'Multi-agent routing pipeline with knowledge memory and webhook integrations.',
    status: 'planning',
    created_at: '2026-06-20T14:30:00.000Z',
    stats: { files: 1, agent_runs: 1, decisions: 1 },
  },
];

const SEED_FILES = {
  'demo-saas-app': [
    {
      path: '/docs/PRD.md',
      content: `# SaaS Analytics Studio — PRD\n\n## Executive Summary\nAn AI-powered SaaS workspace with clean white UI, real-time usage telemetry, and role-based access.\n\n## Core MVP Features\n- User authentication & workspace switching\n- Real-time usage charts & token metrics\n- Automated AI engineering workflow`,
      updated_at: '2026-06-15T10:05:00.000Z',
    },
    {
      path: '/index.html',
      content: `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>SaaS Analytics Studio</title>
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-slate-50 text-slate-900 p-8 font-sans">
  <div class="max-w-4xl mx-auto space-y-6">
    <div class="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex items-center justify-between">
      <div>
        <span class="text-xs font-semibold text-blue-600 uppercase tracking-wider">Live Studio Preview</span>
        <h1 class="text-2xl font-bold mt-1">SaaS Analytics Studio</h1>
      </div>
      <span class="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-medium border border-emerald-200">Online</span>
    </div>
    <div class="grid grid-cols-3 gap-4">
      <div class="bg-white rounded-xl border border-slate-200 p-5"><p class="text-xs text-slate-500">Active Workspaces</p><p class="text-2xl font-bold mt-1">128</p></div>
      <div class="bg-white rounded-xl border border-slate-200 p-5"><p class="text-xs text-slate-500">Monthly Revenue</p><p class="text-2xl font-bold mt-1">$14,820</p></div>
      <div class="bg-white rounded-xl border border-slate-200 p-5"><p class="text-xs text-slate-500">AI Success Rate</p><p class="text-2xl font-bold mt-1">99.4%</p></div>
    </div>
  </div>
</body>
</html>`,
      updated_at: '2026-06-15T10:15:00.000Z',
    },
  ],
  'demo-agent-flow': [
    {
      path: '/docs/PRD.md',
      content: `# Customer Support Copilot — PRD\n\n## Overview\nMulti-agent triage and response copilot with semantic knowledge lookup.`,
      updated_at: '2026-06-20T14:35:00.000Z',
    },
  ],
};

const SEED_DECISIONS = {
  'demo-saas-app': [
    {
      id: 'dec-1',
      title: 'Aesthetic White Component Architecture',
      rationale: 'Use Tailwind utility tokens with high-contrast slate typography and subtle blue accents for clarity across dense engineering views.',
      tags: ['frontend', 'ui', 'design-system'],
      created_at: '2026-06-15T10:10:00.000Z',
    },
  ],
  'demo-agent-flow': [
    {
      id: 'dec-2',
      title: 'Event-Sourced Memory Pipeline',
      rationale: 'Persist agent context entries with semantic tags so downstream agents retain prior architectural decisions.',
      tags: ['architecture', 'memory'],
      created_at: '2026-06-20T14:40:00.000Z',
    },
  ],
};

const readJson = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
};

const writeJson = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
};

const readProjects = () => {
  const existing = readJson(PROJECTS_KEY, null);
  if (!Array.isArray(existing)) {
    writeJson(PROJECTS_KEY, DEFAULT_SAMPLE_PROJECTS);
    return DEFAULT_SAMPLE_PROJECTS;
  }
  return existing;
};

const syncProjectStats = (projectId, updates = {}) => {
  const projects = readProjects();
  const files = readJson(`${FILES_PREFIX}${projectId}`, SEED_FILES[projectId] || []);
  const decisions = readJson(`${DECISIONS_PREFIX}${projectId}`, SEED_DECISIONS[projectId] || []);
  const runs = readJson(`${RUNS_PREFIX}${projectId}`, []);

  const next = projects.map((p) =>
    String(p.id) === String(projectId)
      ? {
          ...p,
          ...updates,
          stats: {
            files: files.length,
            agent_runs: runs.length,
            decisions: decisions.length,
          },
        }
      : p
  );
  writeJson(PROJECTS_KEY, next);
};

export const localProjects = {
  async list() {
    return { data: readProjects() };
  },

  async create(payload) {
    const existing = readProjects();
    const project = {
      id: `local-proj-${Date.now()}`,
      name: payload?.name?.trim() || 'Untitled Project',
      description: payload?.description?.trim() || '',
      status: 'planning',
      created_at: new Date().toISOString(),
      stats: { files: 0, agent_runs: 0, decisions: 0 },
    };
    writeJson(PROJECTS_KEY, [project, ...existing]);
    return { data: project };
  },

  async get(id) {
    const found = readProjects().find((p) => String(p.id) === String(id));
    if (!found) {
      return {
        data: {
          id,
          name: 'Workspace Project',
          description: 'Standalone AI studio workspace',
          status: 'planning',
          created_at: new Date().toISOString(),
          stats: { files: 0, agent_runs: 0, decisions: 0 },
        },
      };
    }
    return { data: found };
  },

  async getFiles(projectId) {
    const files = readJson(`${FILES_PREFIX}${projectId}`, SEED_FILES[projectId] || []);
    return { data: files };
  },

  async getFileContent(projectId, path) {
    const files = readJson(`${FILES_PREFIX}${projectId}`, SEED_FILES[projectId] || []);
    const decoded = decodeURIComponent(path || '');
    const match = files.find((f) => f.path === decoded || f.path === path);
    return {
      data: {
        path: decoded,
        content: match?.content || '// File not found in local workspace.',
      },
    };
  },

  upsertFiles(projectId, newFiles) {
    if (!Array.isArray(newFiles) || newFiles.length === 0) return [];
    const current = readJson(`${FILES_PREFIX}${projectId}`, SEED_FILES[projectId] || []);
    const byPath = new Map(current.map((f) => [f.path, f]));
    const now = new Date().toISOString();

    for (const file of newFiles) {
      if (!file?.path || typeof file.content !== 'string') continue;
      const normalizedPath = file.path.startsWith('/') ? file.path : `/${file.path}`;
      byPath.set(normalizedPath, {
        path: normalizedPath,
        content: file.content,
        updated_at: now,
      });
    }

    const merged = Array.from(byPath.values());
    writeJson(`${FILES_PREFIX}${projectId}`, merged);
    syncProjectStats(projectId);
    return merged;
  },

  async getDecisions(projectId) {
    const list = readJson(`${DECISIONS_PREFIX}${projectId}`, SEED_DECISIONS[projectId] || []);
    return { data: list };
  },

  addDecisions(projectId, newDecisions) {
    if (!Array.isArray(newDecisions) || newDecisions.length === 0) return [];
    const current = readJson(`${DECISIONS_PREFIX}${projectId}`, SEED_DECISIONS[projectId] || []);
    const now = new Date().toISOString();
    const formatted = newDecisions
      .filter((d) => d?.title && d?.rationale)
      .map((d, idx) => ({
        id: `dec-${Date.now()}-${idx}`,
        title: d.title,
        rationale: d.rationale,
        tags: Array.isArray(d.tags) ? d.tags : ['architecture'],
        created_at: now,
      }));
    const merged = [...formatted, ...current];
    writeJson(`${DECISIONS_PREFIX}${projectId}`, merged);
    syncProjectStats(projectId);
    return merged;
  },

  async listMemory(projectId) {
    const list = readJson(`${MEMORY_PREFIX}${projectId}`, []);
    return { data: list };
  },

  addMemories(projectId, newMemories) {
    if (!Array.isArray(newMemories) || newMemories.length === 0) return [];
    const current = readJson(`${MEMORY_PREFIX}${projectId}`, []);
    const now = new Date().toISOString();
    const formatted = newMemories
      .filter((m) => m?.content)
      .map((m, idx) => ({
        id: `mem-${Date.now()}-${idx}`,
        type: m.type || 'context',
        title: m.title || 'Agent Memory',
        content: m.content,
        tags: Array.isArray(m.tags) ? m.tags : ['agent'],
        created_at: now,
      }));
    const merged = [...formatted, ...current];
    writeJson(`${MEMORY_PREFIX}${projectId}`, merged);
    return merged;
  },

  async searchMemory(projectId, query) {
    const q = (query || '').trim().toLowerCase();
    const memories = readJson(`${MEMORY_PREFIX}${projectId}`, []);
    const decisions = readJson(`${DECISIONS_PREFIX}${projectId}`, SEED_DECISIONS[projectId] || []);
    const combined = [
      ...memories,
      ...decisions.map((d) => ({
        id: d.id,
        type: 'decision',
        title: d.title,
        content: d.rationale,
        tags: d.tags,
      })),
    ];

    const matches = combined
      .filter(
        (item) =>
          item.title?.toLowerCase().includes(q) ||
          item.content?.toLowerCase().includes(q) ||
          item.tags?.some((t) => t.toLowerCase().includes(q))
      )
      .map((item) => ({ ...item, score: 0.92 }));

    return { data: matches };
  },

  async listRuns(projectId) {
    const runs = readJson(`${RUNS_PREFIX}${projectId}`, []);
    return { data: runs };
  },

  addRun(projectId, run, projectStatus) {
    const current = readJson(`${RUNS_PREFIX}${projectId}`, []);
    const updated = [run, ...current];
    writeJson(`${RUNS_PREFIX}${projectId}`, updated);
    syncProjectStats(projectId, projectStatus ? { status: projectStatus } : {});
    return updated;
  },

  getAllRunsSummary() {
    const projects = readProjects();
    return projects.flatMap((p) =>
      readJson(`${RUNS_PREFIX}${p.id}`, []).map((r) => ({ ...r, projectName: p.name }))
    );
  },

  addNotification(title, detail, type = 'success') {
    const current = readJson(INBOX_KEY, []);
    const item = {
      id: `notif-${Date.now()}`,
      title,
      detail,
      time: 'Just now',
      type,
      unread: true,
    };
    writeJson(INBOX_KEY, [item, ...current].slice(0, 30));
  },

  getNotifications() {
    return readJson(INBOX_KEY, []);
  },

  saveNotifications(items) {
    writeJson(INBOX_KEY, items);
  },

  getPreviewHtml(projectId) {
    const files = readJson(`${FILES_PREFIX}${projectId}`, SEED_FILES[projectId] || []);
    const htmlFile =
      files.find((f) => f.path === '/index.html') ||
      files.find((f) => f.path.endsWith('.html'));
    return htmlFile?.content || null;
  },
};
