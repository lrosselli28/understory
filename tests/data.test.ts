import { describe, expect, it } from 'vitest';
import { CAREERS, EDU, SETTING } from '../src/data/careers';
import { FIELD, FIELDS } from '../src/data/fields';
import { OPPS } from '../src/data/opportunities';
import { ORGS } from '../src/data/orgs';
import { SCHOOLS } from '../src/data/schools';
import { WAGES } from '../src/data/wages';
const uniq = (a: string[]) => a.filter((x, i) => a.indexOf(x) !== i);
describe('data integrity', () => {
  it('has unique ids', () => { for (const l of [CAREERS, OPPS, ORGS, SCHOOLS, FIELDS]) expect(uniq(l.map(x => x.id))).toEqual([]); });
  it('careers are complete and point at real fields and wages', () => {
    expect(CAREERS.length).toBeGreaterThan(300);
    for (const c of CAREERS) { expect(FIELD[c.field], c.name).toBeTruthy(); expect(EDU[c.edu], c.name).toBeTruthy(); expect(SETTING[c.setting], c.name).toBeTruthy(); expect(c.desc, c.name).toBeTruthy(); if (c.wage) expect(WAGES[c.wage], c.name).toBeTruthy(); }
  });
  it('opportunities and organizations use known fields, https links and plausible coordinates', () => {
    for (const o of [...OPPS, ...ORGS]) { for (const f of o.f) if (f !== '*') expect(FIELD[f], f).toBeTruthy(); expect(o.url).toMatch(/^https:\/\//); if (o.lat) { expect(o.lat).toBeGreaterThan(40); expect(o.lat).toBeLessThan(43); expect(o.lon!).toBeLessThan(-71.7); } }
  });
  it('organizations never carry a personal email address', () => { expect(JSON.stringify(ORGS)).not.toMatch(/@/); });
  it('every field has local organizations and opportunities', () => {
    for (const f of FIELDS) { expect(ORGS.filter(o => o.f.includes(f.id)).length, f.id).toBeGreaterThan(2); expect(OPPS.filter(o => o.f.includes(f.id)).length, f.id).toBeGreaterThan(1); }
  });
});
