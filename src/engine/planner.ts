import { OPPS } from '../data/opportunities';
import { FIELD } from '../data/fields';
import { matchOpps } from './match';
import { allSteps, type Pathway } from './pathway';
import { gradeName, weaknesses, young, type Profile } from './profile';

export type BlockKind = 'sleep' | 'school' | 'homework' | 'fixed' | 'ec' | 'test' | 'family' | 'free';
export interface Block { id: string; day: number; start: number; end: number; kind: BlockKind; t: string; step?: string; done?: boolean }
export interface PlanSettings { schoolStart: number; schoolEnd: number; bed: number; wake: number; homework: number; test: boolean; exams: boolean; family: number }
export const defaultSettings: PlanSettings = { schoolStart: 7.5, schoolEnd: 14.5, bed: 22.5, wake: 6.5, homework: 2, test: false, exams: false, family: 1 };
export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export const clock = (h: number) => { const m = Math.round((h % 1) * 60), x = Math.floor(h) % 24; return `${x % 12 || 12}${m ? ':' + String(m).padStart(2, '0') : ''} ${x < 12 ? 'am' : 'pm'}`; };

/** Builds a week around what is fixed. EC time is placed last and always leaves protected free time. */
export function buildWeek(p: Profile, w: Pathway, s: PlanSettings, doneIds: string[]): { blocks: Block[]; ec: number; warn?: string } {
  const out: Block[] = []; let n = 0; const add = (day: number, start: number, end: number, kind: BlockKind, t: string, step?: string) => { if (end - start >= 0.25) out.push({ id: 'b' + n++, day, start, end, kind, t, step }); };
  const next: number[] = [];
  for (let d = 0; d < 7; d++) next[d] = d < 5 ? s.schoolEnd + 0.5 : 10;
  for (let d = 0; d < 5; d++) add(d, s.schoolStart, s.schoolEnd, 'school', 'School');
  for (const c of p.commitments) { // spread a commitment over weekdays in sessions of up to two hours
    let left = c.hours, d = 0; const days = [0, 2, 4, 1, 3, 5];
    while (left > 0.2 && d < days.length) { const len = Math.min(2, left), day = days[d++]; if (next[day] + len > s.bed - s.homework - 0.5 && day < 5) continue; add(day, next[day], next[day] + len, 'fixed', c.name); next[day] += len + 0.25; left -= len; }
  }
  for (let d = 0; d < 5; d++) { const din = Math.max(18, next[d]); if (s.family) { add(d, din, din + s.family, 'family', 'Dinner and family'); } }
  const hw = s.homework * (s.exams ? 1.5 : 1), weak = weaknesses(p).includes('academics');
  let budget = Math.max(s.exams ? Math.min(1, p.hours) : p.hours, 0); const total = budget;
  const steps = allSteps(w).filter(x => !doneIds.includes(x.id)), label = (i: number) => steps[i % Math.max(1, Math.min(3, steps.length))];
  let k = 0;
  // Weekday EC sessions of one hour, before dinner, on days with room
  for (const d of [1, 3, 0, 2, 4]) { if (budget < 1 || k >= 3) break; if (next[d] + 1 <= 18 && next[d] + 1 + s.family + hw <= s.bed - 0.5) { const st = label(k++); if (st) add(d, next[d], next[d] + 1, 'ec', st.t, st.id); next[d] += 1.25; budget -= 1; } }
  for (let d = 0; d < 4; d++) { const din = out.filter(b => b.day === d && b.kind !== 'school').reduce((m, b) => Math.max(m, b.end), Math.max(18, next[d])); add(d, din, Math.min(din + hw, s.bed - 0.5), 'homework', weak && d % 2 === 0 ? 'Homework, hardest subject first' : 'Homework'); }
  if (s.test && !young(p)) { add(5, 9, 11, 'test', 'SAT or ACT practice'); next[5] = Math.max(next[5], 11.5); }
  for (const d of [5, 6]) { if (budget <= 0) break; const len = Math.min(2, budget); if (len >= 0.5) { const st = label(k++); if (st) add(d, next[d], next[d] + len, 'ec', st.t, st.id); next[d] += len; budget -= len; } }
  add(6, 16, 16 + hw, 'homework', 'Homework and plan the week');
  add(4, Math.max(19, next[4] + 1), s.bed - 0.5, 'free', 'Nothing planned'); add(5, 14.5, 21, 'free', 'Yours'); 
  const sleep = (24 - s.bed + s.wake) % 24;
  const placed = total - Math.max(0, budget);
  const warn = young(p) && sleep < 9 ? `That leaves ${sleep} hours of sleep. Children up to age 12 need nine to twelve, so move bedtime before adding anything.` : sleep < 8 ? `That leaves ${sleep} hours of sleep. Most teenagers need eight to ten, so move bedtime before adding anything.` : budget >= 1 ? `Only ${placed} of your ${total} hours fit around everything else. That’s useful to know: choose fewer steps.` : s.exams ? 'Exam week: activities are held to one hour so school comes first.' : undefined;
  return { blocks: out, ec: placed, warn };
}
/** Trim overlaps introduced by edits so one day never double-books. */
export const clashes = (b: Block[]) => b.filter(x => b.some(y => y.id !== x.id && y.day === x.day && x.start < y.end && y.start < x.end)).map(x => x.id);

