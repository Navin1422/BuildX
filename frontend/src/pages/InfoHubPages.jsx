import { Link } from 'react-router-dom';
import { Users, CreditCard, Building2, BookOpen, Check, ArrowRight } from 'lucide-react';

const PageShell = ({ badge, icon: Icon, title, subtitle, children }) => (
  <div className="min-h-full bg-white">
    <div className="hero-sky-wash border-b border-slate-200/70 px-6 py-8">
      <div className="max-w-5xl mx-auto">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-blue-200 text-xs font-medium text-blue-700 mb-2">
          <Icon size={13} /> {badge}
        </div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{title}</h1>
        <p className="text-sm text-slate-500 mt-1">{subtitle}</p>
      </div>
    </div>
    <div className="max-w-5xl mx-auto p-6">{children}</div>
  </div>
);

export const CommunityPage = () => (
  <PageShell badge="Community" icon={Users} title="BuildX Community" subtitle="Explore community-built studios, agent templates, and MCP recipes.">
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {[
        { title: 'Starter Studio Templates', desc: 'Fork community SaaS, dashboard, and multi-agent starter blueprints.', link: '/studios', cta: 'Browse studios' },
        { title: 'AI Marketplace Plugins', desc: 'Discover shared skills, connectors, and prompt workflows.', link: '/marketplace', cta: 'Open marketplace' },
        { title: 'Developer Documentation', desc: 'Guides for customizing local auth, Celery queues, and MCP servers.', link: '/docs', cta: 'Read docs' },
      ].map((card) => (
        <div key={card.title} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-base font-semibold text-slate-900 mb-1.5">{card.title}</h3>
            <p className="text-xs text-slate-500 leading-relaxed mb-4">{card.desc}</p>
          </div>
          <Link to={card.link} className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1">
            {card.cta} <ArrowRight size={13} />
          </Link>
        </div>
      ))}
    </div>
  </PageShell>
);

export const PricingPage = () => (
  <PageShell badge="Pricing" icon={CreditCard} title="Simple Plans" subtitle="Run standalone for free or scale with managed backend orchestration.">
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {[
        { name: 'Standalone', price: '$0', desc: 'Frontend-only studio deployment with local auth & workspace storage.', features: ['Local users.json + storage auth', '15 Studio templates', 'Monaco code viewer'] },
        { name: 'Pro Studio', price: '$29/mo', desc: 'Full multi-agent execution with Django, Celery, and live previews.', features: ['All 15 live AI studios', 'WebSocket streaming', 'Event-sourced memory'] },
        { name: 'Enterprise', price: 'Custom', desc: 'Dedicated VPC deployment, SSO, and private model routing.', features: ['Custom LLM gateways', 'Audit & governance controls', 'Dedicated SLA'] },
      ].map((plan) => (
        <div key={plan.name} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-base font-semibold text-slate-900">{plan.name}</h3>
            <p className="text-2xl font-bold text-slate-900 mt-2 mb-1">{plan.price}</p>
            <p className="text-xs text-slate-500 mb-4">{plan.desc}</p>
            <ul className="space-y-2 mb-5">
              {plan.features.map((f) => (
                <li key={f} className="text-xs text-slate-700 flex items-center gap-2">
                  <Check size={14} className="text-blue-600 shrink-0" /> {f}
                </li>
              ))}
            </ul>
          </div>
          <Link to="/workspaces" className="w-full py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-medium text-center">
            Open Workspaces
          </Link>
        </div>
      ))}
    </div>
  </PageShell>
);

export const EnterprisePage = () => (
  <PageShell badge="Enterprise" icon={Building2} title="BuildX Enterprise" subtitle="Secure multi-agent orchestration, governance controls, and private cloud deployment.">
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {[
        { title: 'Governance & Guardrails', desc: 'Enforce code review gates, MCP filesystem sandboxes, and audit trails across teams.', to: '/control', label: 'Configure Control' },
        { title: 'Team & Key Management', desc: 'Manage workspace access, private OpenRouter gateways, and API endpoints.', to: '/keys', label: 'Key Configuration' },
      ].map((item) => (
        <div key={item.title} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
          <h3 className="text-base font-semibold text-slate-900 mb-1.5">{item.title}</h3>
          <p className="text-xs text-slate-500 leading-relaxed mb-4">{item.desc}</p>
          <Link to={item.to} className="text-xs font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1">
            {item.label} <ArrowRight size={13} />
          </Link>
        </div>
      ))}
    </div>
  </PageShell>
);

export const DocsPage = () => (
  <PageShell badge="Documentation" icon={BookOpen} title="BuildX Documentation" subtitle="Architecture reference for the Orchestrator, Studios, Memory, and Standalone Deployment.">
    <div className="space-y-4">
      {[
        { title: '1. Orchestrator & Slash Commands', body: 'Use the home prompt bar to launch a new workspace. Prefix prompts with /workflow, /planner, /architect, /frontend, or /backend to target a specific studio.' },
        { title: '2. Standalone Frontend Auth', body: 'Pre-seeded accounts live in src/data/users.json. Runtime signups are saved in browser localStorage (buildx-local-users) and merged during login lookup.' },
        { title: '3. Connecting the Django + Celery Backend', body: 'Set VITE_API_URL and VITE_WS_URL in your environment or Key Configuration page to stream live multi-agent execution and previews.' },
      ].map((doc) => (
        <div key={doc.title} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <h3 className="text-sm font-semibold text-slate-900 mb-1.5">{doc.title}</h3>
          <p className="text-xs text-slate-600 leading-relaxed">{doc.body}</p>
        </div>
      ))}
    </div>
  </PageShell>
);
