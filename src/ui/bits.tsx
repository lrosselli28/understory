import { useEffect, useRef, type ReactNode } from 'react';
import { set, setUi, toast, useStore, useUi, withAccount } from '../lib/store';
import { cloudReady, signIn } from '../lib/cloud';
import { useState } from 'react';
import { CHECKED, type Opp } from '../data/opportunities';
import { niceDate } from '../engine/match';
import { young } from '../engine/profile';

export const I = { check: 'M4 12.5l5 5L20 6.5', x: 'M6 6l12 12M18 6L6 18', chat: 'M4 5h16v11H10l-5 4v-4H4z', menu: 'M4 7h16M4 12h16M4 17h16', leaf: 'M12 21v-9M12 14Q4 14 4 6q8 0 8 8zM12 11q0-7 8-7 0 8-8 7z', book: 'M6 4h12v17l-6-4-6 4z', out: 'M8 16L17 7M9 7h8v8', pin: 'M12 21s7-6.6 7-12a7 7 0 1 0-14 0c0 5.400 7 12 7 12zM12 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4z' };
export const Icon = ({ n, s = 20 }: { n: keyof typeof I; s?: number }) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={I[n]} /></svg>;
export const Chip = ({ on, children, onClick, sub }: { on?: boolean; children: ReactNode; onClick: () => void; sub?: string }) => <button type="button" className={'chip' + (on ? ' on' : '')} aria-pressed={!!on} onClick={onClick}><span>{children}{sub && <small>{sub}</small>}</span></button>;
export const flip = <T,>(a: T[], v: T, max = 99) => a.includes(v) ? a.filter(x => x !== v) : a.length >= max ? [...a.slice(1), v] : [...a, v];
export const Out = ({ href, children }: { href: string; children: ReactNode }) => <a href={href} target="_blank" rel="noopener noreferrer" className="out">{children}<Icon n="out" s={15} /></a>;

/** Renders the advisor's light markup as elements, so model text is never treated as HTML. */
export function Md({ t }: { t: string }) {
  const line = (s: string) => s.split(/(\*\*[^*]+\*\*)/).map((x, i) => x.startsWith('**') && x.endsWith('**') ? <strong key={i}>{x.slice(2, -2)}</strong> : x);
  return <>{t.trim().split(/\n{2,}/).map((b, i) => { const l = b.split('\n'); const items = l.filter(x => /^\s*([-*•]|\d+\.)\s/.test(x)); if (!items.length) return <p key={i}>{line(b.replace(/^#+\s*/, ''))}</p>; const lead = l.filter(x => !items.includes(x)); return <div key={i}>{lead.length > 0 && <p>{line(lead.join(' '))}</p>}<ul>{items.map((x, j) => <li key={j}>{line(x.replace(/^\s*([-*•]|\d+\.)\s/, ''))}</li>)}</ul></div>; })}</>;
}
export async function copy(t: string) { try { await navigator.clipboard.writeText(t); toast('Copied.'); } catch { toast('Copying is blocked here. Select the text and copy it by hand.'); } }

export function Dialog({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const r = useRef<HTMLDialogElement>(null); useEffect(() => { const d = r.current!; if (!d.open) d.showModal(); }, []);
  return <dialog ref={r} aria-label={title} onCancel={e => { e.preventDefault(); onClose(); }} onClick={e => { if (e.target === r.current) onClose(); }}><div className="dlg"><button className="ico close" onClick={onClose} aria-label="Close"><Icon n="x" /></button><h2>{title}</h2>{children}</div></dialog>;
}
export function SaveDialog() { const { save } = useUi(); return save ? <SaveForm save={save} /> : null; }
function SaveForm({ save }: { save: string }) {
  const s = useStore(), kid = young(s.profile), cloud = cloudReady && !kid, [name, setName] = useState(s.profile.name), [email, setEmail] = useState(''), [state, setState] = useState('');
  const close = () => setUi({ save: undefined }), device = () => { set(x => ({ account: { name: name || 'You', mode: 'device' }, profile: { ...x.profile, name: name || x.profile.name } })); close(); toast('Saved on this device. Your tree will be here when you come back.'); };
  return <Dialog title="Keep what you’ve started" onClose={close}><p>{save}</p>
    <p>Saving keeps your tree, plan, outreach and schedule between visits. Everything you’ve already done carries over, and it’s free.</p>
    {!kid && <label>What should we call you?<input id="save-name" value={name} onChange={e => setName(e.target.value)} placeholder="First name is enough" autoComplete="given-name" /></label>}
    {cloud && <form onSubmit={async e => { e.preventDefault(); setState('Sending…'); try { await signIn(email); setState('Check your email for a sign-in link.'); } catch { setState('That didn’t send. Check the address and try again.'); } }}><label>Email, to use it on any device<input id="save-email" type="email" required value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" /></label><button className="btn">Email me a sign-in link</button><p role="status">{state}</p></form>}
    <div className="row"><button className={'btn' + (cloud ? ' soft' : '')} onClick={device}>Save on this device</button><button className="link" onClick={close}>Not now</button></div>
    <p className="fine">{cloud ? 'You must be 13 or older to create an account.' : 'This version stores your plan in this browser only. Nothing is sent to us. On a shared computer, erase it from the About page when you’re finished.'}</p></Dialog>;
}
export function OppStatus({ o }: { o: Opp }) { return o.closed ? <span className="tag">Closed for this year</span> : o.status === 'dated' ? <span className="tag ok">Checked {niceDate(o.checked ?? CHECKED)}</span> : <span className="tag">Confirm this year’s dates</span>; }
export function SaveOpp({ id }: { id: string }) { const s = useStore(), on = s.saved.includes(id); return <button className={'btn small ' + (on ? 'done' : 'soft')} aria-pressed={on} onClick={() => withAccount('Save opportunities to compare them and see their deadlines in your planner.', () => { set(x => ({ saved: flip(x.saved, id) })); })}>{on ? 'Saved' : 'Save'}</button>; }
export const PageHead = ({ t, children, side }: { t: string; children?: ReactNode; side?: ReactNode }) => <header className="ph"><div><h1>{t}</h1>{children && <div className="lede">{children}</div>}</div>{side}</header>;
