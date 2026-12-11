import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useLocation } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import {
  Send, Terminal, Bot, Code2, RefreshCw,
  CheckCircle2, Trash2, Play, Square, Globe, AlertCircle,
  ExternalLink, MonitorPlay, Loader2
} from 'lucide-react';
import { useWebSocket } from '../hooks/useWebSocket';
import { agentApi, projectApi, isStandaloneMode } from '../services/api';
import { runLocalAgent, runLocalWorkflow } from '../services/localAgentRunner';

const PreviewPanel = ({ projectId, filesVersion }) => {
  const [previewState, setPreviewState] = useState('idle');
  const [previewUrl, setPreviewUrl] = useState(null);
  const [previewHtml, setPreviewHtml] = useState(null);
  const [previewStack, setPreviewStack] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);
  const [iframeKey, setIframeKey] = useState(0);

  useEffect(() => {
    let active = true;
    projectApi
      .getPreviewStatus(projectId)
      .then((res) => {
        if (!active) return;
        if (res.data.running) {
          setPreviewUrl(res.data.url || null);
          setPreviewHtml(res.data.html || null);
          setPreviewStack(res.data.stack);
          setPreviewState('running');
        }
      })
      .catch(() => {
        // Standalone mode or server not running
      });
    return () => {
      active = false;
    };
  }, [projectId, filesVersion]);

  const handleStart = async () => {
    setPreviewState('starting');
    setErrorMsg(null);
    try {
      const res = await projectApi.startPreview(projectId);
      setPreviewUrl(res.data.url || null);
      setPreviewHtml(res.data.html || null);
      setPreviewStack(res.data.stack);
      setTimeout(() => {
        setPreviewState('running');
        setIframeKey((k) => k + 1);
      }, res.data.html ? 300 : 2000);
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Run the Frontend agent first to generate index.html for preview.');
      setPreviewState('error');
    }
  };

  const handleStop = async () => {
    setPreviewState('stopping');
    try {
      await projectApi.stopPreview(projectId);
    } catch {
      // Ignore
    }
    setPreviewState('idle');
    setPreviewUrl(null);
    setPreviewHtml(null);
  };

  const stackBadge = (stack) => {
    const map = { react: 'React', react_raw: 'React (raw)', static: 'Live HTML' };
    return map[stack] || stack;
  };

  return (
    <div className="flex flex-col h-full bg-white">
      <div className="h-12 bg-slate-50/70 flex items-center gap-3 px-4 shrink-0 border-b border-slate-200">
        <MonitorPlay size={16} className="text-blue-600" />
        <span className="text-sm font-semibold text-slate-900">Live Preview</span>
        {previewStack && (
          <span className="text-xs px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 font-medium">
            {stackBadge(previewStack)}
          </span>
        )}
        <div className="flex-1" />
        {previewState === 'running' && (previewUrl || previewHtml) && (
          <>
            <button onClick={() => setIframeKey((k) => k + 1)} title="Reload" className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-200/60 rounded transition-colors">
              <RefreshCw size={14} />
            </button>
            {previewUrl && (
              <a href={previewUrl} target="_blank" rel="noopener noreferrer" className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-200/60 rounded transition-colors" title="Open in new tab">
                <ExternalLink size={14} />
              </a>
            )}
            <button onClick={handleStop} className="flex items-center gap-1.5 px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white rounded-lg text-xs font-medium transition-colors">
              <Square size={12} fill="currentColor" /> Stop
            </button>
          </>
        )}
        {(previewState === 'idle' || previewState === 'error') && (
          <button onClick={handleStart} className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold transition-colors">
            <Play size={12} fill="currentColor" /> Start Preview
          </button>
        )}
        {(previewState === 'starting' || previewState === 'stopping') && (
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <RefreshCw size={14} className="animate-spin" />
            {previewState === 'starting' ? 'Booting up…' : 'Stopping…'}
          </div>
        )}
      </div>

      <div className="flex-1 relative bg-slate-50/50">
        {previewState === 'idle' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 text-center p-8">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center mb-1">
              <Globe size={28} className="text-blue-600" />
            </div>
            <h3 className="text-base font-semibold text-slate-900">Preview Your App</h3>
            <p className="text-sm text-slate-500 max-w-xs leading-relaxed">
              Click <strong className="text-slate-800">Start Preview</strong> or run the <strong className="text-slate-800">Frontend Agent</strong> to render your generated app.
            </p>
            <button onClick={handleStart} className="mt-1 flex items-center gap-2 px-5 py-2.5 bg-zinc-900 hover:bg-zinc-800 text-white rounded-xl text-sm font-medium transition-all shadow-xs">
              <Play size={14} fill="currentColor" /> Start Preview
            </button>
          </div>
        )}
        {previewState === 'starting' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-slate-500">
            <RefreshCw size={28} className="animate-spin text-blue-600" />
            <p className="text-sm">Booting up the preview…</p>
          </div>
        )}
        {previewState === 'error' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-center p-8">
            <AlertCircle size={28} className="text-red-500" />
            <p className="text-sm font-semibold text-slate-900">Preview not ready</p>
            <p className="text-xs text-red-700 font-mono bg-red-50 px-3 py-2 rounded-lg border border-red-200 max-w-sm break-all">{errorMsg}</p>
            <button onClick={handleStart} className="flex items-center gap-1.5 px-4 py-2 bg-zinc-900 hover:bg-zinc-800 text-white rounded-lg text-sm font-medium transition-colors">
              <RefreshCw size={14} /> Retry
            </button>
          </div>
        )}
        {previewState === 'running' && previewUrl && (
          <iframe key={iframeKey} src={previewUrl} title="Live App Preview" className="w-full h-full border-0 bg-white" />
        )}
        {previewState === 'running' && !previewUrl && previewHtml && (
          <iframe
            key={iframeKey}
            srcDoc={previewHtml}
            sandbox="allow-scripts allow-forms allow-modals"
            title="Live App Preview"
            className="w-full h-full border-0 bg-white"
          />
        )}
      </div>
    </div>
  );
};

