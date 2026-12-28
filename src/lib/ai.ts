import { SYSTEM, contextFor, localReply, type Act } from '../engine/advisor';
import { aiAllowed } from '../engine/profile';
import { cloud, cloudReady } from './cloud';
import { get, pathwayOf, type Msg } from './store';
/** Advisor providers, tried in order:
 *  1. your own server function, which holds the API key
 *  2. the host page's built-in Claude access, when the site is previewed on claude.ai
 *  3. the on-device guide, which always works
 *  No API key ever reaches this file. */
type Sample = (input: { role: 'user' | 'assistant'; content: string }[], o?: { onText?: (e: { text: string }) => void }) => Promise<{ text: string }>;
declare global { interface Window { claude?: { use?: (n: string) => Promise<unknown> } } }
const host: Promise<Sample | null> = (async () => { try { return ((await window.claude?.use?.('sample')) as Sample) ?? null; } catch { return null; } })();
let hostOk = false; host.then(h => { hostOk = !!h; });
export const aiMode = () => (!aiAllowed(get().profile) ? 'device' : cloudReady && get().account?.mode === 'cloud' ? 'server' : hostOk ? 'host' : 'device');
const urgent = /suicid|kill myself|self.?harm|hurt myself|want to die|abus/i;

export async function ask(q: string, onText: (t: string) => void): Promise<{ text: string; via: Msg['via']; acts?: Act[] }> {
  const s = get(), w = pathwayOf(s), ids = s.done.map(d => d.id), local = localReply(q, s.profile, w, ids), device = { text: local.text, via: 'device' as const, acts: local.acts };
  if (urgent.test(q)) return device; // safety replies are fixed text and never wait on a network
  const hist = s.chat.filter(m => m.text !== q || m.who !== 'me').slice(-8).map(m => ({ role: m.who === 'me' ? 'user' as const : 'assistant' as const, content: m.text })); while (hist[0]?.role === 'assistant') hist.shift();
  const context = contextFor(s.profile, w, ids), mode = aiMode();
  try {
    if (mode === 'server') {
      const c = await cloud(), { data } = await c.auth.getSession();
      const r = await fetch(import.meta.env.VITE_SUPABASE_URL + '/functions/v1/advisor', { method: 'POST', headers: { 'content-type': 'application/json', apikey: import.meta.env.VITE_SUPABASE_ANON_KEY!, authorization: 'Bearer ' + data.session?.access_token }, body: JSON.stringify({ context, messages: [...hist, { role: 'user', content: q }] }) });
      if (!r.ok || !r.body) throw new Error('advisor ' + r.status);
      const rd = r.body.pipeThrough(new TextDecoderStream()).getReader(); let t = ''; for (;;) { const { done, value } = await rd.read(); if (done) break; t += value; onText(t); }
      if (!t.trim()) throw new Error('empty reply'); return { text: t, via: 'claude', acts: local.acts };
    }
    const sample = mode === 'host' ? await host : null;
    if (sample) { const { text } = await sample([...hist, { role: 'user', content: `${SYSTEM}\n\nSTUDENT RECORD\n${context}\n\nSTUDENT SAYS\n${q}` }], { onText: e => onText(e.text) }); if (text.trim()) return { text, via: 'claude', acts: local.acts }; }
  } catch (e) { console.warn('Advisor fell back to the on-device guide:', e); }
  return device;
}
