import { useNavigate } from 'react-router-dom';
import {
  Code2, Palette, Bot, FileText, Table2, Presentation,
  Workflow, MessageSquare, PhoneCall, Brain, Database, Search,
  Cloud, ShieldCheck, TerminalSquare, ArrowRight, LayoutGrid
} from 'lucide-react';
import useStore from '../store/useStore';

const ALL_STUDIOS = [
  { group: 'Build', name: 'App Studio', icon: Code2, color: 'text-blue-600 bg-blue-50 border-blue-100', desc: 'Full-stack web apps and interactive frontend interfaces.', prompt: 'Build a full-stack web application with ' },
  { group: 'Build', name: 'Design Studio', icon: Palette, color: 'text-pink-600 bg-pink-50 border-pink-100', desc: 'Aesthetic UI systems, responsive layouts, and prototypes.', prompt: 'Design a modern white UI system for ' },
  { group: 'Build', name: 'Agent Studio', icon: Bot, color: 'text-violet-600 bg-violet-50 border-violet-100', desc: 'Multi-agent collaboration with planner, coder, and reviewer.', prompt: '/workflow Build a multi-agent workflow for ' },
  { group: 'Build', name: 'Code Studio', icon: TerminalSquare, color: 'text-slate-700 bg-slate-100 border-slate-200', desc: 'Live Monaco IDE and generated file browser.', prompt: '/frontend Generate clean modular code for ' },

  { group: 'Create', name: 'Docs Studio', icon: FileText, color: 'text-sky-600 bg-sky-50 border-sky-100', desc: 'Automated PRDs, architecture specs, and developer guides.', prompt: '/docs Write product documentation for ' },
  { group: 'Create', name: 'Sheets Studio', icon: Table2, color: 'text-emerald-600 bg-emerald-50 border-emerald-100', desc: 'Structured data tables, metrics trackers, and reports.', prompt: 'Create an interactive data sheet and metrics tracker for ' },
  { group: 'Create', name: 'Slides Studio', icon: Presentation, color: 'text-amber-600 bg-amber-50 border-amber-100', desc: 'Executive summaries and technical architecture decks.', prompt: 'Create a technical architecture deck for ' },

  { group: 'Connect', name: 'Workflow Studio', icon: Workflow, color: 'text-teal-600 bg-teal-50 border-teal-100', desc: 'DAG pipelines, Celery queues, and automated triggers.', prompt: 'Design an automated task pipeline for ' },
  { group: 'Connect', name: 'Messaging Studio', icon: MessageSquare, color: 'text-green-600 bg-green-50 border-green-100', desc: 'WhatsApp storefronts, Slack bots, and customer channels.', prompt: 'Build a messaging storefront bot for ' },
  { group: 'Connect', name: 'Voice Studio', icon: PhoneCall, color: 'text-purple-600 bg-purple-50 border-purple-100', desc: 'Real-time voice agents with transcription and routing.', prompt: 'Create a voice support agent for ' },
  { group: 'Connect', name: 'API Studio', icon: Cloud, color: 'text-blue-600 bg-blue-50 border-blue-100', desc: 'Django REST, WebSockets, and cloud deployment hooks.', prompt: '/backend Build REST APIs and WebSockets for ' },

  { group: 'Intelligence', name: 'Model Studio', icon: Brain, color: 'text-indigo-600 bg-indigo-50 border-indigo-100', desc: 'Route tasks across OpenRouter, DeepSeek, Gemini, and GPT.', prompt: 'Configure multi-model routing for ' },
  { group: 'Intelligence', name: 'Data Lake Studio', icon: Database, color: 'text-cyan-600 bg-cyan-50 border-cyan-100', desc: 'MongoDB collections, Redis streams, and vector embeddings.', prompt: 'Set up vector memory and data storage for ' },
  { group: 'Intelligence', name: 'Research Studio', icon: Search, color: 'text-rose-600 bg-rose-50 border-rose-100', desc: 'Deep synthesis, technical comparison, and source citations.', prompt: 'Research and synthesize architecture tradeoffs for ' },
  { group: 'Intelligence', name: 'Governance Studio', icon: ShieldCheck, color: 'text-emerald-700 bg-emerald-50 border-emerald-100', desc: 'Automated QA reviews, guardrails, and security checks.', prompt: '/reviewer Audit code quality and security for ' },
];

const StudiosPage = () => {
  const navigate = useNavigate();
  const setComposerPrompt = useStore((s) => s.setComposerPrompt);

  const launchStudio = (prompt) => {
    setComposerPrompt(prompt);
    navigate('/');
  };

  return (
    <div className="min-h-full bg-white">
      <div className="hero-sky-wash border-b border-slate-200/70 px-6 py-8">
        <div className="max-w-5xl mx-auto">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-blue-200 text-xs font-medium text-blue-700 mb-2">
            <LayoutGrid size={13} /> 15 Specialized Studios
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">All Studios</h1>
          <p className="text-sm text-slate-500 mt-1">
            Pick a specialized studio to launch directly into the BuildX Orchestrator.
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {ALL_STUDIOS.map((studio) => {
            const Icon = studio.icon;
            return (
              <div
                key={studio.name}
                onClick={() => launchStudio(studio.prompt)}
                className="group bg-white rounded-2xl border border-slate-200 p-5 hover:border-blue-300 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className={`w-10 h-10 rounded-xl border flex items-center justify-center ${studio.color}`}>
                      <Icon size={18} />
                    </div>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      {studio.group}
                    </span>
                  </div>
                  <h3 className="text-[15px] font-semibold text-slate-900 mb-1 group-hover:text-blue-600 transition-colors">
                    {studio.name}
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed mb-4">{studio.desc}</p>
                </div>
                <div className="flex items-center gap-1 text-xs font-semibold text-blue-600">
                  Launch studio <ArrowRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default StudiosPage;
