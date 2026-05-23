export const AGENTS = {
  apex:   { name: 'APEX',   domain: 'chief-of-staff', desc: 'coordinates all agents, handles briefs and daily routing' },
  merit:  { name: 'MERIT',  domain: 'credit',         desc: 'credit repair, bureau disputes, score monitoring' },
  vault:  { name: 'VAULT',  domain: 'finance',        desc: 'cashflow, expenses, financial health' },
  axiom:  { name: 'AXIOM',  domain: 'projects',       desc: 'IT project manager, network cabling, punch lists' },
  nova:   { name: 'NOVA',   domain: 'communications', desc: 'email drafts, outreach, response backlog' },
  nexus:  { name: 'NEXUS',  domain: 'ops',            desc: 'Cloudflare Workers, servers, deployments' },
  felix:  { name: 'FELIX',  domain: 'revenue',        desc: 'business development, pipeline, proposals' },
  forge:  { name: 'FORGE',  domain: 'engineering',    desc: 'code sprints, deployments, tech debt' },
  ledger: { name: 'LEDGER', domain: 'accounting',     desc: 'invoices, revenue tracking, payables' },
  shield: { name: 'SHIELD', domain: 'security',       desc: 'compliance, audits, access control' },
  oracle: { name: 'ORACLE', domain: 'intel',          desc: 'grants, market signals, competitive intelligence' },
  store:  { name: 'STORE',  domain: 'inventory',      desc: 'materials, equipment, supply chain' },
};

export function isValidAgent(id) { return id in AGENTS; }
