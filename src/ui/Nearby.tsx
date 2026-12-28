import { useState } from 'react';
import { FIELD, FIELDS } from '../data/fields';
import { mapsUrl, NEARBY } from '../data/nearby';
import { young } from '../engine/profile';
import { home, rankFields } from '../engine/match';
import { go } from '../lib/router';
import { set, useStore } from '../lib/store';
import { Out } from './bits';
/** Local business types for a field, each opening a live map search, plus a way to write to one the student found. */
export function Nearby({ field, brief }: { field?: string; brief?: boolean }) {
  const s = useStore(), p = s.profile, town = home(p)?.town, [pick, setPick] = useState<string>(), [name, setName] = useState(''), [kind, setKind] = useState(''), f = pick ?? field ?? rankFields(p)[0].f.id, l = NEARBY[f];
  const write = () => { const n = name.trim(); if (!n) return; const old = s.places.find(x => x.name.toLowerCase() === n.toLowerCase() && x.field === f), id = old?.id ?? 'my-' + Date.now(); if (!old) set({ places: [...s.places, { id, name: n, field: f, kind: kind && l.some(k => k.n === kind) ? kind : l[0].n }] }); setName(''); go('outreach-' + id); };
  if (young(p)) return null; // these links lead to writing to a business
  if (brief) return <><ul className="olist">{l.slice(0, 3).map(k => <li key={k.n}><strong>{k.n}</strong><span>{k.ask}.</span><Out href={mapsUrl(k.n, town)}>Find near {town ?? 'me'}</Out></li>)}</ul><a href="#outreach">Write to one</a></>;
  return <div className="nearby"><div className="nhead"><h2>Local businesses to look for</h2><p>Most small businesses never post an opportunity, but many will talk to a student who asks well. These links search Google Maps{town ? ` around ${town}` : ' around you'}, so you’ll see what’s really there.</p><select id="nb-f" aria-label="Field for local businesses" value={f} onChange={e => { setPick(e.target.value); setKind(''); }}>{FIELDS.map(x => <option key={x.id} value={x.id}>{x.short}</option>)}</select></div>
    <ul className="kinds">{l.map(k => <li key={k.n}><h3>{k.n}</h3><p>{k.ask}.</p><Out href={mapsUrl(k.n, town)}>Find near {town ?? 'me'}</Out></li>)}</ul>
    <form className="found" onSubmit={e => { e.preventDefault(); write(); }}><h3>Found one? Write to them</h3><div className="frow"><label>Business name<input id="nb-n" value={name} maxLength={80} onChange={e => setName(e.target.value)} /></label><label>What kind of place<select id="nb-k" value={kind || l[0].n} onChange={e => setKind(e.target.value)}>{l.map(k => <option key={k.n}>{k.n}</option>)}</select></label><button className="btn">Draft an email</button></div>
      {s.places.length > 0 && <ul className="plain mine">{s.places.map(x => <li key={x.id}><a href={'#outreach-' + x.id}>{x.name}</a>, {FIELD[x.field].short.toLowerCase()} <button className="link" aria-label={`Remove ${x.name}`} onClick={() => set({ places: s.places.filter(y => y.id !== x.id), outreach: s.outreach.filter(y => y.org !== x.id) })}>Remove</button></li>)}</ul>}</form></div>;
}
