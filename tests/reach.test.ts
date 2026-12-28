import { describe, expect, it } from 'vitest';
import src from '../src/pages/Start.tsx?raw';
import { FIELDS } from '../src/data/fields';
import { anywhere, OPPS } from '../src/data/opportunities';
import { DEPTS, PROF_CHECKED, PROFS } from '../src/data/professors';
import { TASK } from '../src/data/tasks';
import { coldEmail } from '../src/engine/email';
import { matchOpps, matchProfs, rankFields } from '../src/engine/match';
import { allSteps, buildPathway } from '../src/engine/pathway';
import { emptyProfile, SCALE, STYLE, type Profile } from '../src/engine/profile';
const NOW = '2026-12-28', mk = (x: Partial<Profile>): Profile => ({ ...emptyProfile(), grade: 11, ...x });

describe('professors', () => {
  it('lists each person once, with an address at their own university and an official source', () => {
    expect(new Set(PROFS.map(p => p.email)).size).toBe(PROFS.length); expect(PROF_CHECKED).toMatch(/^\d{4}-\d\d-\d\d$/);
    for (const p of PROFS) { expect(p.email, p.name).toMatch(p.dept.school === 'Queens College' ? /^[\w.-]+@qc\.cuny\.edu$/ : /^[\w.-]+@(cs\.)?stonybrook\.edu$/); expect(p.title.length).toBeGreaterThan(5); expect(p.f.every(f => FIELDS.some(x => x.id === f)), p.name).toBe(true); expect(p.id).not.toContain('-'); }
    for (const d of DEPTS) expect(d.url).toMatch(/^https:\/\/www\.(cs\.)?(stonybrook|qc\.cuny)\.edu\//);
  });
  it('covers every field', () => { for (const f of FIELDS) expect(matchProfs(mk({}), f.id).length, f.id).toBeGreaterThanOrEqual(4); });
  it('spreads students across different professors', () => { expect(new Set(Array.from({ length: 40 }, (_, i) => matchProfs(mk({ name: 's' + i }), 'psychology')[0].id)).size).toBeGreaterThan(4); });
  it('comes up in the plan only when a student asks for research or shadowing, and never in grades 6 and 7', () => {
    const link = (p: Profile) => JSON.stringify(buildPathway(p, undefined, NOW)).includes('outreach-professors');
    expect(link(mk({ fields: ['economics'], contact: ['research'] }))).toBe(true); expect(link(mk({ fields: ['economics'] }))).toBe(false); expect(link(mk({ grade: 7, fields: ['economics'], contact: ['research'] }))).toBe(false);
  });
  it('addresses the email to the professor', () => { const x = PROFS[0]; expect(coldEmail(mk({}), { id: x.id, name: x.name, type: 'Professor', area: '', lat: 0, lon: 0, f: x.f, subj: x.topic, asks: ['Informational chat'], angle: '', where: '', url: '' }, { ask: 'Informational chat', noticed: '', question: '', proof: '', tone: 'warm', to: 'Professor ' + x.last }).body).toContain(`Dear Professor ${x.last},`); });
});
describe('national and global activities', () => {
  it('gives every field several to enter from home', () => { for (const f of FIELDS) expect(OPPS.filter(o => anywhere(o) && (o.region === 'National' || o.region === 'Global') && o.f.includes(f.id)).length, f.id).toBeGreaterThanOrEqual(2); });
  it('offers an economics student more than essays', () => { const e = matchOpps(mk({ fields: ['economics'] }), 'economics', NOW).filter(m => anywhere(m.o) && m.o.way && m.o.f.includes('economics')); expect(e.length).toBeGreaterThan(5); expect(new Set(e.flatMap(m => m.o.way!)).size).toBeGreaterThan(2); });
  it('follows how a student likes to work', () => { const top = (style: string[]) => matchOpps(mk({ fields: ['policy'], style }), 'policy', NOW).filter(m => m.o.way && !m.late && !m.o.closed)[0].o.way!; expect(top(['write'])).toContain('write'); expect(top(['perform'])).toContain('perform'); });
  it('uses only known ways of taking part', () => { for (const o of OPPS) for (const w of o.way ?? []) expect(STYLE).toHaveProperty(w); });
});
describe('the longer questions', () => {
  it('has one task for every field', () => { expect(Object.keys(TASK).sort()).toEqual(FIELDS.map(f => f.id).sort()); });
  it('lets the answers change the result', () => {
    const top = (x: Partial<Profile>) => rankFields(mk({ unsure: true, ...x }))[0].f.id;
    expect(top({ tasks: { trades: 3 }, free: ['make'] })).toBe('trades'); expect(top({ loves: ['Economics', 'Statistics', 'Government'], tasks: { economics: 3 } })).toBe('economics');
    const plan = (x: Partial<Profile>) => JSON.stringify(allSteps(buildPathway(mk({ fields: ['climate'], hours: 9, ...x }), undefined, NOW)));
    for (const x of [{ wonder: 'why the bay turns brown' }, { fix: 'lunch waste' }, { snag: 'perfect' }, { crew: 'team' }, { support: ['coach'], comfort: { talkTeacher: 1 }, clubsKnown: true }] as Partial<Profile>[]) expect(plan(x), JSON.stringify(x)).not.toBe(plan(x.comfort ? { comfort: x.comfort, clubsKnown: true } : {}));
    expect(Object.keys(SCALE).length).toBe(3);
  });
  it('takes 10 to 20 minutes, or about 10 in grades 6 and 7', () => {
    const q = [...src.matchAll(/^  \{ id: '(\w+)', part: \d, secs: (\d+)(, when: p => ([^,]+))?/gm)].map(m => ({ id: m[1], s: +m[2], when: m[4] ?? '' })), min = (kid: boolean) => q.filter(x => x.id !== 'quiz' && !(kid && /young|grade >= 9/.test(x.when) && !/p\.unsure/.test(x.when))).reduce((a, x) => a + x.s, 0) / 60;
    expect(q.length).toBe(26); expect(min(false)).toBeGreaterThanOrEqual(10); expect(min(false)).toBeLessThanOrEqual(20); expect(min(true)).toBeGreaterThan(8);
  });
});
