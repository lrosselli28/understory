import { FIELDS, FIELD } from '../data/fields';
import { CAREER } from '../data/careers';
import { OPPS, type Opp } from '../data/opportunities';
import { ORGS, type Org } from '../data/orgs';
import { PROFS, type Prof } from '../data/professors';
import { SCHOOLS } from '../data/schools';
import { FREE, STYLE, nervous, young, type Profile } from './profile';

/** Rank all fields for a student. Returns every field with a score and the reasons behind it. */
export function rankFields(p: Profile) {
  return FIELDS.map(f => {
    let s = 0; const why: string[] = [];
    const i = p.fields.indexOf(f.id); if (i >= 0) { s += 60 - i * 6; why.push('you picked it'); }
    const cs = p.careers.map(c => CAREER[c]).filter(c => c?.field === f.id); if (cs.length) { s += 24 + cs.length * 4; why.push(`it leads toward ${cs[0].name.toLowerCase()}`); }
    const cu = p.curious.filter(c => CAREER[c]?.field === f.id); if (cu.length) { s += 8; why.push('you were curious about work in it'); }
    const w = p.with.filter(x => (f.with as string[]).includes(x)); if (w.length) { s += w.length * 7; why.push(`it involves ${w.map(x => x === 'hands' ? 'working with your hands' : x === 'tech' ? 'technology' : x).join(' and ')}`); }
    const m = p.motive.filter(x => (f.motive as string[]).includes(x)); if (m.length) { s += m.length * 7; why.push('it fits what motivates you'); }
    const v = p.values.filter(x => f.values.includes(x)); s += v.length * 3;
    const sk = p.skills; if ((sk.math ?? 3) >= 4 && f.with.includes('data')) s += 3; if ((sk.writing ?? 3) >= 4 && f.with.includes('ideas')) s += 3; if ((sk.technical ?? 3) >= 4 && f.with.includes('tech')) s += 3; if ((sk.social ?? 3) >= 4 && f.with.includes('people')) s += 3; if ((sk.creativity ?? 3) >= 4 && (f.motive as string[]).includes('create')) s += 4;
    const tk = p.tasks[f.id]; if (tk) { s += tk === 3 ? 24 : tk === 2 ? 5 : -16; if (tk === 3) why.push('you liked the sound of the work'); }
    const lv = p.loves.filter(x => f.subjects.includes(x)); if (lv.length) { s += Math.min(12, lv.length * 5); why.push(`you like ${lv.slice(0, 2).map(x => /^English/.test(x) ? x : x.toLowerCase()).join(' and ')}`); } s -= p.dreads.filter(x => f.subjects.includes(x)).length * 2;
    for (const k of p.free) { const o = FREE[k]; if (o?.w && (f.with as string[]).includes(o.w)) s += 2; if (o?.m && (f.motive as string[]).includes(o.m)) s += 2; }
    return { f, s, why };
  }).sort((a, b) => b.s - a.s);
}
export const topFields = (p: Profile) => { const r = rankFields(p); return { primary: r[0].f, secondary: r[1].f, ranked: r }; };

export const km = (a: { lat: number; lon: number }, b: { lat: number; lon: number }) => {
  const r = Math.PI / 180, x = (b.lon - a.lon) * r * Math.cos((a.lat + b.lat) / 2 * r), y = (b.lat - a.lat) * r; return Math.hypot(x, y) * 6371;
};
export const miles = (k: number) => Math.max(1, Math.round(k * 0.621));
export const home = (p: Profile) => SCHOOLS.find(s => s.id === p.schoolId);
export const countyOf = (p: Profile) => home(p)?.county ?? p.area;

