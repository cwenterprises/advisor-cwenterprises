import { getConfig, setConfig } from '../data/kv.js';

export async function handleConfigGet(env) {
  const config = await getConfig(env);
  return new Response(JSON.stringify(config), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}

export async function handleConfigPut(request, env) {
  let body;
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const current = await getConfig(env);
  const updated = {
    businessContext: body.businessContext ?? current.businessContext,
    agentOverrides:  body.agentOverrides  ?? current.agentOverrides,
    lifeInputs: { ...current.lifeInputs, ...(body.lifeInputs || {}) },
    dashboardData: body.dashboardData
      ? deepMerge(current.dashboardData || {}, body.dashboardData)
      : current.dashboardData,
  };
  await setConfig(env, updated);
  return new Response(JSON.stringify(updated), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}

function deepMerge(base, patch) {
  const result = { ...base };
  for (const key of Object.keys(patch)) {
    if (patch[key] !== null && typeof patch[key] === 'object' && !Array.isArray(patch[key]) && typeof base[key] === 'object' && !Array.isArray(base[key])) {
      result[key] = deepMerge(base[key] || {}, patch[key]);
    } else {
      result[key] = patch[key];
    }
  }
  return result;
}
