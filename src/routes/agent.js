import { AGENTS, isValidAgent } from '../agents.js';
import { getCloudflareData } from '../data/cloudflare.js';
import { getMissionControlData } from '../data/missioncontrol.js';
import { getConfig } from '../data/kv.js';

export async function handleAgent(id, env) {
  if (!isValidAgent(id)) {
    return new Response(JSON.stringify({ error: 'Unknown agent' }), {
      status: 404,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const domain = AGENTS[id].domain;
  const config = await getConfig(env);
  const dd = config.dashboardData || {};
  let stats = {};

  if (domain === 'projects') {
    const mc = await getMissionControlData(env).catch(() => null);
    if (mc && !mc.error) {
      stats = { activeJobs: mc.activeProjects.length, projects: mc.activeProjects, staleTasks: mc.staleTasks };
    }
    // Overlay user-entered project data
    if (dd.axiom?.project) {
      stats.userProject = { name: dd.axiom.project, progress: dd.axiom.progress, punch: dd.axiom.punch || [] };
    }
  } else if (domain === 'ops') {
    const cf = await getCloudflareData(env).catch(() => null);
    if (cf && !cf.error) stats = cf;
  } else if (domain === 'revenue' || domain === 'chief-of-staff') {
    const mc = await getMissionControlData(env).catch(() => null);
    if (mc && !mc.error) {
      stats = { coldContacts: mc.coldContacts, staleTasks: mc.staleTasks };
    }
  } else if (domain === 'credit' && dd.merit?.score > 0) {
    stats = { ...dd.merit };
  } else if (domain === 'finance' && dd.vault?.paydex > 0) {
    stats = { ...dd.vault };
  } else if (domain === 'inventory' && dd.store?.mrr > 0) {
    stats = { ...dd.store };
  }

  return new Response(JSON.stringify({
    id,
    name: AGENTS[id].name,
    domain,
    stats,
    override: config.agentOverrides?.[id] || null,
  }), { status: 200, headers: { 'Content-Type': 'application/json' } });
}
