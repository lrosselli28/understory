import { useState } from 'react';
import { COMMON_CLUBS, SCHOOLS } from '../data/schools';
import { AREAS, parseClubs, type Club, type Role } from '../engine/profile';
import { setProfile, useStore } from '../lib/store';
import { Chip, Icon } from './bits';
export function AreaPick() { const p = useStore().profile; return <fieldset><legend>Where are you?</legend><div className="chips">{AREAS.map(a => <Chip key={a} on={p.area === a} onClick={() => setProfile({ area: p.area === a ? undefined : a })}>{a}</Chip>)}</div></fieldset>; }
import { toast } from '../lib/store';
export function SchoolPick() {
  const p = useStore().profile, [q, setQ] = useState(''), t = q.toLowerCase().trim(), hit = t ? SCHOOLS.filter(s => (s.name + ' ' + s.town + ' ' + s.county).toLowerCase().includes(t)).slice(0, 8) : [];
  if (p.schoolName) return <><div className="school-set"><div><strong>{p.schoolName}</strong><span>{SCHOOLS.find(s => s.id === p.schoolId) ? `${SCHOOLS.find(s => s.id === p.schoolId)!.town}, ${SCHOOLS.find(s => s.id === p.schoolId)!.county}` : 'Added by you'}</span></div><button className="link" onClick={() => setProfile({ schoolId: undefined, schoolName: '' })}>Change</button></div>{!p.schoolId && <AreaPick />}</>;
  return <div><input id="school-q" type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Search by school or town" aria-label="Search for your school" autoComplete="off" />{t && <ul className="pick">{hit.map(s => <li key={s.id}><button onClick={() => setProfile({ schoolId: s.id, schoolName: s.name })}><strong>{s.name}</strong><span>{s.town}, {s.county}</span></button></li>)}<li><button onClick={() => setProfile({ schoolId: undefined, schoolName: q.trim() })}><strong>Use “{q.trim()}”</strong><span>My school isn’t listed</span></button></li></ul>}</div>;
}
const ROLE: Record<Role, string> = { none: 'Not in it', member: 'Member', leader: 'I lead it' };
export function ClubEditor({ detail }: { detail?: boolean }) {
  const p = useStore().profile, [n, setN] = useState(''), [paste, setPaste] = useState(''), [open, setOpen] = useState(false);
  const put = (clubs: Club[]) => setProfile({ clubs, clubsKnown: true }), has = (x: string) => p.clubs.some(c => c.name.toLowerCase() === x.toLowerCase());
  const add = (names: string[]) => { const f = names.map(x => x.trim()).filter(x => x && !has(x)); put([...p.clubs, ...f.map(name => ({ name, role: 'none' as const }))]); return f.length; };
  const file = async (f?: File) => { if (!f) return; if (f.size > 1e6 || !/text|csv|html|json/.test(f.type || 'text')) { toast('Use a text or CSV file under 1 MB, or paste the list.'); return; } const raw = await f.text(); setPaste(/<\w+/.test(raw) ? new DOMParser().parseFromString(raw, 'text/html').body.innerText : raw); };
  return <div className="clubs">
    {!!p.clubs.length && <ul className="clublist">{p.clubs.map((c, i) => <li key={c.name}><strong>{c.name}</strong><select id={'role-' + i} aria-label={`Your role in ${c.name}`} value={c.role} onChange={e => put(p.clubs.map((x, j) => j === i ? { ...x, role: e.target.value as Role } : x))}>{Object.entries(ROLE).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>{detail && <input id={'adv-' + i} value={c.advisor ?? ''} placeholder="Advisor (optional)" aria-label={`Advisor of ${c.name}`} onChange={e => put(p.clubs.map((x, j) => j === i ? { ...x, advisor: e.target.value } : x))} />}<button className="ico" aria-label={`Remove ${c.name}`} onClick={() => put(p.clubs.filter((_, j) => j !== i))}><Icon n="x" s={18} /></button></li>)}</ul>}
    <form className="inline" onSubmit={e => { e.preventDefault(); if (n.trim()) { add([n]); setN(''); } }}><input id="club-n" value={n} onChange={e => setN(e.target.value)} placeholder="Club, sport, program or organization" aria-label="Add a club" /><button className="btn soft">Add</button></form>
    <p className="fine">Tap any your school has:</p><div className="chips">{COMMON_CLUBS.filter(c => !has(c)).slice(0, detail ? 30 : 18).map(c => <Chip key={c} onClick={() => add([c])}>{c}</Chip>)}</div>
    {open ? <div className="paste"><label>Paste the clubs page from your school’s site<textarea id="club-paste" rows={5} value={paste} onChange={e => setPaste(e.target.value)} placeholder={'Science Club\nMock Trial\nKey Club'} /></label><div className="row"><button className="btn soft" onClick={() => { const f = parseClubs(paste), k = add(f); setPaste(''); setOpen(false); toast(k ? `Added ${k}. Check the list and remove anything that isn’t a club.` : 'No new clubs found in that text.'); }} disabled={!paste.trim()}>Read the list</button><label className="filebtn">Or choose a text file<input type="file" accept=".txt,.csv,.html,text/*" onChange={e => file(e.target.files?.[0])} /></label></div></div> : <button className="link" onClick={() => setOpen(true)}>Paste or upload a whole list</button>}{' '}
    {!p.clubsKnown && <button className="link" onClick={() => put([])}>My school has almost no clubs</button>}{p.clubsKnown && !p.clubs.length && <p className="note">Noted: very few clubs. Your plan will lean on your own projects and local organizations.</p>}
  </div>;
}
