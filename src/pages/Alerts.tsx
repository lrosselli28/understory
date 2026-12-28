import { useState } from 'react';
import { hits, parseSearch, pickDigest, statusLine, TIMES } from '../../supabase/functions/_shared/digest';
import { FIELD, FIELDS } from '../data/fields';
import { OPPS } from '../data/opportunities';
import { canLive, daysTo, countyOf, niceDate, topFields, today } from '../engine/match';
import { gradeName, young } from '../engine/profile';
import { cloudReady, saveAlerts, unsubscribe } from '../lib/cloud';
import { set, toast, useStore, withAccount, type Alerts } from '../lib/store';
import { Chip, flip, Icon, Out, PageHead, SaveOpp } from '../ui/bits';
const KINDS = [...new Set(OPPS.map(o => o.kind))], REG = [...new Set(OPPS.map(o => o.region))];
export function AlertsPage() {
  const s = useStore(), a = s.alerts, p = s.profile, [busy, setBusy] = useState(false), t = topFields(p), fields = a.fields.length ? a.fields : p.done || p.fields.length ? [...new Set([...p.fields, t.primary.id])] : [];
  const up = (x: Partial<Alerts>) => set(y => ({ alerts: { ...y.alerts, ...x } })), d = pickDigest(OPPS.filter(o => !o.closed && canLive(o, countyOf(p))), { ...a, fields, grade: p.grade }, today(), [], s.saved), cloud = s.account?.mode === 'cloud';
  const turn = () => withAccount('Alerts need somewhere to live. Save your plan and we’ll keep these settings with it.', async () => { const on = !a.on; set(y => ({ alerts: { ...y.alerts, on, fields } })); if (cloud) { setBusy(true); try { await saveAlerts(); toast(on ? 'Alerts are on. Every email has an unsubscribe link.' : 'Alerts are off.'); } catch { up({ on: !on }); toast('That didn’t save. Try again in a minute.'); } setBusy(false); } else toast(on ? 'Settings saved. New matches will show here when you visit.' : 'Alerts are off.'); });
  const search = (j: string) => { const x = parseSearch(j); return [x.field && FIELD[x.field]?.short, x.kind, x.free && 'free', x.q && `“${x.q}”`].filter(Boolean).join(', '); };
  return <><div className="band tight"><PageHead t="Alerts that only show up when they’re useful"><p>Choose what you want to hear about. The preview is built from today’s directory using exactly the rules the email uses.</p></PageHead></div>
    <div className="band split alerts"><div className="form">
      <fieldset><legend>Interests</legend><div className="chips">{FIELDS.map(f => <Chip key={f.id} on={fields.includes(f.id)} onClick={() => up({ fields: flip(fields, f.id) })}>{f.short}</Chip>)}</div></fieldset>
      <fieldset><legend>Types (none chosen means all)</legend><div className="chips">{KINDS.map(k => <Chip key={k} on={a.kinds.includes(k)} onClick={() => up({ kinds: flip(a.kinds, k) })}>{k}</Chip>)}</div></fieldset>
      <fieldset><legend>Area</legend><div className="chips">{REG.map(k => <Chip key={k} on={a.regions.includes(k)} onClick={() => up({ regions: flip(a.regions, k) })}>{k === 'National' ? 'National, from home' : k === 'Global' ? 'Worldwide, from home' : k}</Chip>)}</div></fieldset>
      <fieldset><legend>Time it takes</legend><div className="chips">{Object.keys(TIMES).map(k => <Chip key={k} on={a.times.includes(k)} onClick={() => up({ times: flip(a.times, k) })}>{k}</Chip>)}</div></fieldset>
      <fieldset><legend>How often</legend><div className="chips">{(['daily', 'weekly', 'monthly'] as const).map(k => <Chip key={k} on={a.freq === k} onClick={() => up({ freq: k })}>{k[0].toUpperCase() + k.slice(1)}</Chip>)}</div></fieldset>
      <label className="chk"><input id="al-free" type="checkbox" checked={a.free} onChange={e => up({ free: e.target.checked })} />Only free or paid-to-you opportunities</label><label className="chk"><input id="al-dl" type="checkbox" checked={a.deadlines} onChange={e => up({ deadlines: e.target.checked })} />Remind me about deadlines</label>
      <p className="fine">Filtered to {gradeName(p.grade)}. <a href="#start">Change grade</a></p>
      {a.searches.length > 0 && <fieldset><legend>Saved searches</legend><ul className="plain">{a.searches.map(j => <li key={j} className="row"><span>{search(j)} ({OPPS.filter(o => hits(o, parseSearch(j))).length})</span><button className="ico" aria-label="Remove search" onClick={() => up({ searches: a.searches.filter(x => x !== j) })}><Icon n="x" s={16} /></button></li>)}</ul></fieldset>}
      <button className={'btn' + (a.on ? ' soft' : '')} onClick={turn} disabled={busy}>{a.on ? 'Turn alerts off' : 'Turn alerts on'}</button>
      <p className="note">{cloud ? `Emails go to ${s.account!.email}. Unsubscribe with one click, here or in any email.` : cloudReady && !young(p) ? 'Sign in with your email to receive these. On this device alone, matches appear on this page.' : 'Email sending isn’t connected in this version. Your settings are saved, and matches appear on this page whenever you visit.'}</p></div>
      <article className="mail" aria-label="Digest preview"><header><small>Preview of your {a.freq} digest</small><h2>{d.closing.length ? `${d.closing.length} closing soon, ${d.fresh.length} to look at` : d.fresh.length ? `${d.fresh.length} that fit you` : 'Nothing worth your time right now'}</h2></header>
        {d.closing.length > 0 && <><h3>Closing soon</h3>{d.closing.map(o => <div key={o.id} className="mi"><strong>{o.t}</strong><span>{o.org}. {niceDate(o.deadline!)}, {daysTo(o.deadline!)} days left.</span><div className="row"><Out href={o.url}>Official page</Out><SaveOpp id={o.id} /></div></div>)}</>}
        {d.fresh.length > 0 && <><h3>Fits your interests</h3>{d.fresh.map(o => <div key={o.id} className="mi"><strong>{o.t}</strong><span>{o.org}. {o.kind}. {o.cost}.</span><small>{statusLine(o)}</small><div className="row"><Out href={o.url}>Official page</Out><SaveOpp id={o.id} /></div></div>)}</>}
        {!d.closing.length && !d.fresh.length && <p>When nothing fits, we don’t send anything. Loosen a filter to see more.</p>}
        <footer>Matching is automatic. Each item says whether its dates have been looked up this cycle.</footer></article></div></>;
}
export function UnsubscribePage({ token }: { token: string }) {
  const [st, setSt] = useState('');
  return <div className="band empty"><h1>{st === 'done' ? 'You’re unsubscribed' : 'Stop these emails?'}</h1><p role="status">{st === 'done' ? 'No more digests. Your plan and tree are still here.' : st === 'fail' ? 'That didn’t work. Try again, or turn alerts off on the Alerts page.' : 'Your plan and tree stay as they are.'}</p>{st !== 'done' && <button className="btn" disabled={st === 'wait'} onClick={async () => { setSt('wait'); try { await unsubscribe(token); set(x => ({ alerts: { ...x.alerts, on: false } })); setSt('done'); } catch { setSt('fail'); } }}>Unsubscribe</button>}</div>;
}
