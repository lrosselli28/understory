import { useEffect, useRef, useState } from 'react';
import { ask, aiMode } from '../lib/ai';
import { complete, get, pathwayOf, set, setProfile, setUi, toast, useStore, type Msg } from '../lib/store';
import type { Act } from '../engine/advisor';
import { allSteps } from '../engine/pathway';
import { go } from '../lib/router';
import { Icon, Md } from './bits';
const START = ['What should I do first?', 'I’m nervous about asking a teacher', 'I don’t know what career I want', 'Which deadlines fit me?', 'Why this plan?', 'I have too much going on'];
export function Advisor() {
  const s = useStore(), [q, setQ] = useState(''), [live, setLive] = useState<string>(), end = useRef<HTMLDivElement>(null), inp = useRef<HTMLTextAreaElement>(null), busy = useRef(false);
  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }); }, [s.chat.length, live]); useEffect(() => { inp.current?.focus(); const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setUi({ chat: false }); }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, []);
  const push = (m: Msg) => set(x => ({ chat: [...x.chat, m].slice(-60) }));
  async function send(t: string) { t = t.trim(); if (!t || busy.current) return; busy.current = true; setQ(''); push({ who: 'me', text: t }); setLive(''); try { const r = await ask(t, setLive); push({ who: 'guide', ...r }); } finally { setLive(undefined); busy.current = false; } }
  function act(a: Act) {
    if ('go' in a) { go(a.go); if (innerWidth < 1100) setUi({ chat: false }); }
    else if ('say' in a) send(a.say);
    else if ('set' in a) { setProfile(a.set); if (a.set.fields) set({ active: undefined }); push({ who: 'guide', text: a.note, via: 'device', acts: [{ t: 'Show my updated pathway', go: 'pathway' }] }); toast('Plan updated.'); }
    else { const w = pathwayOf(get()), st = allSteps(w).find(x => x.id === a.done); if (st && !get().done.some(d => d.id === st.id)) { complete(st, w.field.id); send('What’s next?'); } }
  }
  const via = aiMode();
  return <aside className="chat" aria-label="Advisor"><header><div><strong>Your advisor</strong><small>{via === 'device' ? 'On-device guide, built from your answers' : 'Powered by Claude, using your answers'}</small></div><button className="ico" onClick={() => setUi({ chat: false })} aria-label="Close advisor"><Icon n="x" /></button></header>
    <div className="msgs" aria-live="polite">
      <div className="msg guide"><p>Hi{s.profile.name ? ' ' + s.profile.name : ''}. {s.profile.done ? 'I know your plan and what you told us. What’s on your mind?' : 'I’m more useful once you’ve answered a few questions, but ask me anything.'}</p></div>
      {s.chat.map((m, i) => <div key={i} className={'msg ' + m.who}><Md t={m.text} />{m.acts && i === s.chat.length - 1 && <div className="acts">{m.acts.map(a => <button key={a.t} onClick={() => act(a)}>{a.t}</button>)}</div>}{m.who === 'guide' && m.via === 'claude' && <small>Written by AI. Check dates and rules on the official page.</small>}</div>)}
      {live !== undefined && <div className="msg guide">{live ? <Md t={live} /> : <p className="dots" aria-label="Thinking"><i /><i /><i /></p>}</div>}
      {!s.chat.length && <div className="acts first">{START.map(t => <button key={t} onClick={() => send(t)}>{t}</button>)}</div>}<div ref={end} /></div>
    <form onSubmit={e => { e.preventDefault(); send(q); }}><textarea id="chat-q" ref={inp} rows={2} value={q} onChange={e => setQ(e.target.value)} placeholder="Ask about your plan, a fear, a career…" aria-label="Message" onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(q); } }} /><button className="btn" disabled={!q.trim() || live !== undefined}>Send</button></form></aside>;
}
