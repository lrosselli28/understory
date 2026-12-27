import { useState } from 'react';
import { CAREER, CAREERS } from '../data/careers';
import { FIELD } from '../data/fields';
import { Icon } from './bits';
export function CareerPick({ value, onChange, prefer = [], id, max = 5 }: { value: string[]; onChange: (v: string[]) => void; prefer?: string[]; id: string; max?: number }) {
  const [q, setQ] = useState(''), t = q.toLowerCase().trim();
  const list = (t ? CAREERS.filter(c => (c.name + ' ' + FIELD[c.field].name + ' ' + c.desc).toLowerCase().includes(t)).sort((a, b) => +b.name.toLowerCase().includes(t) - +a.name.toLowerCase().includes(t)) : prefer.length ? prefer.flatMap(f => CAREERS.filter(c => c.field === f).slice(0, prefer.length > 2 ? 4 : 7)) : CAREERS.filter((_, i) => i % 27 === 3)).filter(c => !value.includes(c.id)).slice(0, 14);
  return <div className="cpick">{value.length > 0 && <div className="chips picked">{value.map(v => <button key={v} className="chip on" onClick={() => onChange(value.filter(x => x !== v))} aria-label={`Remove ${CAREER[v].name}`}>{CAREER[v].name}<Icon n="x" s={14} /></button>)}</div>}
    <input id={id} type="search" value={q} onChange={e => setQ(e.target.value)} placeholder={`Search ${CAREERS.length} careers`} aria-label="Search careers" />
    <div className="chips">{list.map(c => <button key={c.id} className="chip" onClick={() => { onChange([...value, c.id].slice(-max)); setQ(''); }}>{c.name}</button>)}{!list.length && <p>Nothing matches. Try a broader word such as “ocean” or “design”.</p>}</div></div>;
}
