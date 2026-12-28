import { describe, expect, it } from 'vitest';
import { FIELDS } from '../src/data/fields';
import { OPP, OPPS } from '../src/data/opportunities';
import { YOUNG } from '../src/data/young';
import { contextFor, localReply } from '../src/engine/advisor';
import { matchOpps } from '../src/engine/match';
import { allSteps, buildPathway } from '../src/engine/pathway';
import { buildTasks, buildWeek, defaultSettings, fourYears } from '../src/engine/planner';
import { AREAS, aiAllowed, emptyProfile, gradeName, type Profile } from '../src/engine/profile';
const NOW = '2026-12-28', mk = (x: Partial<Profile>): Profile => ({ ...emptyProfile(), grade: 6, hours: 3, ...x });
describe('grades 6 and 7', () => {
  it('has a starter project for every field', () => { for (const f of FIELDS) expect(YOUNG[f.id], f.id).toBeTruthy(); expect(gradeName(6)).toBe('6th grade'); });
  it('builds a full plan with no strangers, professors, companies or admissions', () => {
    for (const f of FIELDS) for (const grade of [6, 7]) for (const hours of [1, 3, 6]) for (const area of [undefined, ...AREAS]) {
      const w = buildPathway(mk({ fields: [f.id], grade, hours, area, skills: { communication: 1 }, comfort: { talkTeacher: 1, present: 1 } }), undefined, NOW), s = allSteps(w), t = JSON.stringify(w.phases);
      for (const ph of w.phases) expect(ph.steps.length).toBeGreaterThan(0);
      expect(new Set(s.map(x => x.id)).size).toBe(s.length); expect(t).not.toMatch(/undefined|NaN|[Pp]rofessor|[Pp]rincipal|SAT|[Aa]dmission/);
      for (const x of s) if (x.opp) { const o = OPP[x.opp]; expect(o.g[0], o.t).toBeLessThanOrEqual(grade); expect(o.closed).toBe(false); expect(o.cost).not.toBe('High cost'); expect(o.reach).toBeLessThan(3); if (o.res) expect(o.res.includes(area ?? 'Nassau')).toBe(true); }
    }
  });
  it('offers enough for every field, on Long Island and in the city', () => { for (const f of FIELDS) for (const grade of [6, 7]) for (const area of AREAS) expect(matchOpps(mk({ fields: [f.id], grade, area }), f.id, NOW).filter(m => m.fits && !m.late && (m.o.f.includes(f.id) || m.o.f.includes('*'))).length, `${f.id} ${grade} ${area}`).toBeGreaterThan(1); });
  it('plans years 6 to 9 and leaves out test prep', () => {
    const p = mk({ fields: ['biology'] }), w = buildPathway(p, undefined, NOW); expect(fourYears(p, w).map(y => y.g)).toEqual([6, 7, 8, 9]);
    expect(buildWeek(p, w, { ...defaultSettings, test: true }, []).blocks.some(b => b.kind === 'test')).toBe(false); expect(JSON.stringify(buildTasks(p, w, new Date(2026, 11, 28)))).not.toMatch(/\bAP\b|Regents|SAT/);
  });
  it('steers contact through an adult in the advisor and on the outreach page', () => {
    const p = mk({ fields: ['biology'] }), w = buildPathway(p, undefined, NOW); expect(localReply('can I email a scientist', p, w, []).text).toMatch(/parent, guardian or teacher/); expect(localReply('will I get into Yale', p, w, []).text).toMatch(/years away/); expect(localReply('I want to die', p, w, []).text).toContain('988'); expect(contextFor(p, w)).toMatch(/MIDDLE SCHOOL/);
  });
});
describe('city and closed listings', () => {
  it('gives city students city programs, even when their school is not in the list', () => {
    const top = (area?: string) => matchOpps(mk({ grade: 10, fields: ['biology'], area }), 'biology', NOW).filter(m => m.fits && !m.late).slice(0, 12);
    expect(top('New York City').filter(m => m.o.region === 'New York City').length).toBeGreaterThan(5); expect(top().some(m => m.o.res?.includes('New York City'))).toBe(false); expect(top('New York City').some(m => m.o.res?.includes('Nassau'))).toBe(false);
  });
  it('never puts a closed listing in a plan', () => { for (const f of FIELDS) for (const grade of [6, 7, 8, 9, 10, 11, 12]) for (const s of allSteps(buildPathway(mk({ grade, hours: 10, fields: [f.id] }), undefined, NOW))) if (s.opp) expect(OPP[s.opp].closed).toBe(false); });
  it('gives every confirmed listing a check date', () => { for (const o of OPPS) expect(!!o.checked, o.t).toBe(o.status === 'dated'); });
});
it('keeps generative AI off through 8th grade', () => { expect([6, 7, 8, 9, 12].map(grade => aiAllowed({ grade }))).toEqual([false, false, false, true, true]); });
