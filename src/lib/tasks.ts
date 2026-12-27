import { OPP } from '../data/opportunities';
import { buildTasks, type Task } from '../engine/planner';
import { pathwayOf, type State } from './store';
/** Every dated item in one list: suggested steps, the student's edits and goals, saved opportunities and college deadlines. */
export function tasksOf(s: State): Task[] {
  const ids = new Set(s.done.map(d => d.id)), mine = new Map(s.tasks.map(t => [t.id, t])), gone = new Set(s.hidden), out = new Map<string, Task>();
  for (const t of buildTasks(s.profile, pathwayOf(s), new Date(), 12)) if (!(t.step && gone.has(t.step))) out.set(t.id, t);
  for (const id of s.saved) { const o = OPP[id]; if (o?.deadline && !out.has('d-' + id)) out.set('d-' + id, { id: 'd-' + id, t: `${o.t} closes`, due: o.deadline, kind: 'deadline', d: 'You saved this one.' }); }
  for (const c of s.colleges) if (c.deadline && c.stage === 'applying') out.set('c-' + c.name, { id: 'c-' + c.name, t: `${c.name} application due`, due: c.deadline, kind: 'deadline', d: 'From your college list. Change the date there.' });
  for (const [id, t] of mine) if (!id.startsWith('c-') || out.has(id)) out.set(id, id.startsWith('c-') ? { ...t, due: out.get(id)!.due } : t);
  return [...out.values()].filter(t => !gone.has(t.id)).map(t => ({ ...t, done: t.step ? ids.has(t.step) : t.done })).sort((a, b) => a.due.localeCompare(b.due));
}
