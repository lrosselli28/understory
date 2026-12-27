import { describe, expect, it } from 'vitest';
import { FIELDS } from '../src/data/fields';
import { ORGS } from '../src/data/orgs';
import { SCHOOLS } from '../src/data/schools';
import { localReply, contextFor } from '../src/engine/advisor';
import { coldEmail, lint, schoolScript } from '../src/engine/email';
import { points, stageOf, STAGES } from '../src/engine/growth';
import { matchOpps, topFields } from '../src/engine/match';
import { allSteps, buildPathway } from '../src/engine/pathway';
import { buildTasks, buildWeek, clashes, defaultSettings, fourYears } from '../src/engine/planner';
import { emptyProfile, parseClubs, type Profile } from '../src/engine/profile';
const NOW = '2026-12-27';
const mk = (x: Partial<Profile>): Profile => ({ ...emptyProfile(), ...x });
const maya = mk({ name: 'Maya', grade: 10, fields: ['biology'], schoolName: 'Riverhead High School', schoolId: SCHOOLS.find(s => s.name.startsWith('Riverhead'))!.id, clubsKnown: true, clubs: [{ name: 'Science Club', role: 'none' }], skills: { academics: 5, speaking: 1 }, comfort: { talkTeacher: 1, emailProf: 1 }, barriers: ['no'] });
const ids = (p: Profile) => allSteps(buildPathway(p, undefined, NOW)).map(s => s.id.split(':')[1]);

