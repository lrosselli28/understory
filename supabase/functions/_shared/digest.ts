/** Picks and formats alert digests. No imports, so the website preview and the email sender share exactly this code. */
export interface DigestOpp { id: string; t: string; org: string; kind: string; f: string[]; g: [number, number]; region: string; cost: string; deadline?: string | null; url: string; status: string; when: string }
export interface Search { field?: string; kind?: string; free?: boolean; q?: string }
export interface Prefs { freq: 'daily' | 'weekly' | 'monthly'; kinds: string[]; fields: string[]; regions: string[]; times: string[]; free: boolean; deadlines: boolean; grade: number; searches: string[] }
export const TIMES: Record<string, string[]> = { 'On my own schedule': ['Competition', 'Community science', 'Publication', 'Scholarship'], 'A few hours a week': ['Volunteer', 'Internship or job', 'Class or workshop', 'Leadership'], 'Summer or intensive': ['Research', 'Summer program'] };
const free = (o: DigestOpp) => o.cost === 'Free' || o.cost === 'Paid to you';
const gap = (iso: string, now: string) => Math.round((Date.parse(iso + 'T12:00Z') - Date.parse(now + 'T12:00Z')) / 864e5);
export const parseSearch = (s: string): Search => { try { return JSON.parse(s); } catch { return { q: s }; } };
export function hits(o: DigestOpp, s: Search) { return (!s.field || o.f.includes(s.field) || o.f.includes('*')) && (!s.kind || o.kind === s.kind) && (!s.free || free(o)) && (!s.q || `${o.t} ${o.org} ${o.kind}`.toLowerCase().includes(s.q.toLowerCase())); }
/** `sent` holds ids from earlier digests, so a student never gets the same suggestion twice. Deadline reminders may repeat. */
export function pickDigest<T extends DigestOpp>(opps: T[], p: Prefs, now: string, sent: string[] = [], saved: string[] = []): { closing: T[]; fresh: T[] } {
  const open = opps.filter(o => (!o.deadline || gap(o.deadline, now) >= 0) && p.grade >= o.g[0] && p.grade <= o.g[1]);
  const wants = (o: T) => (!p.fields.length || o.f.includes('*') || o.f.some(f => p.fields.includes(f))) && (!p.kinds.length || p.kinds.includes(o.kind)) && (!p.regions.length || p.regions.includes(o.region)) && (!p.free || free(o)) && (!p.times.length || p.times.some(t => TIMES[t]?.includes(o.kind)));
  const match = open.filter(o => wants(o) || p.searches.some(s => hits(o, parseSearch(s)))), days = { daily: 7, weekly: 21, monthly: 45 }[p.freq];
  const closing = p.deadlines ? open.filter(o => o.deadline && gap(o.deadline, now) <= days && (saved.includes(o.id) || match.includes(o))).sort((a, b) => a.deadline!.localeCompare(b.deadline!)) : [];
  const score = (o: T) => (o.f.some(f => p.fields.includes(f)) ? 4 : 0) + (o.status === 'dated' ? 2 : 0) + (o.region === 'Long Island' ? 1 : 0);
  const fresh = match.filter(o => !closing.includes(o) && !sent.includes(o.id)).sort((a, b) => score(b) - score(a)).slice(0, p.freq === 'daily' ? 2 : p.freq === 'weekly' ? 5 : 10);
  return { closing, fresh };
}
export const statusLine = (o: DigestOpp) => o.status === 'dated' ? 'Dates looked up in public sources. Confirm them on the official page.' : 'We haven’t confirmed this year’s dates. Check the page before you plan around it.';