const AgentWorkspacePage = () => {
  const { projectId } = useParams();
  const location = useLocation();
  const [input, setInput] = useState('');
  const [selectedAgent, setSelectedAgent] = useState(location.state?.initialAgent || 'workflow');
  const [activeFile, setActiveFile] = useState(null);
  const [fileContent, setFileContent] = useState('// Select a file or run an agent to see generated code');
  const [files, setFiles] = useState([]);
  const [filesVersion, setFilesVersion] = useState(0);
  const [rightTab, setRightTab] = useState('code');
  const [isRunning, setIsRunning] = useState(false);

  const { messages, isConnected, sendMessage, setMessages } = useWebSocket(projectId);
  const chatEndRef = useRef(null);
  const autoRanRef = useRef(false);

  const fetchFiles = useCallback(async () => {
    try {
      const res = await projectApi.getFiles(projectId);
      const list = Array.isArray(res.data) ? res.data : [];
      setFiles(list);
      setFilesVersion((v) => v + 1);
      if (list.length > 0) {
        setActiveFile((prev) => prev || list[0].path);
        setFileContent((prev) =>
          prev === '// Select a file or run an agent to see generated code' && list[0].content
            ? list[0].content
            : prev
        );
      }
    } catch (error) {
      console.error('Failed to fetch files', error);
    }
  }, [projectId]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    let active = true;
    projectApi
      .getFiles(projectId)
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res.data) ? res.data : [];
        setFiles(list);
        if (list.length > 0) {
          setActiveFile(list[0].path);
          if (list[0].content) setFileContent(list[0].content);
        }
      })
      .catch((error) => console.error('Failed to fetch files', error));
    return () => {
      active = false;
    };
  }, [projectId]);

  const executePrompt = useCallback(
    async (agentChoice, promptText) => {
      if (!promptText.trim() || isRunning) return;
      setIsRunning(true);

      const pushEvent = (evt) => {
        setMessages((prev) => [...prev, evt]);
        if (evt.type === 'agent_complete') {
          fetchFiles();
          if (Array.isArray(evt.files) && evt.files.length > 0) {
            const first = evt.files[0];
            setActiveFile(first.path.startsWith('/') ? first.path : `/${first.path}`);
            setFileContent(first.content);
          }
        }
      };

      try {
        if (!isStandaloneMode()) {
          try {
            if (agentChoice === 'workflow') {
              await agentApi.runWorkflow(projectId, promptText);
              sendMessage('chat', { message: `Started full workflow: ${promptText}` });
            } else {
              await agentApi.runAgent(projectId, agentChoice, promptText);
              sendMessage('chat', { message: `Started ${agentChoice}: ${promptText}` });
            }
            return;
          } catch (err) {
            if (err.response) throw err;
            // Network unreachable -> fall back to client-side OpenRouter execution
          }
        }

        if (agentChoice === 'workflow') {
          await runLocalWorkflow(projectId, promptText, pushEvent);
        } else {
          await runLocalAgent(projectId, agentChoice, promptText, pushEvent);
        }
      } catch (error) {
        console.error('Failed to run agent', error);
        pushEvent({
          agent: agentChoice,
          type: 'error',
          message: error?.message || 'Agent run failed',
        });
      } finally {
        setIsRunning(false);
      }
    },
    [fetchFiles, isRunning, projectId, sendMessage, setMessages]
  );

  useEffect(() => {
    const initialPrompt = location.state?.initialPrompt;
    const initialAgent = location.state?.initialAgent || 'workflow';
    if (initialPrompt && !autoRanRef.current) {
      autoRanRef.current = true;
      executePrompt(initialAgent, initialPrompt);
    }
  }, [executePrompt, location.state]);

  const handleRunAgent = async (e) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isRunning) return;
    setInput('');
    await executePrompt(selectedAgent, trimmed);
  };

  const loadFile = async (path) => {
    try {
      const res = await projectApi.getFileContent(projectId, path);
      setActiveFile(path);
      setFileContent(res.data.content);
      setRightTab('code');
    } catch (error) {
      console.error('Failed to load file', error);
    }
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
    <div className="h-[calc(100vh-5.5rem)] p-5 flex gap-5 bg-slate-50/40">
      {/* Left: Agent Control + Activity Feed */}
      <div className="w-1/3 min-w-[300px] flex flex-col gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs shrink-0">
          <div className="flex items-center justify-between mb-3.5">
            <h3 className="font-semibold text-slate-900 flex items-center gap-2 text-sm">
              <Bot size={17} className="text-blue-600" />
              Agent Command
            </h3>
            <div className="flex items-center gap-1.5">
              <span className={isConnected || isStandaloneMode() ? 'status-dot-online' : 'status-dot-error'} />
              <span className="text-[11px] font-medium text-slate-500">
                {isConnected ? 'Backend WS' : 'OpenRouter Direct'}
              </span>
            </div>
          </div>
          <form onSubmit={handleRunAgent} className="space-y-2.5">
            <select
              value={selectedAgent}
              onChange={(e) => setSelectedAgent(e.target.value)}
              disabled={isRunning}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:bg-white focus:border-blue-500"
            >
              <option value="workflow">▶ Full Auto Workflow (Planner → Docs)</option>
              <option value="planner">🧠 Planner Agent (Requirements)</option>
              <option value="architect">🏗️ Architect Agent (System Design)</option>
              <option value="frontend">🎨 Frontend Agent (React/UI + Preview)</option>
              <option value="backend_dev">⚙️ Backend Agent (Django/API)</option>
              <option value="reviewer">🔍 Reviewer Agent (Code Quality)</option>
              <option value="testing">🧪 Testing Agent (Test Suites)</option>
              <option value="documentation">📚 Documentation Agent (Docs)</option>
            </select>
            <div className="relative">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="What should we build or change?"
                disabled={isRunning}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-blue-500 resize-none h-24"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleRunAgent(e);
                  }
                }}
              />
              <button
                type="submit"
                disabled={!input.trim() || isRunning}
                className="absolute bottom-2.5 right-2.5 bg-zinc-900 hover:bg-zinc-800 disabled:bg-slate-200 disabled:text-slate-400 text-white p-1.5 rounded-lg transition-colors"
              >
                {isRunning ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
              </button>
            </div>
          </form>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs flex-1 flex flex-col overflow-hidden">
          <div className="px-4 py-3 bg-slate-50/70 flex items-center justify-between border-b border-slate-200">
            <h3 className="font-semibold text-slate-900 flex items-center gap-2 text-sm">
              <Terminal size={15} className="text-slate-500" /> Activity Feed
            </h3>
            <div className="flex items-center gap-3">
              {isRunning && (
                <span className="text-xs text-blue-600 flex items-center gap-1 font-medium">
                  <Loader2 size={12} className="animate-spin" /> Running
                </span>
              )}
              {messages.length > 0 && (
                <button
                  onClick={() => setMessages && setMessages([])}
                  className="text-xs text-slate-500 hover:text-red-600 flex items-center gap-1 transition-colors"
                  title="Clear feed"
                >
                  <Trash2 size={12} /> Clear
                </button>
              )}
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 text-sm text-center px-4">
                <Bot size={24} className="mb-2 text-slate-300" />
                <p>No activity yet. Trigger an agent to generate code, specs, and live preview.</p>
              </div>
            ) : (
              messages.map((msg, idx) => (
                <div key={idx} className="flex gap-2.5 text-sm animate-fade-in">
                  <div
                    className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                      msg.type === 'agent_complete'
                        ? 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                        : msg.type === 'error'
                        ? 'bg-red-50 text-red-600 border border-red-200'
                        : 'bg-blue-50 text-blue-600 border border-blue-200'
                    }`}
                  >
                    {msg.type === 'agent_complete' ? <CheckCircle2 size={13} /> : <Bot size={13} />}
                  </div>
                  <div className="flex-1 space-y-1 min-w-0">
                    <div className="flex items-baseline gap-2">
                      <span className="font-semibold text-slate-900 capitalize text-xs">{msg.agent || 'System'}</span>
                      <span className="text-[11px] text-slate-400">{msg.type}</span>
                    </div>
                    <div className="code-block text-xs">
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
      <div className="flex-1 flex flex-col bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="h-12 bg-slate-50/70 flex items-center border-b border-slate-200">
          <div className="flex items-center h-full px-2.5 gap-1 shrink-0 border-r border-slate-200">
            <button
              id="tab-code"
              onClick={() => setRightTab('code')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                rightTab === 'code' ? 'bg-white text-blue-600 border border-slate-200 shadow-2xs' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <Code2 size={14} /> Code
            </button>
            <button
              id="tab-preview"
              onClick={() => setRightTab('preview')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                rightTab === 'preview' ? 'bg-white text-emerald-600 border border-slate-200 shadow-2xs' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <MonitorPlay size={14} /> Preview
            </button>
          </div>

          {rightTab === 'code' && (
            <>
              <div className="flex-1 flex items-center overflow-x-auto gap-1 px-2 hide-scrollbar">
                {files.map((f) => (
                  <button
                    key={f.path}
                    onClick={() => loadFile(f.path)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                      activeFile === f.path
                        ? 'bg-white text-blue-600 border border-slate-200'
                        : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    <Code2 size={13} /> {f.path.split('/').pop()}
                  </button>
                ))}
                {files.length === 0 && <span className="text-xs text-slate-400 italic px-2">No files generated yet</span>}
              </div>
              <button
                onClick={fetchFiles}
                className="p-1.5 text-slate-500 hover:text-slate-900 rounded-lg transition-colors mx-2 hover:bg-slate-100"
                title="Refresh Files"
              >
                <RefreshCw size={14} />
              </button>
            </>
          )}
        </div>

        <div className="flex-1 overflow-hidden">
          {rightTab === 'code' && (
            <div className="h-full bg-white">
              <Editor
                height="100%"
                theme="light"
                path={activeFile || 'welcome.js'}
                language={getLanguageFromPath(activeFile)}
                value={fileContent}
                options={{
                  readOnly: true,
                  minimap: { enabled: false },
                  fontSize: 13,
                  fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                  padding: { top: 16 },
                  scrollBeyondLastLine: false,
                  smoothScrolling: true,
                  renderLineHighlight: 'all',
                }}
              />
            </div>
          )}
          {rightTab === 'preview' && <PreviewPanel projectId={projectId} filesVersion={filesVersion} />}
        </div>
      </div>
    </div>
  );
};

export default AgentWorkspacePage;
