import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';

const POLICIES = [
  { id: 'review_gate', title: 'Require Reviewer Studio Sign-off', desc: 'Automatically run static analysis and code quality review after code generation.', defaultOn: true },
  { id: 'mcp_sandbox', title: 'Enforce MCP Filesystem Sandbox', desc: 'Restrict file read/write operations to the active project workspace directory.', defaultOn: true },
  { id: 'memory_audit', title: 'Persist Architectural Decisions', desc: 'Log every Architect decision and rationale to Event-Sourced Memory.', defaultOn: true },
  { id: 'auto_tests', title: 'Auto-run Testing Studio', desc: 'Trigger unit and API test generation before marking a workspace deployed.', defaultOn: false },
];

const ControlPage = () => {
  const [enabled, setEnabled] = useState(() =>
    Object.fromEntries(POLICIES.map((p) => [p.id, p.defaultOn]))
  );

  const toggle = (id) => setEnabled((prev) => ({ ...prev, [id]: !prev[id] }));

  return (
    <div className="min-h-full bg-white">
      <div className="hero-sky-wash border-b border-slate-200/70 px-6 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-blue-200 text-xs font-medium text-blue-700 mb-2">
            <ShieldCheck size={13} /> Governance &amp; Guardrails
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Control</h1>
          <p className="text-sm text-slate-500 mt-1">Configure execution guardrails, sandbox policies, and automated quality gates.</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-6 space-y-3">
        {POLICIES.map((policy) => (
          <div key={policy.id} className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center justify-between gap-4 shadow-xs">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">{policy.title}</h3>
              <p className="text-xs text-slate-500 mt-1">{policy.desc}</p>
            </div>
            <button
              onClick={() => toggle(policy.id)}
              className={`w-11 h-6 rounded-full transition-colors p-0.5 shrink-0 ${
                enabled[policy.id] ? 'bg-blue-600' : 'bg-slate-200'
              }`}
              aria-label={policy.title}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                  enabled[policy.id] ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ControlPage;
