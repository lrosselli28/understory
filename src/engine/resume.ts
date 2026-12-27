import type { Done } from './growth';
import { gradeName, type Profile } from './profile';
export interface Entry { id: string; org: string; role: string; desc: string; hrs: number; wks: number }
/** Matches the length limits students meet on the Common App activities section. */
export const LIMITS = { role: 50, org: 100, desc: 150, count: 10 };
/** Builds entries from real things only: clubs they are in, commitments they named, and work they marked done at the project level. */
export function draftEntries(p: Profile, done: Done[], have: Entry[]): Entry[] {
  const ids = new Set(have.map(e => e.id)), out: Entry[] = [];
  const add = (e: Entry) => { if (!ids.has(e.id)) out.push(e); };
  for (const c of p.clubs) if (c.role !== 'none') add({ id: 'club-' + c.name, org: c.name, role: c.role === 'leader' ? 'Leader' : 'Member', desc: '', hrs: 0, wks: 0 });
  for (const c of p.commitments) add({ id: 'com-' + c.name, org: c.name, role: '', desc: '', hrs: c.hours, wks: 0 });
  for (const d of done) if (d.own || d.stage >= 3) add({ id: 'done-' + d.id, org: d.t.slice(0, LIMITS.org), role: '', desc: '', hrs: 0, wks: 0 });
  return out;
}
/** Gentle nudges toward specific, honest descriptions. */
export function review(e: Entry): string[] {
  const n: string[] = [];
  if (!e.role) n.push('What was your role?');
  if (!e.desc) n.push('Say what you did, starting with a verb.');
  else { if (!/\d/.test(e.desc)) n.push('Is there a true number you could include?'); if (/^(i |my |responsible for|helped with)/i.test(e.desc)) n.push('Start with what you did: “Tested”, “Taught”, “Built”.'); if (/passion|amazing|very|countless/i.test(e.desc)) n.push('Swap the adjective for a fact.'); }
  if (!e.hrs || !e.wks) n.push('Add your honest hours and weeks.');
  return n;
}
export const resumeText = (p: Profile, e: Entry[], honors: string[]) => [`${p.name || '[Name]'}\n${gradeName(p.grade)}${p.schoolName ? `, ${p.schoolName}` : ''}`, e.length ? 'ACTIVITIES\n' + e.map(x => `${[x.role, x.org].filter(Boolean).join(', ')}${x.hrs && x.wks ? ` (${x.hrs} h/week, ${x.wks} weeks/year)` : ''}${x.desc ? '\n' + x.desc : ''}`).join('\n\n') : '', honors.length ? 'HONORS\n' + honors.join('\n') : ''].filter(Boolean).join('\n\n');
