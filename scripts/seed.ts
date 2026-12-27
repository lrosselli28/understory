/** Copies src/data/opportunities.ts into the database. Run it after every directory change: npm run seed */
import { createClient } from '@supabase/supabase-js';
import { CHECKED, OPPS } from '../src/data/opportunities';
const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) throw new Error('Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in your shell. Never put the service key in a file that gets committed.');
const db = createClient(url, key), rows = OPPS.map(o => ({ id: o.id, t: o.t, org: o.org, kind: o.kind, f: o.f, g: o.g, region: o.region, cost: o.cost, deadline: o.deadline ?? null, url: o.url, status: o.status, when: o.when, res: o.res ?? null, checked_on: o.status === 'dated' ? CHECKED : null }));
const { error } = await db.from('opportunities').upsert(rows); if (error) throw error;
const { data, error: e2 } = await db.from('opportunities').select('id'); if (e2) throw e2;
const gone = data.map(d => d.id as string).filter(id => !rows.some(r => r.id === id));
if (gone.length) { const { error: e3 } = await db.from('opportunities').delete().in('id', gone); if (e3) throw e3; }
console.log(`${rows.length} opportunities stored, ${gone.length} removed.`);
