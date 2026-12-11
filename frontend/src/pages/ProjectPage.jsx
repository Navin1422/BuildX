import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { projectApi, agentApi } from '../services/api';
import useStore from '../store/useStore';
import { Activity, Database, FileCode2, Play, Users, GitBranch, TerminalSquare, Loader2 } from 'lucide-react';

const ProjectPage = () => {
  const { projectId } = useParams();
  const [project, setProject] = useState(null);
  const [runs, setRuns] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const setActiveProject = useStore((state) => state.setActiveProject);

  useEffect(() => {
    const loadProject = async () => {
      try {
        const res = await projectApi.get(projectId);
        setProject(res.data);
        setActiveProject(res.data);

        try {
          const runsRes = await agentApi.listRuns(projectId);
          setRuns(Array.isArray(runsRes.data) ? runsRes.data : []);
        } catch (err) {
          console.error('Failed to load runs', err);
        }
      } catch (error) {
        console.error('Failed to load project details', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadProject();
  }, [projectId, setActiveProject]);

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <Loader2 size={28} className="text-blue-600 animate-spin" />
      </div>
    );
  }

  if (!project) return <div className="p-8 text-slate-500">Project not found</div>;

  const stats = [
    { label: 'Files Generated', value: project.stats?.files || 0, icon: FileCode2, color: 'text-blue-600', bg: 'bg-blue-50 border-blue-100' },
    { label: 'Agent Runs', value: project.stats?.agent_runs || 0, icon: Activity, color: 'text-violet-600', bg: 'bg-violet-50 border-violet-100' },
    { label: 'Key Decisions', value: project.stats?.decisions || 0, icon: GitBranch, color: 'text-amber-600', bg: 'bg-amber-50 border-amber-100' },
    { label: 'Active Agents', value: 5, icon: Users, color: 'text-emerald-600', bg: 'bg-emerald-50 border-emerald-100' },
  ];

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6">
      {/* Header Card */}
      <div className="hero-sky-wash p-8 rounded-2xl border border-slate-200/90 shadow-xs">
        <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
          <div>
            <span className="inline-block px-3 py-1 rounded-full bg-white border border-blue-200 text-[11px] font-semibold text-blue-700 uppercase tracking-wider mb-3">
              {(project.status || 'planning').replace('_', ' ')}
            </span>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight mb-2">{project.name}</h1>
            <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
              {project.description || 'No description provided. Trigger the Planner Agent to generate a PRD.'}
            </p>
          </div>

          <Link
            to={`/project/${projectId}/workspace`}
            className="bg-zinc-900 hover:bg-zinc-800 text-white px-5 py-2.5 rounded-xl text-sm font-medium transition-all shadow-xs flex items-center gap-2 shrink-0"
          >
            <Play size={15} className="fill-current" />
            Launch Agents
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, idx) => (
          <div key={idx} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center border ${stat.bg} ${stat.color}`}>
              <stat.icon size={20} />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
              <p className="text-xs font-medium text-slate-500">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Link
          to={`/project/${projectId}/workspace`}
          className="group bg-white p-6 rounded-2xl border border-slate-200 hover:border-blue-300 hover:shadow-sm transition-all"
        >
          <div className="flex items-center gap-3.5 mb-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
              <TerminalSquare size={18} />
            </div>
            <h3 className="text-base font-semibold text-slate-900 group-hover:text-blue-600 transition-colors">
              Agent Workspace
            </h3>
          </div>
          <p className="text-slate-500 text-xs leading-relaxed">
            Chat with the AI team, trigger workflows, and watch code generation in real-time.
          </p>
        </Link>

        <Link
          to={`/project/${projectId}/memory`}
          className="group bg-white p-6 rounded-2xl border border-slate-200 hover:border-blue-300 hover:shadow-sm transition-all"
        >
          <div className="flex items-center gap-3.5 mb-3">
            <div className="w-10 h-10 rounded-xl bg-violet-50 border border-violet-100 flex items-center justify-center text-violet-600">
              <Database size={18} />
            </div>
            <h3 className="text-base font-semibold text-slate-900 group-hover:text-violet-600 transition-colors">
              Memory &amp; Decisions
            </h3>
          </div>
          <p className="text-slate-500 text-xs leading-relaxed">
            Review architectural decisions, knowledge graph, and past project context.
          </p>
        </Link>
      </div>

      {/* Recent Agent Runs */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <h3 className="text-base font-semibold text-slate-900 mb-4 flex items-center gap-2">
          <Activity size={17} className="text-blue-600" />
          Recent Agent Activity
        </h3>
        {runs.length === 0 ? (
          <p className="text-slate-500 text-sm italic">No agents have been run for this project yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-700">
              <thead className="text-xs uppercase bg-slate-50 text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3 rounded-tl-lg">Agent</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Duration</th>
                  <th className="px-4 py-3">Tokens</th>
                  <th className="px-4 py-3 rounded-tr-lg">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {runs.slice(0, 10).map((run) => (
                  <tr key={run.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-4 py-3 font-medium text-slate-900 capitalize flex items-center gap-2">
                      <span
                        className={`w-2 h-2 rounded-full ${
                          run.status === 'completed'
                            ? 'bg-emerald-500'
                            : run.status === 'failed'
                            ? 'bg-red-500'
                            : 'bg-blue-500 animate-pulse'
                        }`}
                      />
                      {run.agent_type.replace('_', ' ')}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-medium border ${
                          run.status === 'completed'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : run.status === 'failed'
                            ? 'bg-red-50 text-red-700 border-red-200'
                            : 'bg-blue-50 text-blue-700 border-blue-200'
                        }`}
                      >
                        {run.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{run.duration}s</td>
                    <td className="px-4 py-3 text-slate-600">{run.tokens_used.toLocaleString()}</td>
                    <td className="px-4 py-3 text-slate-500">{new Date(run.created_at).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProjectPage;
