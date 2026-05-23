import { AGENTS } from './agents.js';

export async function runAdvisor(data, config, env) {
  const system = buildSystem(config);
  const user = buildPrompt(data, config);
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      system,
      messages: [{ role: 'user', content: user }],
    }),
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`Claude API error: ${res.status}`);
  const msg = await res.json();
  const text = msg.content?.[0]?.text;
  if (!text) throw new Error('No response from Claude');
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) throw new Error('No JSON in Claude response');
  return JSON.parse(match[0]);
}

function buildSystem(config) {
  const agentList = Object.entries(AGENTS)
    .map(([id, a]) => `${a.name} (${id}): ${a.desc}`)
    .join('; ');
  return `You are the Advisor for CW Enterprises — an AI chief of staff that analyzes business and personal effectiveness data and returns structured JSON insights.

Business context: ${config.businessContext}

Agent roster: ${agentList}

RESPONSE FORMAT — return ONLY valid JSON, no explanation, no markdown:
{
  "agentStats": {
    "<agentId>": { "chip": "<STAT MAX 18 CHARS UPPERCASE>", "color": "<sky|ochre|crimson|moss>" }
  },
  "insights": [
    { "priority": "<HIGH|MEDIUM|LOW>", "domain": "<DOMAIN>", "text": "<1-2 sentence actionable insight>" }
  ]
}

Color rules: crimson=urgent/stalled/overdue, ochre=active/busy/in-progress, moss=healthy/on-track/clear, sky=neutral/informational.
Chip text: uppercase, max 18 chars, use specific numbers (e.g. "5 ACTIVE JOBS", "$48K STALLED", "ALL CLEAR").
Only include agentStats for agents where you have real data or an override.
Sort insights HIGH first. Max 6 insights. Be specific with names and numbers from the data.`;
}

function buildPrompt(data, config) {
  const lines = [`Data as of ${new Date().toUTCString()}:`];

  if (data.cloudflare && !data.cloudflare.error) {
    const cf = data.cloudflare;
    lines.push(`[OPS/NEXUS] ${cf.totalWorkers} Workers total. ${cf.staleWorkers} undeployed 30+ days: ${cf.staleWorkerNames.join(', ') || 'none'}.`);
  }
  if (data.github && !data.github.error) {
    const gh = data.github;
    lines.push(`[INTEL/ORACLE] GitHub: ${gh.totalRepos} repos. ${gh.activeRepos} active this week: ${gh.recentActivity.join(', ') || 'none'}.`);
  }
  if (data.missionControl && !data.missionControl.error) {
    const mc = data.missionControl;
    if (mc.activeProjects.length) {
      lines.push(`[PROJECTS/AXIOM] Active jobs: ${mc.activeProjects.map(p => `"${p.title}" (owner: ${p.owner})`).join('; ')}.`);
    }
    if (mc.coldContacts.length) {
      lines.push(`[CRM/FELIX] Cold contacts (30+ days no touch): ${mc.coldContacts.map(c => `${c.name} at ${c.company} (${c.daysSince} days)`).join('; ')}.`);
    }
    if (mc.staleTasks > 0) {
      lines.push(`[PROJECTS] ${mc.staleTasks} tasks not updated in 7+ days.`);
    }
  }

  // Dashboard data (user-entered real numbers)
  const dd = config.dashboardData || {};
  if (dd.merit?.score > 0) {
    lines.push(`[CREDIT/MERIT] Personal credit: ${dd.merit.score} (${dd.merit.scoreDelta >= 0 ? '+' : ''}${dd.merit.scoreDelta} pts 30d). Eq: ${dd.merit.bureaus[0]?.score}, Ex: ${dd.merit.bureaus[1]?.score}, TU: ${dd.merit.bureaus[2]?.score}.`);
  }
  if (dd.vault?.paydex > 0) {
    lines.push(`[BUSINESS CREDIT/VAULT] Paydex: ${dd.vault.paydex} (${dd.vault.paydexDelta >= 0 ? '+' : ''}${dd.vault.paydexDelta}). Experian Intel: ${dd.vault.bureaus[1]?.score}, Equifax Biz: ${dd.vault.bureaus[2]?.score}.`);
  }
  if (dd.store?.mrr > 0) {
    lines.push(`[REVENUE/STORE] MRR: $${dd.store.mrr.toLocaleString()} (${dd.store.mrrDelta >= 0 ? '+' : ''}$${dd.store.mrrDelta} this week). Active subscribers: ${dd.store.subs}.`);
  }
  if (dd.axiom?.project) {
    const open = (dd.axiom.punch || []).filter(p => !p.done).length;
    lines.push(`[PROJECT/AXIOM] Active project: "${dd.axiom.project}" at ${Math.round(dd.axiom.progress * 100)}%. ${open} open punch items.`);
  }

  if (config.lifeInputs) {
    const li = config.lifeInputs;
    lines.push(`[LIFE] Energy today: ${li.energyLevel}/5. Focus blocks planned: ${li.focusBlocks}. Goals: ${li.personalGoals || 'not set'}.`);
  }
  if (lines.length === 1) {
    lines.push('[NOTE] All external sources unavailable. Use business context to generate general insights.');
  }
  if (Object.keys(config.agentOverrides || {}).length) {
    lines.push(`User-pinned agent stats (override Claude choices): ${JSON.stringify(config.agentOverrides)}`);
  }
  return lines.join('\n');
}
