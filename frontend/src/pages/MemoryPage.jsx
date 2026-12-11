import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { GitBranch, TerminalSquare, Loader2, Search, BrainCircuit } from 'lucide-react';
import { memoryApi, projectApi } from '../services/api';

const MemoryPage = () => {
  const { projectId: routeProjectId } = useParams();
  const activeProjectId = routeProjectId || 'demo-saas-app';
  const [decisions, setDecisions] = useState([]);
  const [memories, setMemories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState(null);

  useEffect(() => {
    let active = true;
    Promise.all([projectApi.getDecisions(activeProjectId), memoryApi.list(activeProjectId)])
      .then(([decisionsRes, memoriesRes]) => {
        if (!active) return;
        setDecisions(Array.isArray(decisionsRes.data) ? decisionsRes.data : []);
        setMemories(Array.isArray(memoriesRes.data) ? memoriesRes.data : []);
      })
      .catch((error) => console.error('Failed to fetch memory data', error))
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [activeProjectId]);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      setSearchResults(null);
      return;
    }

    try {
      const res = await memoryApi.search(activeProjectId, searchQuery);
      setSearchResults(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
      console.error('Search failed', error);
    }
  };

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <Loader2 size={28} className="text-blue-600 animate-spin" />
      </div>
    );
  }

  const renderContent = (content) =>
    (content || '').split('\n').map((line, i) => (
      <p key={i} className="mb-1.5 last:mb-0">
        {line}
      </p>
    ));

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2.5">
            <BrainCircuit className="text-blue-600" size={26} />
            Project Memory
          </h2>
          <p className="text-slate-500 text-sm mt-1">
            Review architectural decisions and semantic context stored by the AI agents.
          </p>
        </div>

        <form onSubmit={handleSearch} className="relative w-full sm:w-80">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Semantic search across memory..."
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-blue-500 transition-all"
          />
        </form>
      </div>

      {searchResults && (
        <div className="bg-blue-50/40 p-6 rounded-2xl border border-blue-200">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2">
              <Search size={18} className="text-blue-600" />
              Search Results
            </h3>
            <button
              onClick={() => {
                setSearchQuery('');
                setSearchResults(null);
              }}
              className="text-xs font-medium text-slate-500 hover:text-slate-900"
            >
              Clear
            </button>
          </div>
          <div className="space-y-3">
            {searchResults.length === 0 ? (
              <p className="text-slate-500 text-sm">No matching context found.</p>
            ) : (
              searchResults.map((res) => (
                <div key={res.id} className="bg-white p-4 rounded-xl border border-slate-200">
                  <div className="flex gap-2 mb-2 items-center">
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-blue-50 text-blue-700 border border-blue-200 uppercase">
                      {res.type}
                    </span>
                    <span className="text-xs text-slate-400">Score: {res.score?.toFixed(2) || 'N/A'}</span>
                  </div>
                  <h4 className="font-semibold text-slate-900 mb-1.5">{res.title}</h4>
                  <div className="text-sm text-slate-600">{renderContent(res.content)}</div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Architectural Decisions */}
        <section>
          <div className="flex items-center gap-2.5 mb-4">
            <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center">
              <GitBranch size={18} className="text-amber-600" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900">Architectural Decisions</h3>
          </div>

          <div className="space-y-3">
            {decisions.length === 0 ? (
              <div className="bg-slate-50/70 p-8 rounded-2xl text-center text-slate-500 text-sm border border-dashed border-slate-200">
                No architectural decisions recorded yet. Run the Architect agent.
              </div>
            ) : (
              decisions.map((decision) => (
                <div key={decision.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                  <h4 className="text-base font-semibold text-slate-900 mb-2.5">{decision.title}</h4>
                  <div className="bg-slate-50 rounded-xl p-3.5 mb-3 text-sm text-slate-700 border border-slate-200/80">
                    <strong className="text-slate-500 text-xs uppercase block mb-1">Rationale</strong>
                    {renderContent(decision.rationale)}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {decision.tags?.map((tag) => (
                      <span key={tag} className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600 border border-slate-200">
                        {tag}
                      </span>
                    ))}
                  </div>
                  <div className="mt-3 pt-3 border-t border-slate-100 text-xs text-slate-400">
                    Recorded on {new Date(decision.created_at).toLocaleString()}
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* General Memories */}
        <section>
          <div className="flex items-center gap-2.5 mb-4">
            <div className="w-9 h-9 rounded-xl bg-violet-50 border border-violet-200 flex items-center justify-center">
              <TerminalSquare size={18} className="text-violet-600" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900">General Context &amp; Learnings</h3>
          </div>

          <div className="space-y-3">
            {memories.length === 0 ? (
              <div className="bg-slate-50/70 p-8 rounded-2xl text-center text-slate-500 text-sm border border-dashed border-slate-200">
                No memories recorded yet. Agents will consolidate memory automatically.
              </div>
            ) : (
              memories
                .filter((m) => m.type !== 'decision')
                .map((memory) => (
                  <div key={memory.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                    <div className="flex gap-2 mb-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-violet-50 text-violet-700 border border-violet-200 uppercase">
                        {memory.type}
                      </span>
                    </div>
                    {memory.title && <h4 className="font-semibold text-slate-900 mb-1.5">{memory.title}</h4>}
                    <div className="text-sm text-slate-600">{renderContent(memory.content)}</div>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {memory.tags?.map((tag) => (
                        <span key={tag} className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600 border border-slate-200">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default MemoryPage;
