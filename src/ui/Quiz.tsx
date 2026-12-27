import { useState } from 'react';
import { rankFields } from '../engine/match';
import { setProfile, useStore } from '../lib/store';
import { CAREERS } from '../data/careers';
import { Chip, flip } from './bits';
type Opt = { t: string; w?: string; m?: string };
const Q: { q: string; o: Opt[] }[] = [
  { q: 'A free Saturday, no phone. You end up…', o: [{ t: 'Outside, looking at things', w: 'nature' }, { t: 'With people', w: 'people' }, { t: 'Making or fixing something', w: 'hands' }, { t: 'Deep in a book or idea', w: 'ideas' }] },
  { q: 'In a group project, you’re the one who…', o: [{ t: 'Checks whether it’s true', m: 'research' }, { t: 'Makes sure everyone’s okay', m: 'help' }, { t: 'Gets it built', m: 'build' }, { t: 'Makes it look and sound good', m: 'create' }] },
  { q: 'Which problem would keep you reading past midnight?', o: [{ t: 'A pattern hidden in numbers', w: 'data' }, { t: 'A system that won’t work', w: 'tech' }, { t: 'A rule that’s unfair', m: 'influence' }, { t: 'A creature nobody understands', w: 'nature' }] },
  { q: 'Ten years from now, a good day includes…', o: [{ t: 'Someone thanking me', m: 'help' }, { t: 'Discovering something new', m: 'research' }, { t: 'Closing a deal I made happen', m: 'money' }, { t: 'Seeing my work out in the world', m: 'create' }] },
  { q: 'You’d rather be handed…', o: [{ t: 'A spreadsheet', w: 'data' }, { t: 'A toolbox', w: 'hands' }, { t: 'A microphone', m: 'influence' }, { t: 'A blank page', w: 'ideas' }] },
  { q: 'What do people ask you for?', o: [{ t: 'Advice', w: 'people' }, { t: 'Tech help', w: 'tech' }, { t: 'A plan', m: 'build' }, { t: 'An honest opinion', w: 'ideas' }] },
];
export function Quiz({ onDone }: { onDone?: () => void }) {
  const s = useStore(), p = s.profile, [a, setA] = useState<number[]>([]), i = a.length;
  const pick = (k: number) => { const n = [...a, k]; setA(n); if (n.length === Q.length) { const w: Record<string, number> = {}, m: Record<string, number> = {}; n.forEach((x, j) => { const o = Q[j].o[x]; if (o.w) w[o.w] = (w[o.w] ?? 0) + 1; if (o.m) m[o.m] = (m[o.m] ?? 0) + 1; }); const top = (r: Record<string, number>, c: number) => Object.entries(r).sort((x, y) => y[1] - x[1]).slice(0, c).map(x => x[0]); setProfile({ with: [...new Set([...top(w, 2), ...p.with])].slice(0, 3), motive: [...new Set([...top(m, 2), ...p.motive])].slice(0, 3) }); } };
  if (i < Q.length) return <div className="quiz"><p className="fine" role="status">Question {i + 1} of {Q.length}</p><h3>{Q[i].q}</h3><div className="opts">{Q[i].o.map((o, k) => <button key={o.t} onClick={() => pick(k)}>{o.t}</button>)}</div>{i > 0 && <button className="link" onClick={() => setA(a.slice(0, -1))}>Go back one</button>}</div>;
  const r = rankFields(p).slice(0, 5);
  return <div className="quiz"><h3>Five directions worth a small test</h3><p>None of these is a verdict. Pick any you’d spend an afternoon on.</p><div className="sugg">{r.map(({ f, why }) => <div key={f.id}><Chip on={p.fields.includes(f.id)} onClick={() => setProfile({ fields: flip(p.fields, f.id, 5) })}>{f.name}</Chip><p>{why.length ? `Suggested because ${why.filter(x => x !== 'you picked it').slice(0, 2).join(' and ') || 'you picked it'}.` : f.blurb} People here become {CAREERS.filter(c => c.field === f.id).slice(1, 4).map(c => c.name.toLowerCase()).join(', ')} and more.</p></div>)}</div><div className="row">{onDone && <button className="btn" onClick={onDone}>Use these</button>}<button className="link" onClick={() => setA([])}>Start over</button></div></div>;
}
