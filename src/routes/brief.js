import { getCloudflareData } from '../data/cloudflare.js';
import { getGithubData } from '../data/github.js';
import { getMissionControlData } from '../data/missioncontrol.js';
import { getConfig } from '../data/kv.js';
import { runAdvisor } from '../claude.js';

const EMPTY = { agentStats: {}, insights: [] };

export async function handleBrief(env) {
  const [cfData, ghData, mcData, config] = await Promise.all([
    getCloudflareData(env).catch(e => ({ error: e.message })),
    getGithubData(env).catch(e => ({ error: e.message })),
    getMissionControlData(env).catch(e => ({ error: e.message })),
    getConfig(env),
  ]);

  let result;
  try {
    result = await runAdvisor(
      { cloudflare: cfData, github: ghData, missionControl: mcData },
      config,
      env
    );
  } catch {
    return json(EMPTY);
  }

  result.agentStats ??= {};
  for (const [id, override] of Object.entries(config.agentOverrides || {})) {
    if (override?.chip) result.agentStats[id] = override;
  }
  return json(result);
}

function json(data) {
  return new Response(JSON.stringify(data), {
    status: 200,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
}
