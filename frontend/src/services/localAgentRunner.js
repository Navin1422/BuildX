import { callOpenRouter, getOpenRouterConfig } from './openrouterClient';
import { localProjects } from './localProjects';

const AGENT_PROMPTS = {
  planner:
    'You are the Product Manager and Lead Technical Planner. Analyze the request and generate a crisp Product Requirements Document (/docs/PRD.md) with Executive Summary, User Personas, Core MVP Features, and Milestones.',
  architect:
    'You are the Principal Software Architect. Design the system architecture (/docs/ARCHITECTURE.md), database schema (/docs/SCHEMA.md), and record 1-2 key architectural decisions with rationale.',
  frontend:
    'You are a Staff Frontend Engineer. Generate a clean, aesthetic white responsive UI. Always include a self-contained runnable `/index.html` (using Tailwind CSS via https://cdn.tailwindcss.com and interactive vanilla JS) so it renders in Live Preview, plus `/src/App.jsx`.',
  backend_dev:
    'You are a Senior Backend Engineer. Design clean REST API endpoints and models in `/backend/api.py` and `/backend/schemas.py`.',
  reviewer:
    'You are a Staff Security & Code Reviewer. Review existing project files and write a concise review report at `/docs/REVIEW.md` noting strengths, edge cases, and security checks.',
  testing:
    'You are a QA Automation Engineer. Generate comprehensive test suites in `/tests/test_app.py` and `/docs/TEST_PLAN.md`.',
  documentation:
    'You are a Technical Writer. Generate developer onboarding and API documentation in `/README.md`.',
};

const WORKFLOW_STEPS = [
  'planner',
  'architect',
  'frontend',
  'backend_dev',
  'reviewer',
  'testing',
  'documentation',
];

const parseAgentJson = (rawText, agentType) => {
  const trimmed = (rawText || '').trim();
  const candidates = [trimmed];

  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch?.[1]) candidates.unshift(fenceMatch[1].trim());

  const firstBrace = trimmed.indexOf('{');
  const lastBrace = trimmed.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    candidates.push(trimmed.slice(firstBrace, lastBrace + 1));
  }

  for (const candidate of candidates) {
    try {
      const parsed = JSON.parse(candidate);
      if (parsed && typeof parsed === 'object') {
        return {
          summary: parsed.summary || `${agentType} completed.`,
          files: Array.isArray(parsed.files) ? parsed.files : [],
          decisions: Array.isArray(parsed.decisions) ? parsed.decisions : [],
          memories: Array.isArray(parsed.memories) ? parsed.memories : [],
        };
      }
    } catch {
      // Try next candidate
    }
  }

  return {
    summary: trimmed.slice(0, 600) || `${agentType} completed.`,
    files: [
      {
        path: `/docs/${agentType.toUpperCase()}.md`,
        content: trimmed,
      },
    ],
    decisions: [],
    memories: [],
  };
};

export async function runLocalAgent(projectId, agentType, userPrompt, onEvent) {
  const startedAt = performance.now();
  const { premiumModel, defaultModel } = getOpenRouterConfig();
  const model = agentType === 'architect' || agentType === 'frontend' ? premiumModel : defaultModel;

  onEvent?.({
    agent: agentType,
    type: 'agent_start',
    message: `Running ${agentType.replace('_', ' ')} studio via OpenRouter...`,
  });

  const projectRes = await localProjects.get(projectId);
  const project = projectRes.data;
  const filesRes = await localProjects.getFiles(projectId);
  const existingFiles = (filesRes.data || [])
    .slice(0, 6)
    .map((f) => `--- ${f.path} ---\n${(f.content || '').slice(0, 900)}`)
    .join('\n\n');

  const systemPrompt = `${AGENT_PROMPTS[agentType] || AGENT_PROMPTS.planner}

Return ONLY valid JSON matching this schema:
{
  "summary": "2-3 sentence summary of what you built",
  "files": [{ "path": "/path/to/file", "content": "full file contents" }],
  "decisions": [{ "title": "Decision title", "rationale": "Why this was chosen", "tags": ["tag1"] }],
  "memories": [{ "type": "context", "title": "Memory title", "content": "Key context to remember", "tags": ["tag1"] }]
}`;

  const userMessage = `Project: ${project.name}
Description: ${project.description || 'N/A'}
Task: ${userPrompt}

Existing project files:
${existingFiles || '(none yet)'}`;

  try {
    const result = await callOpenRouter({
      model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage },
      ],
    });

    const parsed = parseAgentJson(result.content, agentType);
    const duration = ((performance.now() - startedAt) / 1000).toFixed(1);

    if (parsed.files.length > 0) {
      localProjects.upsertFiles(projectId, parsed.files);
    }
    if (parsed.decisions.length > 0) {
      localProjects.addDecisions(projectId, parsed.decisions);
    }
    if (parsed.memories.length > 0) {
      localProjects.addMemories(projectId, parsed.memories);
    }

    const nextStatus =
      agentType === 'documentation'
        ? 'deployed'
        : agentType === 'reviewer' || agentType === 'testing'
        ? 'review'
        : 'in_progress';

    localProjects.addRun(
      projectId,
      {
        id: `run-${Date.now()}`,
        agent_type: agentType,
        status: 'completed',
        duration,
        tokens_used: result.tokensUsed,
        model: result.modelUsed,
        created_at: new Date().toISOString(),
      },
      nextStatus
    );

    localProjects.addNotification(
      `${agentType.replace('_', ' ')} completed`,
      `${project.name}: ${parsed.summary.slice(0, 120)}`,
      'success'
    );

    onEvent?.({
      agent: agentType,
      type: 'agent_complete',
      output: `${parsed.summary}\n\nGenerated ${parsed.files.length} file(s) · ${result.tokensUsed} tokens · Key #${result.keyIndex} (${result.modelUsed})`,
      files: parsed.files,
    });

    return parsed;
  } catch (err) {
    const duration = ((performance.now() - startedAt) / 1000).toFixed(1);
    localProjects.addRun(projectId, {
      id: `run-${Date.now()}`,
      agent_type: agentType,
      status: 'failed',
      duration,
      tokens_used: 0,
      created_at: new Date().toISOString(),
    });

    onEvent?.({
      agent: agentType,
      type: 'error',
      message: err?.message || 'Agent execution failed',
    });
    throw err;
  }
}

export async function runLocalWorkflow(projectId, userPrompt, onEvent) {
  onEvent?.({
    agent: 'Orchestrator',
    type: 'workflow_start',
    message: `Starting 7-studio BuildX pipeline for: "${userPrompt}"`,
  });

  for (const step of WORKFLOW_STEPS) {
    await runLocalAgent(
      projectId,
      step,
      step === 'planner'
        ? userPrompt
        : `Continue building "${userPrompt}" as the ${step.replace('_', ' ')} specialist using the existing project files.`,
      onEvent
    );
  }

  onEvent?.({
    agent: 'Orchestrator',
    type: 'agent_complete',
    output: 'Full workflow completed! Inspect generated files in the Code tab or open Live Preview.',
  });
}
