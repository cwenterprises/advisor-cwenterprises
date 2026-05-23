const ORG = 'cwenterprises';
const ACTIVE_DAYS = 7;

export async function getGithubData(env) {
  try {
    const res = await fetch(
      `https://api.github.com/orgs/${ORG}/repos?per_page=30&sort=pushed`,
      {
        headers: {
          Authorization: `Bearer ${env.GITHUB_TOKEN}`,
          'User-Agent': 'advisor-cwenterprises/1.0',
        },
        signal: AbortSignal.timeout(3000),
      }
    );
    if (!res.ok) return { error: `GitHub API ${res.status}` };
    const repos = await res.json();
    if (!Array.isArray(repos)) return { error: 'Invalid GitHub API response' };
    const cutoff = new Date(Date.now() - ACTIVE_DAYS * 24 * 60 * 60 * 1000).toISOString();
    const active = repos.filter(r => r.pushed_at > cutoff);
    return {
      totalRepos: repos.length,
      activeRepos: active.length,
      recentActivity: active.slice(0, 5).map(r => r.name),
    };
  } catch (e) {
    return { error: e.message };
  }
}
