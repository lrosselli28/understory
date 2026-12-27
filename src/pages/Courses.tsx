import { useState } from 'react';
import { gradeName } from '../engine/profile';
import { pathwayOf, set, useStore } from '../lib/store';
import { Icon, PageHead } from '../ui/bits';
const CORE = ['English', 'Math', 'Science', 'Social studies'];
export function CoursesPage() {
  const s = useStore(), w = pathwayOf(s), g = Math.min(12, Math.max(9, s.profile.grade)), [at, setAt] = useState(g), [n, setN] = useState('');
  const put = (gr: number, l: string[]) => set(x => ({ courses: { ...x.courses, [gr]: l } })), list = (gr: number) => s.courses[gr] ?? [], add = (t: string) => { t = t.trim(); if (t && !list(at).includes(t)) put(at, [...list(at), t]); };
  const all = Object.values(s.courses).flat().join(' ').toLowerCase(), ideas = [...new Set([...w.field.subjects, ...w.second.subjects.slice(0, 2)])], missing = w.field.subjects.filter(x => !all.includes(x.toLowerCase())), heavy = [9, 10, 11, 12].filter(x => list(x).filter(c => /\b(AP|IB|college|honors)\b/i.test(c)).length >= 4);
  return <><div className="band tight"><PageHead t="My courses"><p>Sketch four years, then take it to your counselor. Schools differ, so check what yours offers and what you need to graduate.</p></PageHead></div>
    <div className="band"><div className="years cy">{[9, 10, 11, 12].map(x => <section key={x} className={x === at ? 'now' : ''}><h2>{gradeName(x)}</h2>{x === s.profile.grade && <span className="tag ok">This year</span>}<ul>{list(x).map(c => <li key={c}>{c}<button className="ico" aria-label={`Remove ${c} from ${gradeName(x)}`} onClick={() => put(x, list(x).filter(y => y !== c))}><Icon n="x" s={16} /></button></li>)}</ul>{!list(x).length && <p className="fine">Nothing yet</p>}<button className="btn soft small" aria-pressed={x === at} onClick={() => setAt(x)}>{x === at ? 'Adding here' : 'Add here'}</button></section>)}</div>
      <div className="cadds"><h2>Add to {gradeName(at)}</h2><form className="inline cadd" onSubmit={e => { e.preventDefault(); add(n); setN(''); }}><input id="co-n" value={n} onChange={e => setN(e.target.value)} placeholder="AP Biology, Ceramics, Regents Chemistry" aria-label="Course name" /><button className="btn">Add</button></form>
        <p>For {w.field.short.toLowerCase()}, look for:</p><div className="chips">{ideas.filter(x => !list(at).includes(x)).map(x => <button key={x} className="chip" onClick={() => add(x)}>{x}</button>)}</div><p>The usual core:</p><div className="chips">{CORE.filter(x => !list(at).includes(x)).map(x => <button key={x} className="chip" onClick={() => add(x)}>{x}</button>)}</div></div>
      {all && missing.length > 0 && <p className="note">Not on your plan yet for {w.field.short.toLowerCase()}: {missing.join(', ')}. If your school doesn’t offer one, ask about a community college class or a free online course.</p>}{heavy.length > 0 && <p className="note warn">{heavy.map(gradeName).join(' and ')} has four or more advanced classes. Leave room for sleep and for the work in your pathway.</p>}</div></>;
}