describe('pathway', () => {
  it('uses an existing club and explains why it is not suggesting a new one', () => {
    const w = buildPathway(maya, undefined, NOW);
    expect(ids(maya)).toContain('join'); expect(ids(maya)).not.toContain('propose'); expect(w.left[0].t).toMatch(/new/i);
  });
  it('proposes a club only when the school has a gap and there is time', () => {
    expect(ids({ ...maya, clubs: [{ name: 'Drama Club', role: 'member' }] })).toContain('propose');
    expect(ids({ ...maya, clubs: [{ name: 'Drama Club', role: 'member' }], hours: 2 })).not.toContain('propose');
  });
  it('moves an existing leader on to launching something', () => { expect(ids({ ...maya, clubs: [{ name: 'Science Club', role: 'leader' }] })).toContain('launch'); });
  it('adds a run-up for frightening steps and drops it once comfortable', () => {
    const p = { ...maya, clubs: [{ name: 'Science Club', role: 'member' as const }] }, find = (q: Profile) => allSteps(buildPathway(q, undefined, NOW)).find(s => s.id.endsWith('advisor'))!;
    expect(find(p).ladder!.length).toBe(7); expect(find({ ...p, comfort: { talkTeacher: 2 } }).ladder!.length).toBe(6); expect(find({ ...p, comfort: { talkTeacher: 4 } }).ladder).toBeUndefined();
  });
  it('asks for the club list when it is unknown', () => { expect(ids({ ...maya, clubsKnown: false, clubs: [] })).toContain('audit'); });
  it('respects time and gives steps at every phase for every field, grade and budget', () => {
    for (const f of FIELDS) for (const grade of [8, 9, 10, 11, 12]) for (const hours of [1, 4, 10]) {
      const w = buildPathway(mk({ fields: [f.id], grade, hours }), undefined, NOW); expect(w.field.id).toBe(f.id);
      for (const ph of w.phases) { expect(ph.steps.length).toBeGreaterThan(0); expect(ph.steps.length).toBeLessThanOrEqual(hours <= 2 ? 2 : hours <= 5 ? 3 : 4); }
      const s = allSteps(w); expect(new Set(s.map(x => x.id)).size).toBe(s.length); expect(JSON.stringify(w)).not.toMatch(/undefined|NaN|\.\.(?!\.)/);
    }
  });
  it('gives different students different plans', () => { const sets = FIELDS.map(f => allSteps(buildPathway(mk({ fields: [f.id] }), undefined, NOW)).map(s => s.t).join()); expect(new Set(sets).size).toBe(FIELDS.length); });
  it('follows a career even when no field was picked', () => { expect(topFields(mk({ careers: ['environmental-economist'], unsure: true })).primary.id).toBe('economics'); });
});
describe('opportunities', () => {
  it('never recommends expired, wrong-grade or graduate-only entries', () => {
    for (const f of FIELDS) for (const grade of [9, 12]) for (const s of allSteps(buildPathway(mk({ fields: [f.id], grade }), undefined, '2027-06-01'))) if (s.opp) { const m = matchOpps(mk({ fields: [f.id], grade }), f.id, '2027-06-01').find(x => x.o.id === s.opp)!; expect(m.fits && !m.late).toBe(true); }
    expect(matchOpps(mk({ grade: 12, fields: ['finance'] }), 'finance', NOW).find(m => m.o.org === 'Bank of America')!.fits).toBe(false);
  });
  it('puts costly programs lower for students with no budget', () => { const at = (b: 0 | 2) => matchOpps(mk({ fields: ['physical'], grade: 11, budget: b }), 'physical', NOW).findIndex(m => m.o.t.startsWith('Garcia')); expect(at(0)).toBeGreaterThan(at(2)); });
});
describe('email', () => {
  const m = { ask: 'Informational chat' as const, noticed: '', question: '', proof: '', tone: 'warm' as const };
  it('leaves a visible blank and flags it when no specific detail is given', () => { const d = coldEmail(maya, ORGS[0], m); expect(d.body).toMatch(/\[/); expect(lint(d)[0].ok).toBe(false); });
  it('passes every check once personalized, for every organization and ask', () => { for (const o of ORGS) for (const ask of o.asks) { const d = coldEmail(maya, o, { ...m, ask, noticed: 'your 2025 report on eelgrass', question: 'how do you choose sites' }); expect(lint(d).filter(x => !x.ok), o.name + ask).toEqual([]); expect(d.body).not.toMatch(/undefined|\.\./); } });
  it('writes school scripts', () => { const s = schoolScript(maya, 'start', 'teacher', 'biology'); expect(s.mail.body).toContain('Maya'); expect(s.push.length).toBe(4); });
});
describe('planner', () => {
  it('never double-books, and keeps activities within the hours given', () => {
    for (const hours of [1, 3, 6, 10]) for (const test of [true, false]) for (const exams of [true, false]) for (const cm of [[], [{ name: 'Soccer', hours: 10 }], [{ name: 'Job', hours: 8 }, { name: 'Band', hours: 4 }]]) {
      const p = { ...maya, hours, commitments: cm }, w = buildWeek(p, buildPathway(p, undefined, NOW), { ...defaultSettings, test, exams }, []);
      expect(clashes(w.blocks).map(i => w.blocks.find(b => b.id === i)), JSON.stringify({ hours, test, exams, cm })).toEqual([]);
      expect(w.blocks.filter(b => b.kind === 'ec').reduce((s, b) => s + b.end - b.start, 0)).toBeLessThanOrEqual(hours); for (const b of w.blocks) expect(b.end).toBeLessThanOrEqual(24);
    }
  });
  it('puts real deadlines on their real dates', () => { const p = mk({ fields: ['physical'], grade: 11 }); const t = buildTasks(p, buildPathway(p, undefined, NOW), new Date(2026, 11, 27)); expect(t.some(x => x.due === '2027-02-05')).toBe(true); });
  it('marks the current year in the four-year plan', () => { expect(fourYears(maya, buildPathway(maya)).find(y => y.state === 'now')!.g).toBe(10); });
});
describe('advisor and growth', () => {
  const w = buildPathway(maya, undefined, NOW), ask = (q: string) => localReply(q, maya, w, []);
  it('answers by intent', () => { expect(ask('what is my next step').text).toContain(allSteps(w)[0].t); expect(ask('I’m scared the teacher will say no').acts![0]).toHaveProperty('set'); expect(ask('will this get me into Yale?').text).toMatch(/can’t predict/); expect(ask('I actually prefer law instead').text).toMatch(/law/); expect(ask('I want to die').text).toContain('988'); });
  it('keeps the school name out of model context', () => { expect(contextFor(maya, w)).not.toContain('Riverhead High'); });
  it('grows through every stage', () => { const d = (n: number, s: number) => Array.from({ length: n }, (_, i) => ({ id: '' + i, t: '', stage: s, date: NOW, path: 'biology', kind: '' })); expect(stageOf(points([]))).toBe(0); expect(STAGES[stageOf(points(d(1, 2)))].n).toBe('Sprout'); expect(stageOf(points([...d(3, 2), ...d(3, 3), ...d(3, 4)]))).toBe(4); });
  it('reads a pasted club list', () => { expect(parseClubs('Clubs\n• Science Club (Advisor: Ms. Lee)\n- Mock Trial\nMock Trial\nContact: 631-555-0100\nKey Club, Robotics')).toEqual(['Science Club', 'Mock Trial', 'Key Club', 'Robotics']); });
});
