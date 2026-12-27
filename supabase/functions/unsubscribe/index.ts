import { createClient } from 'npm:@supabase/supabase-js@^2';
/** One-click unsubscribe. POST only, so link scanners that open every URL cannot unsubscribe someone by accident. */
const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!), cors = { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'POST, OPTIONS' };
Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
  const token = new URL(req.url).searchParams.get('token') ?? ''; if (req.method !== 'POST' || !/^[0-9a-f-]{36}$/i.test(token)) return new Response('Bad request', { status: 400, headers: cors });
  const { data, error } = await db.from('unsubscribe_tokens').select('user_id').eq('token', token).maybeSingle(); if (error) return new Response('Try again', { status: 500, headers: cors });
  if (data) { const { error: e } = await db.from('alert_prefs').update({ enabled: false }).eq('user_id', data.user_id); if (e) return new Response('Try again', { status: 500, headers: cors }); }
  return new Response('Unsubscribed', { headers: cors }); // the same answer for unknown tokens, so they can't be probed
});
