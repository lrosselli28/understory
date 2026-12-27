import { createClient } from 'npm:@supabase/supabase-js@^2';
import { pickDigest, statusLine, type DigestOpp, type Prefs } from '../_shared/digest.ts';
/** Called once a day by a scheduler. Sends each student's digest when it is due, and nothing when nothing fits. */
const env = (k: string) => { const v = Deno.env.get(k); if (!v) throw new Error(`Missing secret ${k}`); return v; };
const db = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY')), SITE = env('SITE_URL').replace(/\/$/, '');
const esc = (s: string) => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), EVERY = { daily: 1, weekly: 7, monthly: 28 } as const;
const item = (o: DigestOpp) => `<li style="margin:0 0 18px"><a href="${esc(o.url)}" style="font-weight:600;color:#1d7a4c">${esc(o.t)}</a><br>${esc(o.org)}. ${esc(o.kind)}. ${esc(o.cost)}.${o.deadline ? ` Closes ${esc(o.deadline)}.` : ''}<br><small style="color:#52625b">${esc(statusLine(o))}</small></li>`;
const line = (o: DigestOpp) => `- ${o.t} (${o.org})${o.deadline ? `, closes ${o.deadline}` : ''}\n  ${o.url}\n  ${statusLine(o)}`;

Deno.serve(async req => {
  if (req.method !== 'POST' || req.headers.get('authorization') !== `Bearer ${env('CRON_SECRET')}`) return new Response('Not allowed', { status: 401 });
  const now = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date()), count = { sent: 0, quiet: 0, notDue: 0, failed: 0 };
  const { data: opps, error } = await db.from('opportunities').select('*'); if (error) return new Response(error.message, { status: 500 });
  for (let from = 0; ; from += 500) {
    const { data: rows, error: e } = await db.from('alert_prefs').select('*').eq('enabled', true).order('user_id').range(from, from + 499); if (e) return new Response(e.message, { status: 500 });
    for (const r of rows) try {
      const { data: log, error: le } = await db.from('digest_log').select('sent_on, opp_ids').eq('user_id', r.user_id).order('sent_on', { ascending: false }).limit(400); if (le) throw le;
      const freq = r.frequency as Prefs['freq'], last = log[0]?.sent_on; if (last && (Date.parse(now) - Date.parse(last)) / 864e5 < EVERY[freq]) { count.notDue++; continue; }
      const live = (opps as (DigestOpp & { res: string[] | null })[]).filter(o => !o.res || (r.county ? o.res.includes(r.county) : o.res.some(c => c === 'Nassau' || c === 'Suffolk')));
      const d = pickDigest(live, { freq, kinds: r.kinds, fields: r.fields, regions: r.regions, times: r.times, free: r.free_only, deadlines: r.deadline_reminders, grade: r.grade, searches: r.searches }, now, log.flatMap(x => x.opp_ids), r.saved);
      if (!d.closing.length && !d.fresh.length) { count.quiet++; continue; }
      const { data: u, error: ue } = await db.auth.admin.getUserById(r.user_id); if (ue) throw ue; if (!u.user?.email) continue;
      const { error: te } = await db.from('unsubscribe_tokens').upsert({ user_id: r.user_id }, { onConflict: 'user_id', ignoreDuplicates: true }); if (te) throw te;
      const { data: tok, error: ke } = await db.from('unsubscribe_tokens').select('token').eq('user_id', r.user_id).single(); if (ke) throw ke;
      // Claim today before sending. If another run got here first, the insert conflicts and we skip.
      const { error: claim } = await db.from('digest_log').insert({ user_id: r.user_id, sent_on: now, opp_ids: d.fresh.map(o => o.id) }); if (claim) { if (claim.code === '23505') { count.notDue++; continue; } throw claim; }
      const stop = `${SITE}/#unsubscribe-${tok.token}`, subject = d.closing.length ? `${d.closing.length} closing soon` : `${d.fresh.length} ${d.fresh.length === 1 ? 'opportunity that fits' : 'opportunities that fit'} you`;
      const part = (h: string, l: DigestOpp[]) => l.length ? `<h2 style="font-size:19px;margin:26px 0 12px">${h}</h2><ul style="padding-left:18px;margin:0">${l.map(item).join('')}</ul>` : '';
      const html = `<div style="font:16px/1.5 system-ui,sans-serif;color:#10201b;max-width:560px;margin:auto;padding:20px">${part('Closing soon', d.closing)}${part('Fits your interests', d.fresh)}<p style="color:#52625b;font-size:14px;margin-top:30px">Chosen automatically from the interests you set. Confirm dates with the organizer. No activity guarantees college admission.<br><a href="${SITE}/#alerts">Change what you get</a> or <a href="${stop}">unsubscribe</a>.</p><p style="color:#52625b;font-size:13px">${esc(env('MAILING_ADDRESS'))}</p></div>`;
      const text = [d.closing.length ? `CLOSING SOON\n${d.closing.map(line).join('\n')}` : '', d.fresh.length ? `FITS YOUR INTERESTS\n${d.fresh.map(line).join('\n')}` : '', `Chosen automatically. Confirm dates with the organizer.\nUnsubscribe: ${stop}\n${env('MAILING_ADDRESS')}`].filter(Boolean).join('\n\n');
      const res = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { authorization: `Bearer ${env('RESEND_API_KEY')}`, 'content-type': 'application/json', 'idempotency-key': `digest-${r.user_id}-${now}` }, body: JSON.stringify({ from: env('MAIL_FROM'), to: u.user.email, subject, html, text, headers: { 'List-Unsubscribe': `<${env('SUPABASE_URL')}/functions/v1/unsubscribe?token=${tok.token}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' } }) });
      if (!res.ok) { await db.from('digest_log').delete().eq('user_id', r.user_id).eq('sent_on', now); throw new Error(`mail ${res.status}`); }
      count.sent++;
    } catch (e) { count.failed++; console.error('digest failed for one student', e instanceof Error ? e.message : JSON.stringify(e)); }
    if (rows.length < 500) break;
  }
  return Response.json(count, { status: count.failed ? 207 : 200 });
});
