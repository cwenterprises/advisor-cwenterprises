const COLD_CONTACT_DAYS = 30;
const STALE_TASK_DAYS = 7;

export async function getMissionControlData(env) {
  const db = env.MISSION_CONTROL_DB;
  const now = Math.floor(Date.now() / 1000);
  const coldCutoff = now - COLD_CONTACT_DAYS * 86400;
  const staleCutoff = now - STALE_TASK_DAYS * 86400;
  try {
    const [projects, contacts, staleTasks] = await Promise.all([
      db.prepare('SELECT id, title, status, owner FROM projects WHERE status = ?').bind('active').all(),
      db.prepare(
        'SELECT name, company, last_contact FROM contacts WHERE last_contact IS NOT NULL AND last_contact < ? ORDER BY last_contact ASC LIMIT 8'
      ).bind(coldCutoff).all(),
      db.prepare(
        'SELECT COUNT(*) as cnt FROM project_tasks WHERE status != ? AND updated_at < ?'
      ).bind('done', staleCutoff).first(),
    ]);
    return {
      activeProjects: projects.results.map(p => ({
        id: p.id,
        title: p.title,
        owner: p.owner || 'unassigned',
      })),
      coldContacts: contacts.results.map(c => ({
        name: c.name,
        company: c.company || '',
        daysSince: Math.floor((now - c.last_contact) / 86400),
      })),
      staleTasks: staleTasks?.cnt ?? 0,
    };
  } catch (e) {
    return { error: `Mission Control DB: ${e.message}` };
  }
}