/** With no school chosen we assume Long Island, so a city-only program is never suggested by mistake. */
export const canLive = (o: Opp, county?: string) => !o.res || (county ? o.res.includes(county) : o.res.some(c => c === 'Nassau' || c === 'Suffolk'));
export interface Match { o: Opp; s: number; why: string[]; mi?: number; late: boolean; fits: boolean; block?: string }
export const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
export const daysTo = (iso: string, from = today()) => Math.round((Date.parse(iso + 'T12:00') - Date.parse(from + 'T12:00')) / 864e5);
export const niceDate = (iso: string) => new Date(iso + 'T12:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

export function matchOpps(p: Profile, fieldId?: string, now = today()): Match[] {
  const r = rankFields(p), a = fieldId ?? r[0].f.id, b = r.find(x => x.f.id !== a)!.f.id, h = home(p), county = countyOf(p), city = county === 'New York City';
  return OPPS.map(o => {
    let s = 0; const why: string[] = []; let block: string | undefined;
    if (o.f.includes(a)) { s += 40; why.push(`Fits ${FIELD[a].short.toLowerCase()}`); } else if (o.f.includes(b)) { s += 20; why.push(`Fits your interest in ${FIELD[b].short.toLowerCase()}`); } else if (o.f.includes('*')) { s += 10; why.push('Open to any interest'); }
    const mi = h && o.lat ? miles(km(h, o as { lat: number; lon: number })) : undefined;
    if (mi !== undefined) { s += mi <= 8 ? 16 : mi <= 18 ? 10 : mi <= 35 ? 3 : -8; if (mi <= 18) why.push(`About ${mi} miles from school`); if (p.travel === 'walk' && mi > 12) s -= 6; }
    else if (o.region === 'National' || o.region === 'Global') { s += 6; why.push('Can be done from home or school'); }
    if (!h && county && (o.region === 'New York City' || o.region === 'Long Island')) s += (o.region === 'New York City') === city ? 10 : -6;
    if (p.regions.includes(o.region)) s += 5;
    if (!o.lat && p.scale.length) s += p.scale.includes(o.region === 'Global' ? 'world' : 'nation') ? 7 : p.scale.includes('near') && p.scale.length === 1 ? -8 : 0;
    const way = o.way?.find(x => p.style.includes(x)); if (way) { s += 9; why.push(`You’d like to ${STYLE[way][0].toLowerCase() + STYLE[way].slice(1)}`); }
    if (p.seasons.length && /summer/i.test(o.when)) s += p.seasons.includes('summer') ? 5 : -5;
    if (o.kind === 'Research' && p.contact.includes('research')) s += 6; if (o.kind === 'Volunteer' && p.contact.includes('volunteer')) s += 6;
    if (o.cost === 'Paid to you') { s += p.budget === 0 ? 8 : 4; why.push('Pays you'); }
    if (o.cost === 'High cost') { s -= p.budget === 0 ? 30 : p.budget === 1 ? 12 : 0; if (p.budget < 2) block = 'Costs more than the budget you gave. Ask about aid.'; }
    if (o.reach === 3) { s += p.grade >= 11 ? 4 : -8; if (nervous(p, 'apply')) s -= 6; why.push('Very selective, so treat it as a stretch'); }
    if (young(p) && o.g[0] === 6 && o.g[1] <= 9) { s += 8; why.push('Made for middle school'); }
    if (o.reach === 1) { s += 5; if (p.barriers.includes('experience') || p.barriers.includes('reject')) { s += 5; why.push('No experience needed'); } }
    const late = !!o.deadline && daysTo(o.deadline, now) < 0;
    if (o.deadline && !late) { const d = daysTo(o.deadline, now); if (d <= 75) { s += 5; why.push(`Closes in ${d} ${d === 1 ? 'day' : 'days'}`); } }
    if (o.status === 'dated') s += 3;
    if (late) s -= 40;
    if (o.closed) { s -= 25; why.push('Sign-up has closed for this year, so plan for the next one'); }
    const inGrade = p.grade >= o.g[0] && p.grade <= o.g[1], local = canLive(o, county), fits = inGrade && local;
    if (!fits) { s -= 45; block = !local ? o.res!.includes('New York City') ? 'Only for New York City students' : o.res!.length > 1 ? 'Only for Long Island students' : `Only for ${o.res![0]} County residents` : p.grade < o.g[0] ? `Opens to you in ${gradeWord(o.g[0])}` : 'Not open to your grade'; }
    return { o, s, why, mi, late, fits, block };
  }).sort((x, y) => y.s - x.s);
}
const gradeWord = (g: number) => g > 12 ? 'after graduation' : `${g}th grade`;

/** Professors for a field. The order differs from student to student, so one person doesn't get every email. */
export function matchProfs(p: Profile, fieldId?: string): Prof[] {
  const f = fieldId ?? rankFields(p)[0].f.id, city = countyOf(p) === 'New York City', key = `${p.name}${p.schoolName}${p.goal}${p.wonder}${p.hours}`, mix = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return ((h ^ (h >>> 13)) >>> 0) % 997; };
  const sc = (x: Prof) => (x.f[0] === f ? 2 : 0) + ((x.dept.area === 'New York City') === city ? 1 : 0) + (x.topic ? 0.5 : 0) + mix(key + x.id) / 997 * 1.5;
  return PROFS.filter(x => x.f.includes(f)).sort((a, b) => sc(b) - sc(a));
}
export interface OrgMatch { o: Org; s: number; mi?: number }
export function matchOrgs(p: Profile, fieldId?: string): OrgMatch[] {
  const r = rankFields(p), a = fieldId ?? r[0].f.id, b = r.find(x => x.f.id !== a)!.f.id, h = home(p);
  return ORGS.map(o => {
    let s = o.f[0] === a ? 48 : o.f.includes(a) ? 40 : o.f.includes(b) ? 18 : 0;
    const mi = h ? miles(km(h, o)) : undefined; if (mi !== undefined) s += mi <= 8 ? 14 : mi <= 18 ? 8 : mi <= 35 ? 2 : -10; else if (p.area === 'New York City') s += o.area === 'New York City' ? 12 : -8; else if (o.area === 'New York City') s -= 6;
    if (nervous(p, 'emailProf') && o.type === 'University') s -= 8; if (nervous(p, 'emailProf') && /Nonprofit|Environmental|Library|Museum|Animal/.test(o.type)) s += 6;
    return { o, s, mi };
  }).sort((x, y) => y.s - x.s);
}
