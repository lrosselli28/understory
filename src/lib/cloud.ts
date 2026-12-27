import type { SupabaseClient } from '@supabase/supabase-js';
import { get, set, setCloudSaver, toast, type State } from './store';
import { home } from '../engine/match';
/** Optional backend. With no environment variables the site runs fully on the device.
 *  Both values are safe in client code: row-level security protects the data. */
const url = import.meta.env.VITE_SUPABASE_URL, key = import.meta.env.VITE_SUPABASE_ANON_KEY;
export const cloudReady = !!(url && key);
let client: Promise<SupabaseClient> | undefined;
export const cloud = () => (client ??= import('@supabase/supabase-js').then(m => m.createClient(url!, key!)));

const strip = (s: State) => { const { account: _, chat: __, ...rest } = s; return rest; };
let timer: ReturnType<typeof setTimeout>;
async function push(s: State) {
  const c = await cloud(), { data } = await c.auth.getUser(); if (!data.user) return;
  const { error } = await c.from('student_state').upsert({ user_id: data.user.id, state: strip(s), updated_at: new Date().toISOString() });
  if (error) toast('We couldn’t reach your account. Your changes are safe on this device.');
}
export async function startCloud() {
  if (!cloudReady) return;
  setCloudSaver(s => { clearTimeout(timer); timer = setTimeout(() => push(s), 1200); });
  const c = await cloud();
  c.auth.onAuthStateChange((ev, ses) => {
    if (ev !== 'SIGNED_IN' && ev !== 'INITIAL_SESSION') return; const u = ses?.user; if (!u) return;
    // Run outside the auth callback: calling the client inside it can deadlock.
    setTimeout(async () => {
      if (get().account?.mode === 'cloud' && ev === 'SIGNED_IN') return;
      const { data, error } = await c.from('student_state').select('state').maybeSingle(); if (error) { toast('Signed in, but your saved plan didn’t load. Try refreshing.'); return; }
      const local = get(), account = { name: local.profile.name || u.email!.split('@')[0], email: u.email, mode: 'cloud' as const };
      set(data?.state && !local.profile.done ? { ...data.state, account } : { account }); toast('You’re signed in. Your tree is saved.');
    }, 0);
  });
}
/** Sends a sign-in link by email. There is no password to store or leak. */
export async function signIn(email: string) { const c = await cloud(); const { error } = await c.auth.signInWithOtp({ email, options: { emailRedirectTo: location.origin + location.pathname } }); if (error) throw error; }
export async function signOut() { if (cloudReady) await (await cloud()).auth.signOut(); }
/** Deletes the account and everything stored with it, on the server. */
export async function deleteAccount() { const c = await cloud(), { error } = await c.rpc('delete_my_account'); if (error) throw error; await c.auth.signOut(); }
/** Works from the link in an email, with no sign-in. */
export async function unsubscribe(token: string) { const r = await fetch(`${url}/functions/v1/unsubscribe?token=${encodeURIComponent(token)}`, { method: 'POST' }); if (!r.ok) throw new Error('unsubscribe ' + r.status); }
export async function saveAlerts() {
  if (!cloudReady) return false; const c = await cloud(), { data } = await c.auth.getUser(); if (!data.user) return false; const s = get(), a = s.alerts;
  const { error } = await c.from('alert_prefs').upsert({ user_id: data.user.id, enabled: a.on, frequency: a.freq, kinds: a.kinds, fields: a.fields, regions: a.regions, times: a.times, searches: a.searches, saved: s.saved, free_only: a.free, deadline_reminders: a.deadlines, grade: s.profile.grade, county: home(s.profile)?.county ?? null });
  if (error) throw error; return true;
}
