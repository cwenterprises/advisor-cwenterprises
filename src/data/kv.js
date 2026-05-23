const CONFIG_KEY = 'empire:config';

const DEFAULT_DASHBOARD_DATA = {
  merit: {
    score: 0, scoreDelta: 0,
    bureaus: [
      { name: 'EQUIFAX',    score: 0, delta: '+0', color: '#B8642E' },
      { name: 'EXPERIAN',   score: 0, delta: '+0', color: '#1F8A82' },
      { name: 'TRANSUNION', score: 0, delta: '+0', color: '#7E4FA6' },
    ],
    disputes: [],
    nextMoves: [],
    history: [],
  },
  vault: {
    paydex: 0, paydexDelta: 0,
    bureaus: [
      { name: 'D&B PAYDEX',     score: 0, delta: '+0', color: '#1F8A82' },
      { name: 'EXPERIAN INTEL', score: 0, delta: '+0', color: '#B8642E' },
      { name: 'EQUIFAX BIZ',    score: 0, delta: '+0', color: '#7E4FA6' },
    ],
    history: [],
  },
  store: {
    mrr: 0, mrrDelta: 0, subs: 0,
    history: [],
  },
  nova: {
    postsPerMonth: 0, engagement: 0, emailRoi: 0, campaigns: 0,
  },
  axiom: {
    project: '', progress: 0,
    punch: [],
  },
  apex: {
    brief: [],
  },
};

const DEFAULT_CONFIG = {
  businessContext: 'CW Enterprises is an IT services and network cabling company based in Washington state. CW Technologies is the sister brand focused on technology solutions. Active services: network cabling (TIA-568.2-D, Cat6A, OM4 fiber), IT project management, credit repair, business development.',
  agentOverrides: {},
  lifeInputs: { energyLevel: 3, focusBlocks: 0, personalGoals: '' },
  dashboardData: DEFAULT_DASHBOARD_DATA,
};

export async function getConfig(env) {
  const raw = await env.EMPIRE_CONFIG.get(CONFIG_KEY);
  if (!raw) return { ...DEFAULT_CONFIG, dashboardData: { ...DEFAULT_DASHBOARD_DATA } };
  try {
    const stored = JSON.parse(raw);
    return {
      ...DEFAULT_CONFIG,
      ...stored,
      lifeInputs: { ...DEFAULT_CONFIG.lifeInputs, ...stored.lifeInputs || {} },
      dashboardData: deepMerge(DEFAULT_DASHBOARD_DATA, stored.dashboardData || {}),
    };
  } catch {
    return { ...DEFAULT_CONFIG, dashboardData: { ...DEFAULT_DASHBOARD_DATA } };
  }
}

export async function setConfig(env, config) {
  await env.EMPIRE_CONFIG.put(CONFIG_KEY, JSON.stringify(config));
  return config;
}

function deepMerge(defaults, overrides) {
  const result = { ...defaults };
  for (const key of Object.keys(overrides)) {
    if (overrides[key] !== null && typeof overrides[key] === 'object' && !Array.isArray(overrides[key]) && key in defaults && typeof defaults[key] === 'object' && !Array.isArray(defaults[key])) {
      result[key] = deepMerge(defaults[key], overrides[key]);
    } else {
      result[key] = overrides[key];
    }
  }
  return result;
}
