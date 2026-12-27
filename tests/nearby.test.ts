import { expect, test } from 'vitest';
import { FIELDS } from '../src/data/fields';
import { mapsUrl, NEARBY, placeOrg } from '../src/data/nearby';
import { ORGS } from '../src/data/orgs';
import { coldEmail, lint } from '../src/engine/email';
import { emptyProfile } from '../src/engine/profile';
test('every field has local business kinds, and an email to one reads cleanly', () => { expect(Object.keys(NEARBY).sort()).toEqual(FIELDS.map(f => f.id).sort()); for (const f of FIELDS) { expect(NEARBY[f.id].length).toBe(4); for (const k of NEARBY[f.id]) { expect(k.work && k.ask).toBeTruthy(); const o = placeOrg({ id: 'my-1', name: 'A shop', field: f.id, kind: k.n }); for (const ask of o.asks) expect(lint(coldEmail({ ...emptyProfile(), name: 'Maya', schoolName: 'Test High School' }, o, { ask, noticed: 'your window display', question: 'how you started', proof: '', tone: 'warm' })).filter(x => !x.ok)).toEqual([]); } } });
test('map searches use the town only when known', () => { expect(mapsUrl('Dental offices', 'Setauket')).toContain('Dental%20offices%20near%20Setauket%2C%20NY'); expect(mapsUrl('Dental offices')).toContain('near%20me'); });
test('every field has at least one named company or business', () => { for (const f of FIELDS) expect(ORGS.filter(o => o.f.includes(f.id) && /Company|Local business|Arts venue|Sports/.test(o.type)).length, f.id).toBeGreaterThan(0); });
