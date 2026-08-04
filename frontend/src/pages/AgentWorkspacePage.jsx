import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import {
  Send, Terminal, Bot, Code2, RefreshCw,
  CheckCircle2, Trash2, Play, Square, Globe, AlertCircle,
  ExternalLink, MonitorPlay,
} from 'lucide-react';
import { useWebSocket } from '../hooks/useWebSocket';
import { agentApi, projectApi } from '../services/api';

// ─── Preview Panel ─────────────────────────────────────────────────────────

const PreviewPanel = ({ projectId }) => {
  const [previewState, setPreviewState] = useState('idle');
  const [previewUrl, setPreviewUrl] = useState(null);
  const [previewStack, setPreviewStack] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);
  const [iframeKey, setIframeKey] = useState(0);

  useEffect(() => {
    const checkStatus = async () => {
      try {
        const res = await projectApi.getPreviewStatus(projectId);
        if (res.data.running) {
          setPreviewUrl(res.data.url);
          setPreviewStack(res.data.stack);
          setPreviewState('running');
        }
      } catch (_) {}
    };
    checkStatus();
  }, [projectId]);

  const handleStart = async () => {
    setPreviewState('starting');
    setErrorMsg(null);
    try {
      const res = await projectApi.startPreview(projectId);
      setPreviewUrl(res.data.url);
      setPreviewStack(res.data.stack);
      setTimeout(() => {
        setPreviewState('running');
        setIframeKey(k => k + 1);
      }, 2000);
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Failed to start preview server.');
      setPreviewState('error');
    }
  };

  const handleStop = async () => {
    setPreviewState('stopping');
    try { await projectApi.stopPreview(projectId); } catch (_) {}
    setPreviewState('idle');
    setPreviewUrl(null);
  };

  const stackBadge = (stack) => {
    const map = { react: 'React', react_raw: 'React (raw)', static: 'Static HTML' };
    return map[stack] || stack;
  };

  return (
    <div className="flex flex-col h-full">
      <div className="h-12 bg-black/20 flex items-center gap-3 px-4 shrink-0" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
        <MonitorPlay size={16} className="text-violet-400" />
        <span className="text-sm font-semibold text-white">Live Preview</span>
        {previewStack && (
          <span className="text-xs px-2 py-0.5 rounded-full bg-violet-500/20 text-violet-300 font-medium">
            {stackBadge(previewStack)}
          </span>
        )}
        <div className="flex-1" />
        {previewState === 'running' && previewUrl && (
          <>
            <button onClick={() => setIframeKey(k => k + 1)} title="Reload" className="p-1.5 text-slate-400 hover:text-white hover:bg-white/5 rounded transition-colors">
              <RefreshCw size={14} />
            </button>
            <a href={previewUrl} target="_blank" rel="noopener noreferrer" className="p-1.5 text-slate-400 hover:text-white hover:bg-white/5 rounded transition-colors" title="Open in new tab">
              <ExternalLink size={14} />
            </a>
            <button onClick={handleStop} className="flex items-center gap-1.5 px-3 py-1.5 bg-red-600/80 hover:bg-red-500 text-white rounded-lg text-xs font-medium transition-colors">
              <Square size={12} fill="currentColor" /> Stop Server
            </button>
          </>
        )}
        {(previewState === 'idle' || previewState === 'error') && (
          <button onClick={handleStart} className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold transition-colors">
            <Play size={12} fill="currentColor" /> Start Server
          </button>
        )}
        {(previewState === 'starting' || previewState === 'stopping') && (
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <RefreshCw size={14} className="animate-spin" />
            {previewState === 'starting' ? 'Booting up…' : 'Stopping…'}
          </div>
        )}
      </div>

      <div className="flex-1 relative bg-[#1a1a2e]">
        {previewState === 'idle' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 text-center p-8">
            <div className="w-16 h-16 rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center mb-2">
              <Globe size={32} className="text-violet-400" />
            </div>
            <h3 className="text-lg font-semibold text-white">Preview Your App</h3>
            <p className="text-sm text-slate-400 max-w-xs leading-relaxed">
              Click <strong className="text-violet-300">Start Server</strong> to spin up a live dev server and view the AI-generated app right here in your browser.
            </p>
            <button onClick={handleStart} className="mt-2 flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white rounded-xl text-sm font-semibold transition-all shadow-lg shadow-violet-500/20">
              <Play size={14} fill="currentColor" /> Start Server
            </button>
          </div>
        )}
        {previewState === 'starting' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-slate-400">
            <RefreshCw size={32} className="animate-spin text-violet-400" />
            <p className="text-sm">Booting up the server, hang tight…</p>
          </div>
        )}
        {previewState === 'error' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-center p-8">
            <AlertCircle size={32} className="text-red-400" />
            <p className="text-sm font-semibold text-white">Failed to start server</p>
            <p className="text-xs text-red-400 font-mono bg-red-500/10 px-3 py-2 rounded-lg border border-red-500/20 max-w-sm break-all">{errorMsg}</p>
            <button onClick={handleStart} className="flex items-center gap-1.5 px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white rounded-lg text-sm font-medium transition-colors">
              <RefreshCw size={14} /> Retry
            </button>
          </div>
        )}
        {previewState === 'running' && previewUrl && (
          <iframe key={iframeKey} src={previewUrl} title="Live App Preview" className="w-full h-full border-0" />
        )}
      </div>
    </div>
  );
};

