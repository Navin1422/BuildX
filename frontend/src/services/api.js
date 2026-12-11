import axios from 'axios';
import useStore from '../store/useStore';
import {
  localAuth,
  isLocalToken,
  shouldUseLocalAuthOnly,
  canFallbackToLocalAuth,
} from './localAuth';
import { localProjects } from './localProjects';

const getApiUrl = () =>
  localStorage.getItem('buildx-custom-api-url') ||
  import.meta.env.VITE_API_URL ||
  'http://localhost:8000/api/v1';

const api = axios.create({
  baseURL: getApiUrl(),
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to apply dynamic baseURL & JWT token
api.interceptors.request.use((config) => {
  config.baseURL = getApiUrl();
  const token = useStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor to handle token refresh (simplified for MVP)
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const currentToken = useStore.getState().token;
    if (error.response?.status === 401 && !originalRequest._retry && !isLocalToken(currentToken)) {
      originalRequest._retry = true;
      const refreshToken = useStore.getState().refreshToken;
      
      if (refreshToken) {
        try {
          const res = await axios.post(`${getApiUrl()}/auth/refresh/`, { refresh: refreshToken });
          useStore.getState().setTokens(res.data.access, refreshToken);
          api.defaults.headers.common['Authorization'] = `Bearer ${res.data.access}`;
          return api(originalRequest);
        } catch {
          useStore.getState().logout();
        }
      } else {
        useStore.getState().logout();
      }
    }
    return Promise.reject(error);
  }
);

export const isStandaloneMode = () =>
  shouldUseLocalAuthOnly() || isLocalToken(useStore.getState().token);

const withLocalFallback = async (remoteCall, localCall) => {
  if (isStandaloneMode()) {
    return localCall();
  }
  try {
    return await remoteCall();
  } catch (err) {
    if (!err.response && canFallbackToLocalAuth()) {
      return localCall();
    }
    throw err;
  }
};

export const authApi = {
  login: (email, password) =>
    withLocalFallback(
      () => api.post('/auth/login/', { email, password }),
      () => localAuth.login(email, password)
    ),
  register: (name, email, password) =>
    withLocalFallback(
      () => api.post('/auth/register/', { name, email, password }),
      () => localAuth.register(name, email, password)
    ),
  me: () =>
    withLocalFallback(
      () => api.get('/auth/me/'),
      () => localAuth.me(useStore.getState().user)
    ),
};

export const projectApi = {
  list: () => withLocalFallback(() => api.get('/projects/'), () => localProjects.list()),
  create: (data) => withLocalFallback(() => api.post('/projects/', data), () => localProjects.create(data)),
  get: (id) => withLocalFallback(() => api.get(`/projects/${id}/`), () => localProjects.get(id)),
  getFiles: (id) => withLocalFallback(() => api.get(`/projects/${id}/files/`), () => localProjects.getFiles(id)),
  getFileContent: (id, path) =>
    withLocalFallback(
      () => api.get(`/projects/${id}/files/${encodeURIComponent(path)}/`),
      () => localProjects.getFileContent(id, path)
    ),
  getDecisions: (id) => withLocalFallback(() => api.get(`/projects/${id}/decisions/`), () => localProjects.getDecisions(id)),
  startPreview: (id) =>
    withLocalFallback(
      () => api.post(`/projects/${id}/preview/start/`),
      async () => {
        const html = localProjects.getPreviewHtml(id);
        if (!html) {
          const err = new Error('No index.html found yet. Run the Frontend studio first.');
          err.response = { data: { error: err.message } };
          throw err;
        }
        return { data: { running: true, stack: 'static', html } };
      }
    ),
  stopPreview: (id) =>
    withLocalFallback(
      () => api.post(`/projects/${id}/preview/stop/`),
      async () => ({ data: { running: false } })
    ),
  getPreviewStatus: (id) =>
    withLocalFallback(
      () => api.get(`/projects/${id}/preview/status/`),
      async () => {
        const html = localProjects.getPreviewHtml(id);
        return { data: html ? { running: true, stack: 'static', html } : { running: false } };
      }
    ),
};

export const agentApi = {
  runWorkflow: (projectId, input) => api.post(`/projects/${projectId}/agents/run/`, { input }),
  runAgent: (projectId, agentType, input) => api.post(`/projects/${projectId}/agents/${agentType}/run/`, { input }),
  listRuns: (projectId) => withLocalFallback(() => api.get(`/projects/${projectId}/agents/runs/`), () => localProjects.listRuns(projectId)),
};

export const memoryApi = {
  list: (projectId) => withLocalFallback(() => api.get(`/projects/${projectId}/memory/`), () => localProjects.listMemory(projectId)),
  search: (projectId, query) => withLocalFallback(() => api.post(`/projects/${projectId}/memory/search/`, { query }), () => localProjects.searchMemory(projectId, query)),
};

export default api;
