const ACCOUNT_ID = 'd36b16328f4b3b96ccc38991d6993fae';
const STALE_DAYS = 30;

export async function getCloudflareData(env) {
  try {
    const res = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${ACCOUNT_ID}/workers/scripts`,
      {
        headers: { Authorization: `Bearer ${env.CF_API_TOKEN}` },
        signal: AbortSignal.timeout(3000),
      }
    );
    if (!res.ok) return { error: `CF API ${res.status}` };
    const { result } = await res.json();
    if (!result || !Array.isArray(result)) return { error: 'Invalid CF API response' };
    const cutoff = Date.now() - STALE_DAYS * 24 * 60 * 60 * 1000;
    const stale = result.filter(w => new Date(w.modified_on).getTime() < cutoff);
    return {
      totalWorkers: result.length,
      staleWorkers: stale.length,
      staleWorkerNames: stale.map(w => w.id).slice(0, 5),
    };
  } catch (e) {
    return { error: e.message };
  }
}