// ─── Main Page ─────────────────────────────────────────────────────────────

const AgentWorkspacePage = () => {
  const { projectId } = useParams();
  const [input, setInput] = useState('');
  const [selectedAgent, setSelectedAgent] = useState('planner');
  const [activeFile, setActiveFile] = useState(null);
  const [fileContent, setFileContent] = useState('// Select a file or run an agent to see generated code');
  const [files, setFiles] = useState([]);
  const [rightTab, setRightTab] = useState('code');

  const { messages, isConnected, sendMessage, setMessages } = useWebSocket(projectId);
  const chatEndRef = useRef(null);

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);
  useEffect(() => { fetchFiles(); }, [projectId]);

  const fetchFiles = async () => {
    try {
      const res = await projectApi.getFiles(projectId);
      setFiles(res.data);
    } catch (error) { console.error('Failed to fetch files', error); }
  };

  const handleRunAgent = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    try {
      if (selectedAgent === 'workflow') {
        await agentApi.runWorkflow(projectId, input);
        sendMessage('chat', { message: `Started full workflow: ${input}` });
      } else {
        await agentApi.runAgent(projectId, selectedAgent, input);
        sendMessage('chat', { message: `Started ${selectedAgent}: ${input}` });
      }
      setInput('');
    } catch (error) { console.error('Failed to run agent', error); }
  };

  const loadFile = async (path) => {
    try {
      const res = await projectApi.getFileContent(projectId, path);
      setActiveFile(path);
      setFileContent(res.data.content);
      setRightTab('code');
    } catch (error) { console.error('Failed to load file', error); }
  };

  const getLanguageFromPath = (path) => {
    if (!path) return 'javascript';
    if (path.endsWith('.py')) return 'python';
    if (path.endsWith('.js') || path.endsWith('.jsx')) return 'javascript';
    if (path.endsWith('.ts') || path.endsWith('.tsx')) return 'typescript';
    if (path.endsWith('.md')) return 'markdown';
    if (path.endsWith('.json')) return 'json';
    if (path.endsWith('.html')) return 'html';
    if (path.endsWith('.css')) return 'css';
    return 'plaintext';
  };

  return (
    <div className="h-[calc(100vh-8rem)] flex gap-6">

      {/* Left: Agent Control + Activity Feed */}
      <div className="w-1/3 flex flex-col gap-4">
        <div className="glass-panel p-4 rounded-xl shrink-0">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-white flex items-center gap-2">
              <Bot size={18} style={{ color: 'var(--accent-violet-light)' }} />
              Agent Command
            </h3>
            <div className="flex items-center gap-2">
              <span className={isConnected ? 'status-dot-online' : 'status-dot-error'} />
              <span className="text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                {isConnected ? 'Connected' : 'Offline'}
              </span>
            </div>
          </div>
          <form onSubmit={handleRunAgent} className="space-y-3">
            <select value={selectedAgent} onChange={(e) => setSelectedAgent(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-violet-500">
              <option value="workflow">▶ Full Auto Workflow (Planner → Memory)</option>
              <option value="planner">🧠 Planner Agent (Requirements)</option>
              <option value="architect">🏗️ Architect Agent (System Design)</option>
              <option value="frontend">🎨 Frontend Agent (React/UI)</option>
              <option value="backend_dev">⚙️ Backend Agent (Django/API)</option>
              <option value="reviewer">🔍 Reviewer Agent (Code Quality)</option>
              <option value="testing">🧪 Testing Agent (Test Suites)</option>
              <option value="documentation">📚 Documentation Agent (Docs)</option>
            </select>
            <div className="relative">
              <textarea value={input} onChange={(e) => setInput(e.target.value)}
                placeholder="What should we build or change?"
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-violet-500 resize-none h-24"
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleRunAgent(e); } }}
              />
              <button type="submit" disabled={!input.trim()}
                className="absolute bottom-2 right-2 bg-violet-600 hover:bg-violet-500 disabled:bg-slate-700 disabled:text-slate-500 text-white p-1.5 rounded-md transition-colors">
                <Send size={16} />
              </button>
            </div>
          </form>
        </div>

        <div className="glass-panel rounded-xl flex-1 flex flex-col overflow-hidden">
          <div className="px-4 py-3 bg-black/20 flex items-center justify-between" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
            <h3 className="font-semibold text-white flex items-center gap-2 text-sm">
              <Terminal size={16} className="text-slate-400" /> Activity Feed
            </h3>
            <div className="flex items-center gap-3">
              {messages.length > 0 && (
                <span className="text-xs animate-pulse flex items-center gap-1" style={{ color: 'var(--accent-violet-light)' }}>
                  <RefreshCw size={12} className="animate-spin" /> active
                </span>
              )}
              {messages.length > 0 && (
                <button onClick={() => setMessages && setMessages([])} className="text-xs text-slate-500 hover:text-red-400 flex items-center gap-1 transition-colors" title="Clear feed">
                  <Trash2 size={12} /> Clear
                </button>
              )}
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-500 text-sm text-center px-4">
                <Bot size={24} className="mb-2 opacity-50" />
                <p>No activity yet. Trigger an agent to start building.</p>
              </div>
            ) : (
              messages.map((msg, idx) => (
                <div key={idx} className="flex gap-3 text-sm animate-fade-in">
                  <div className={`w-6 h-6 rounded flex items-center justify-center shrink-0 mt-0.5 ${
                    msg.type === 'agent_complete' ? 'bg-emerald-500/20 text-emerald-400' :
                    msg.type === 'error' ? 'bg-red-500/20 text-red-400' : 'bg-violet-500/20 text-violet-400'
                  }`}>
                    {msg.type === 'agent_complete' ? <CheckCircle2 size={14} /> : <Bot size={14} />}
                  </div>
                  <div className="flex-1 space-y-1 min-w-0">
                    <div className="flex items-baseline gap-2">
                      <span className="font-semibold text-slate-200 capitalize">{msg.agent || 'System'}</span>
                      <span className="text-xs text-slate-500">{msg.type}</span>
                    </div>
                    <div className="text-slate-300 bg-black/40 p-2.5 rounded-lg border border-white/5 font-mono text-xs whitespace-pre-wrap break-words code-block">
                      {msg.output || msg.message || msg.content}
                    </div>
                  </div>
                </div>
              ))
            )}
            <div ref={chatEndRef} />
          </div>
        </div>
      </div>

      {/* Right: Code + Preview */}
      <div className="flex-1 flex flex-col glass-panel rounded-xl overflow-hidden">
        {/* Tab Bar */}
        <div className="h-12 bg-black/20 flex items-center" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
          <div className="flex items-center h-full px-2 gap-1 shrink-0" style={{ borderRight: '1px solid var(--border-subtle)' }}>
            <button id="tab-code" onClick={() => setRightTab('code')}
              className={`px-3 py-1 rounded-md text-sm font-medium flex items-center gap-1.5 transition-colors ${
                rightTab === 'code' ? 'bg-violet-600/30 text-violet-300' : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
              }`}>
              <Code2 size={14} /> Code
            </button>
            <button id="tab-preview" onClick={() => setRightTab('preview')}
              className={`px-3 py-1 rounded-md text-sm font-medium flex items-center gap-1.5 transition-colors ${
                rightTab === 'preview' ? 'bg-emerald-600/30 text-emerald-300' : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
              }`}>
              <MonitorPlay size={14} /> Preview
            </button>
          </div>

          {rightTab === 'code' && (
            <>
              <div className="flex-1 flex items-center overflow-x-auto gap-1 px-2 hide-scrollbar">
                {files.map(f => (
                  <button key={f.path} onClick={() => loadFile(f.path)}
                    className={`px-3 py-1.5 rounded-t-lg text-sm font-medium flex items-center gap-2 border-t border-x border-transparent transition-colors whitespace-nowrap ${
                      activeFile === f.path ? 'bg-[#1e1e1e] text-violet-400 border-white/10 border-b-transparent' : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                    }`}>
                    <Code2 size={14} /> {f.path.split('/').pop()}
                  </button>
                ))}
                {files.length === 0 && <span className="text-sm text-slate-500 italic px-2">No files generated yet</span>}
              </div>
              <button onClick={fetchFiles} className="p-1.5 text-slate-400 hover:text-white rounded transition-colors ml-2 mr-2 hover:bg-white/5" title="Refresh Files">
                <RefreshCw size={14} />
              </button>
            </>
          )}
        </div>

        {/* Panel Content */}
        <div className="flex-1 overflow-hidden">
          {rightTab === 'code' && (
            <div className="h-full bg-[#1e1e1e]">
              <Editor height="100%" theme="vs-dark" path={activeFile || 'welcome.js'}
                language={getLanguageFromPath(activeFile)} value={fileContent}
                options={{ readOnly: true, minimap: { enabled: false }, fontSize: 13,
                  fontFamily: "'JetBrains Mono', 'Fira Code', monospace", padding: { top: 16 },
                  scrollBeyondLastLine: false, smoothScrolling: true, cursorBlinking: 'smooth', renderLineHighlight: 'all' }}
              />
            </div>
          )}
          {rightTab === 'preview' && <PreviewPanel projectId={projectId} />}
        </div>
      </div>
    </div>
  );
};

export default AgentWorkspacePage;