export interface Task { id: string; t: string; due: string; kind: 'step' | 'deadline' | 'goal' | 'season'; done?: boolean; step?: string; d?: string }
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export function buildTasks(p: Profile, w: Pathway, from = new Date(), months = 12): Task[] {
  const out: Task[] = [], span = [[4, 21], [28, 110], [120, 260], [270, 355]];
  w.phases.forEach((ph, i) => ph.steps.forEach((s, j) => { const [a, b] = span[i]; const d = new Date(from); d.setDate(d.getDate() + Math.round(a + (b - a) * (j + 0.5) / ph.steps.length)); const o = s.opp ? OPPS.find(x => x.id === s.opp) : undefined; out.push({ id: 't-' + s.id, t: s.t, due: o?.deadline && o.deadline > iso(from) ? o.deadline : iso(d), kind: o?.deadline ? 'deadline' : 'step', step: s.id, d: s.first }); }));
  const used = new Set(allSteps(w).map(s => s.opp));
  matchOpps(p, w.field.id, iso(from)).filter(m => m.o.deadline && !m.late && !m.o.closed && m.fits && !(young(p) && m.o.reach === 3) && m.s > 25 && !used.has(m.o.id)).slice(0, 5).forEach(m => out.push({ id: 'd-' + m.o.id, t: `${m.o.t} closes`, due: m.o.deadline!, kind: 'deadline', d: 'Suggested because it fits your interests. Remove it if you’re not applying.' }));
  const y = from.getFullYear(), seasons: [number, string, string][] = young(p) ? [[0, 'Summer programs start opening', 'Look at the dates with a parent or guardian.'], [5, 'Choose one summer thing', 'Leave plenty of time for nothing at all.'], [8, 'Club sign-ups', 'Try one you’ve never thought about.'], [9, 'Look at your plan again', 'Has anything changed about what you like?']] : [[0, 'Summer program applications are open', 'Many close between January and March.'], [3, 'AP and Regents review begins', 'Cut activity hours by a third until mid-June.'], [5, 'Choose one summer commitment', 'One thing done well beats a packed calendar.'], [8, 'Club fairs and officer interest', 'Pick up where you left off, or join now.'], [9, 'Review the plan', 'Has anything changed about what you want?'], [10, 'Science fair and spring internship prep', 'Ask teachers early about internal deadlines.']];
  for (const yy of [y, y + 1]) for (const [m, t, d] of seasons) { const dt = new Date(yy, m, 12); if (dt > from) out.push({ id: `s-${yy}-${m}`, t, due: iso(dt), kind: 'season', d }); }
  const lim = new Date(from); lim.setMonth(lim.getMonth() + months); return out.filter(t => t.due <= iso(lim)).sort((a, b) => a.due.localeCompare(b.due));
}
export interface Year { g: number; name: string; theme: string; items: string[]; check: string; state: 'past' | 'now' | 'next' }
export function fourYears(p: Profile, w: Pathway): Year[] {
  const f = FIELD[w.field.id], open = p.unsure || p.careers.length === 0;
  const Y: Omit<Year, 'state' | 'name'>[] = young(p) ? [
    { g: 6, theme: 'Try lots of things', items: ['Visit two clubs', `Do one small ${f.short.toLowerCase()} project`, 'Read about something just because you like it'], check: 'What made you lose track of time?' },
    { g: 7, theme: 'Finish something', items: ['Stick with one club for the year', 'Finish one project and show it to someone', 'Try something you think you’re bad at'], check: 'What would you do again without being asked?' },
    { g: 8, theme: 'Help out', items: ['Do one job that other people count on', 'Teach a younger student something', 'Look at the clubs your high school has'], check: 'What do you want to keep in 9th grade?' },
    { g: 9, theme: 'Start high school', items: ['Visit a few clubs and stay with two', 'Pick classes with your counselor', 'Come back here for the high school version'], check: 'Do you still like the same things? It’s fine if you don’t.' },
  ] : [
    { g: 9, theme: 'Try things', items: ['Visit four clubs and stay with two', open ? 'Spend one afternoon each on three different fields' : `Take one small project in ${f.short.toLowerCase()} to the finish`, 'Read or watch something outside class each week', 'Build steady study habits'], check: 'What did you keep doing without being told to?' },
    { g: 10, theme: 'Go deeper in one or two', items: [w.club ? `Own a job in ${w.club.name}` : 'Ask for one real responsibility', `Finish “${w.project.t.toLowerCase()}”`, 'Have three conversations with adults in the field', 'Look for a summer that teaches you something'], check: 'Would you choose this field again today? Changing is allowed.' },
    { g: 11, theme: 'Make something that matters to others', items: [w.club ? 'Lead an initiative inside the club' : f.launch.t, 'Share the work publicly', 'Plan SAT or ACT once, around your calendar', 'Apply to one or two selective summer programs, and have a plan you like without them'], check: 'Who is better off because of this work?' },
    { g: 12, theme: 'Sustain it and hand it on', items: ['Train the people who will take over', 'Write about what you learned, honestly', 'Keep your fall light enough for applications', 'Finish one thing you started in 9th or 10th grade'], check: 'What do you want to bring with you, and what can you leave behind?' },
  ];
  return Y.map(y => ({ ...y, name: gradeName(y.g), state: y.g < p.grade ? 'past' : y.g === p.grade ? 'now' : 'next' }));
}
