/** Growth model for the tree. Points come only from completed real-world steps. */
export interface Done { id: string; t: string; stage: number; date: string; path: string; kind: string; own?: boolean }
export const STAGES = [
  { n: 'Seed', at: 0, d: 'Researching, noticing, forming an idea' }, { n: 'Sprout', at: 4, d: 'Talking to someone, joining in, finding a mentor' }, { n: 'Young plant', at: 14, d: 'Launching a project or initiative' },
  { n: 'Growing tree', at: 34, d: 'Sustaining, publishing and bringing others in' }, { n: 'Mature tree', at: 70, d: 'Lasting impact that doesn’t depend on you alone' },
];
const PTS = [0, 2, 4, 8, 12, 18];
export const points = (d: Done[]) => d.reduce((s, x) => s + PTS[x.stage], 0);
export const stageOf = (pt: number) => STAGES.reduce((a, s, i) => (pt >= s.at ? i : a), 0);
export const toNext = (pt: number) => { const i = stageOf(pt); return i === 4 ? null : { need: STAGES[i + 1].at - pt, name: STAGES[i + 1].n, frac: (pt - STAGES[i].at) / (STAGES[i + 1].at - STAGES[i].at) }; };
/** 0..1 height curve: quick early reward, slower later. */
export const vigor = (pt: number) => 1 - Math.exp(-pt / 42);
