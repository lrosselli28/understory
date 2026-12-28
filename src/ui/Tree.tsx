import { memo, useEffect, useId, useMemo, useRef, useState } from 'react';
import { points, stageOf, vigor, STAGES, type Done } from '../engine/growth';

type Pt = [number, number];
const G = 560; // ground line
const SEED: Pt = [400, G + 44];
const rad = (d: number) => d * Math.PI / 180, n1 = (n: number) => Math.round(n * 10) / 10, P2 = (p: Pt) => `${n1(p[0])} ${n1(p[1])}`;
const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return ((h >>> 0) % 1000) / 1000; };
const rng = (seed: number) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/** 0 before a, 1 after b, smooth between. Every part of the plant is timed with this. */
const ramp = (x: number, a: number, b: number) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const step = ([x, y]: Pt, a: number, l: number): Pt => [x + Math.sin(rad(a)) * l, y - Math.cos(rad(a)) * l];
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Moves slowly from the old point total to the new one, so a finished step can be watched growing. */
function useGrowth(target: number) {
  const [v, setV] = useState(target), cur = useRef(target);
  useEffect(() => {
    if (calm()) { cur.current = target; setV(target); return; }
    const a = cur.current, ms = 2400 + Math.min(1600, Math.abs(target - a) * 160), t0 = performance.now(); let id = 0;
    const f = (t: number) => { const k = Math.min(1, (t - t0) / ms); cur.current = a + (target - a) * (0.5 - Math.cos(Math.PI * k) / 2); setV(cur.current); if (k < 1) id = requestAnimationFrame(f); };
    if (a !== target) id = requestAnimationFrame(f);
    return () => cancelAnimationFrame(id);
  }, [target]);
  return v;
}

/** A stem that follows a heading along its length and tapers. Returns its outline and its spine. */
function stem(from: Pt, len: number, w0: number, w1: number, heading: (s: number) => number, n = 22) {
  const spine: Pt[] = [from], L: Pt[] = [], R: Pt[] = [];
  for (let i = 0; i < n; i++) spine.push(step(spine[i], heading((i + 0.5) / n), len / n));
  spine.forEach((p, i) => { const s = i / n, a = heading(s), w = (w0 + (w1 - w0) * s) / 2; L.push(step(p, a - 90, w)); R.push(step(p, a + 90, w)); });
  return { spine, d: `M${L.map(P2).join('L')}L${R.reverse().map(P2).join('L')}Z`, line: `M${spine.map(P2).join('L')}` };
}

/* ---------- foliage: four clumps of small leaves, drawn once and reused ---------- */
const CLUMPS = [11, 29, 47, 83].map(seed => {
  const r = rng(seed), leaf = (x: number, y: number, a: number, s: number) => { const at = (dx: number, dy: number) => `${n1(x + dx * Math.cos(a) - dy * Math.sin(a))} ${n1(y + dx * Math.sin(a) + dy * Math.cos(a))}`; return `M${at(0, 0)}Q${at(s * 0.42, -s * 0.5)} ${at(0, -s)}Q${at(-s * 0.42, -s * 0.5)} ${at(0, 0)}Z`; };
  const layer = (n: number, spread: number, ox: number, oy: number, size: number) => Array.from({ length: n }, () => { const t = r() * Math.PI * 2, q = Math.sqrt(r()) * spread, x = Math.cos(t) * q * 1.12 + ox, y = Math.sin(t) * q * 0.82 + oy; return leaf(x, y, Math.atan2(y, x) + Math.PI / 2 + (r() - 0.5) * 1.9, size * (0.7 + r() * 0.6)); }).join('');
  return [layer(95, 88, 4, 12, 31), layer(80, 84, -2, 0, 27), layer(38, 66, -17, -24, 23)];
});
const Defs = memo(({ id }: { id: string }) => <defs>
  <linearGradient id={id + 's'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--sky-a)" /><stop offset="1" stopColor="var(--sky-b)" /></linearGradient>
  <linearGradient id={id + 'w'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--sea-a)" /><stop offset="1" stopColor="var(--sea-b)" /></linearGradient>
  <linearGradient id={id + 't'} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#8b7a69" /><stop offset=".4" stopColor="#75624f" /><stop offset="1" stopColor="#43352a" /></linearGradient>
  <linearGradient id={id + 'e'} gradientUnits="userSpaceOnUse" x1="0" y1={G} x2="0" y2={G + 260}><stop offset="0" stopColor="var(--soil-a)" /><stop offset="1" stopColor="var(--soil-b)" /></linearGradient>
  <linearGradient id={id + 'h'} gradientUnits="userSpaceOnUse" x1="0" y1={G + 34} x2="0" y2={G - 34}><stop offset="0" stopColor="#e9dcc0" /><stop offset=".45" stopColor="#d3cf9f" /><stop offset="1" stopColor="#8ba357" /></linearGradient>
  <radialGradient id={id + 'c'} cx=".36" cy=".3" r=".8"><stop offset="0" stopColor="#a47b52" /><stop offset=".55" stopColor="#7a5433" /><stop offset="1" stopColor="#4b301c" /></radialGradient>
  <radialGradient id={id + 'g'}><stop offset="0" stopColor="var(--sun)" stopOpacity=".95" /><stop offset=".22" stopColor="var(--sun)" stopOpacity=".55" /><stop offset="1" stopColor="var(--sun)" stopOpacity="0" /></radialGradient>
  <radialGradient id={id + 'f'}><stop offset="0" stopColor="var(--cloud)" stopOpacity=".85" /><stop offset="1" stopColor="var(--cloud)" stopOpacity="0" /></radialGradient>
  {CLUMPS.map((c, i) => <g key={i} id={`${id}k${i}`}><path d={c[0]} fill="var(--leaf-lo)" /><path d={c[1]} fill="var(--leaf-mid)" /><path d={c[2]} fill="var(--leaf-hi)" /></g>)}
</defs>);

/** Sky, water and shore. Nothing here moves. */
const Sky = memo(({ id }: { id: string }) => <>
  <rect x="-1200" y="-600" width="3200" height="1200" fill={`url(#${id}s)`} /><circle cx="622" cy="196" r="250" fill={`url(#${id}g)`} style={{ opacity: "var(--glow, 1)" }} />
  {[[120, 150, 150, 26], [210, 168, 120, 18], [610, 292, 170, 17], [470, 98, 130, 14], [720, 120, 150, 20]].map(([x, y, a, b]) => <ellipse key={x} cx={x} cy={y} rx={a} ry={b} fill={`url(#${id}f)`} />)}
  <rect x="-1200" y="430" width="3200" height="140" fill={`url(#${id}w)`} />
  <g stroke="var(--cloud)" strokeWidth="1.4" opacity=".35">{[[60, 446, 70], [260, 452, 40], [520, 444, 120], [690, 456, 60], [330, 470, 90], [590, 480, 50], [470, 494, 70]].map(([x, y, w]) => <path key={x} d={`M${x} ${y}h${w}`} />)}</g>
  <path d="M-1200 470L-200 454Q-20 418 60 424T190 436Q250 446 300 466T360 474L-1200 520z" fill="var(--bluff)" />
  <g className="light" transform="translate(118 304) scale(.94)"><path d="M-12 124L-8 34H8L12 124z" fill="#efece4" /><path d="M-10.6 92L-9.300 62H9.300L10.600 92z" fill="#83493d" /><path d="M2 124L3 34H8L12 124z" fill="#0b2a2a" opacity=".16" /><rect x="-10" y="30" width="20" height="4" fill="#3d4a47" /><rect x="-6" y="17" width="12" height="13" fill="#e9dcae" /><path d="M-8 17Q0 5 8 17z" fill="#3d4a47" /></g>
  <path d="M-1200 520Q-100 502 240 528T800 514T2000 520V600H-1200z" fill="var(--dune)" />
</>);
const Ground = memo(({ id }: { id: string }) => {
  const r = rng(5), blades = Array.from({ length: 330 }, (_, i) => { const x = -560 + i * 5.9 + r() * 5, h = 5 + r() * 11, l = (r() - 0.5) * 9; return `M${n1(x)} ${G + 3}q${n1(l * 0.2)} ${n1(-h * 0.6)} ${n1(l)} ${n1(-h)}`; });
  const stones = Array.from({ length: 64 }, () => { const x = -300 + r() * 1400, y = G + 34 + r() * 160, s = 1.5 + r() * r() * 9; return <path key={x} d={`M${n1(x - s)} ${n1(y)}q${n1(s * 0.2)} ${n1(-s)} ${n1(s * 1.1)} ${n1(-s * 0.8)}t${n1(s)} ${n1(s * 0.7)}t${n1(-s * 0.9)} ${n1(s * 0.7)}t${n1(-s * 1.2)} ${n1(-s * 0.6)}z`} opacity={n1(0.35 + r() * 0.5)} />; });
  return <>
    <path d={`M-1200 ${G}Q0 ${G - 20} 400 ${G - 2}T2000 ${G - 8}V760H-1200z`} fill="var(--grass)" />
    <path d={`M-1200 ${G + 14}Q0 ${G - 4} 400 ${G + 11}T2000 ${G + 8}V1600H-1200z`} fill={`url(#${id}e)`} />
    <path d={`M-1200 ${G + 14}Q0 ${G - 4} 400 ${G + 11}T2000 ${G + 8}V${G + 24}Q1100 ${G + 34} 400 ${G + 27}T-1200 ${G + 30}z`} fill="#000" opacity=".16" />
    <g fill="var(--soil-c)">{stones}</g><path d={blades.join('')} fill="none" stroke="var(--grass)" strokeWidth="1.7" strokeLinecap="round" />
  </>;
});

/* ---------- roots ---------- */
/** One root and its side roots. The shape is fixed; only its reach changes, so roots lengthen instead of jumping about. */
function root(from: Pt, a: number, len: number, w: number, seed: number, depth = 0, out: { d: string; w: number; tip: Pt }[] = []) {
  const r = rng(Math.floor(seed * 1e4) + depth * 77 + 1), wob = (r() - 0.5) * 34, k = r() * 6, h = (s: number) => a + wob * Math.sin(s * 3 + k) + (180 - a) * 0.28 * s, s = stem(from, len, w, w * 0.18, h, 14);
  out.push({ d: s.d, w, tip: s.spine[14] });
  if (depth < 2 && len > 26) for (let i = 0; i < 4 - depth; i++) { const f = 0.25 + i * 0.19 + r() * 0.08, at = s.spine[Math.floor(f * 14)]; root(at, h(f) + (i % 2 ? 1 : -1) * (34 + r() * 26), len * (0.5 - f * 0.28), w * 0.42, seed + i * 0.13 + depth, depth + 1, out); }
  return out;
}

/* ---------- the first weeks: seed to seedling ---------- */
const Cotyledon = ({ at, a, s, side }: { at: Pt; a: number; s: number; side: number }) => <g transform={`translate(${P2(at)}) rotate(${n1(a)}) scale(${n1(s * 10) / 10})`}><path d="M0 0C-3-5-11-10-11-22C-11-33-5-38 0-38S11-33 11-22C11-10 3-5 0 0Z" fill={side < 0 ? '#7f9c4c' : '#93ad5b'} /><path d="M0-2V-33" stroke="#c3d08d" strokeWidth="1" opacity=".7" /></g>;
const TrueLeaf = ({ at, a, s, dark }: { at: Pt; a: number; s: number; dark?: boolean }) => <g transform={`translate(${P2(at)}) rotate(${n1(a)}) scale(${n1(s * 20) / 20})`}><path d="M0 0V-10" stroke="#7d9150" strokeWidth="2.2" /><path d="M0-8C-9-13-15-24-12-36C-9-46-3-51 1-58C4-50 11-45 13-35C15-23 9-13 0-8Z" fill={dark ? 'var(--leaf-lo)' : 'var(--leaf-mid)'} /><path d="M0-8C9-13 15-23 13-35C11-45 4-50 1-58Z" fill="#fff" opacity=".09" /><path d="M0-8Q1-32 1-55M0-18L-8-25M0-18L9-24M1-28L-9-36M1-28L10-35M1-38L-6-45M1-38L7-44" stroke="#dbe5b4" strokeWidth=".9" fill="none" opacity=".6" /></g>;
function Seedling({ id, p, dots }: { id: string; p: number; dots?: (spine: Pt[]) => React.ReactNode }) {
  const split = ramp(p, 0.1, 1.8), down = ramp(p, 0.5, 7), rise = ramp(p, 1.6, 4.6), grow = ramp(p, 3.4, 14), straight = ramp(p, 3.6, 6.6), open = ramp(p, 5.4, 8.6), shed = ramp(p, 4.6, 6);
  const L = 58 * rise + 96 * grow, w = 5.5 + 3 * grow, bend = 172 * (1 - straight), s = stem([400, G + 36], L, w, w * 0.62, t => 3 * Math.sin(t * 5) + bend * ramp(t, 0.42, 0.98)), tip = s.spine[22], face = bend * 1.02 + 3 * Math.sin(5);
  const above = L > 44, coat: Pt = above ? [tip[0] + shed * 34, tip[1] + (G + 1 - tip[1]) * shed ** 2] : SEED, half = (sd: number) => <path d={sd < 0 ? 'M0-21C-13-20-17-8-15 4C-13 15-6 21 0 22Q-5 0 0-21Z' : 'M0-21C13-20 17-8 15 4C13 15 6 21 0 22Q5 0 0-21Z'} transform={`rotate(${n1(-sd * split * 15)} 0 -20)`} fill={`url(#${id}c)`} />;
  const Coat = <g transform={`translate(${P2(coat)}) rotate(${n1(24 + (above ? face - 24 + shed * 95 : 0))}) scale(${above ? 0.62 : 1})`}>{split > 0.02 && !above && <ellipse rx={n1(9 + split * 3)} ry="18" fill="#e6d6ae" />}{half(-1)}{half(1)}<path d="M-9-8q3 9 1 20M8-10q-2 10 0 19" stroke="#2f1c0e" strokeWidth=".9" opacity=".4" fill="none" transform={`scale(${1 + split * 0.12} 1)`} /></g>;
  const tap = down > 0 ? root([400, G + 34], 179, 32 + 92 * down, 5.5 + down * 2.4, 0.31) : [], hairs = down > 0.05 ? Array.from({ length: 26 }, (_, i) => { const y = G + 62 + i * 3.2 * (0.4 + down), l = (4 + ((i * 7) % 5)) * Math.min(1, down * 4); return y < G + 52 + (14 + 96 * down) * 0.72 ? `M400 ${n1(y)}q${n1((i % 2 ? 1 : -1) * l * 0.6)} 1 ${n1((i % 2 ? 1 : -1) * l)} 3` : ''; }).join('') : '';
  return <g>
    {tap.slice(0, down < 0.3 ? 1 : 40).map((r, i) => <path key={i} d={r.d} fill="#e3d3b2" opacity={i ? ramp(down, 0.3, 0.7) : 1} />)}<path d={hairs} stroke="#eee3c9" strokeWidth=".7" fill="none" opacity=".8" />
    {!above && Coat}
    {rise > 0.45 && <path d={`M${400 - 17 * rise} ${G + 5}q8-${n1(9 * rise)} 15-3l4-5l5 5q8-5 12 4z`} fill="var(--soil-a)" />}
    {rise > 0 && <g className="sway"><path d={s.d} fill={`url(#${id}h)`} />
      {above && [-1, 1].map(sd => <Cotyledon key={sd} side={sd} at={tip} a={face + sd * (5 + 66 * open)} s={0.55 + 0.4 * ramp(p, 4.5, 9)} />)}
      {open > 0.4 && [0, 1, 2, 3, 4].map(i => { const k = ramp(p, 6.5 + i * 1.3, 10 + i * 1.6); return k > 0.02 && <TrueLeaf key={i} at={[tip[0], tip[1] - i * 3 * grow]} a={[-60, 57, -22, 30, 3][i] * (0.35 + 0.65 * k)} s={k * (0.92 - i * 0.07)} dark={i > 2} />; })}
      {above && shed < 1 && Coat}{dots?.(s.spine)}</g>}
    {above && shed >= 1 && p < 12 && <g opacity={1 - ramp(p, 9, 12)}>{Coat}</g>}
  </g>;
}

/* ---------- flowers ---------- */
export const BLOOMS = ['#eab6c1', '#ecd7a2', '#c9c0e2', '#e6b698', '#b3cddd'];
const Bloom = ({ at, s, c, turn }: { at: Pt; s: number; c: string; turn: number }) => <g transform={`translate(${P2(at)}) rotate(${n1(turn * 72)}) scale(${n1(s) / 10})`}>{[0, 72, 144, 216, 288].map(a => <path key={a} d="M0 0C-5-2-7.500-8-4.500-11.500Q-2-12.600 0-10.600Q2-12.600 4.500-11.500C7.500-8 5-2 0 0Z" fill={c} stroke="#7a5a52" strokeOpacity=".18" strokeWidth=".5" transform={`rotate(${a + turn * 9})`} />)}<circle r="2" fill="#a8b06a" />{[20, 75, 140, 200, 262, 320].map(a => <circle key={a} cx={n1(Math.cos(rad(a)) * 3.8)} cy={n1(Math.sin(rad(a)) * 3.8)} r=".8" fill="#b98a35" />)}</g>;

export interface TreeProps { done: Done[]; names: Record<string, string>; next?: { t: string; path: string }; roots?: string[]; onPick?: (id: string) => void; onNext?: () => void; picked?: string; mini?: boolean; label?: string }

export function Tree({ done, names, next, roots = [], onPick, onNext, picked, mini, label }: TreeProps) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, ''), pt = points(done), st = stageOf(pt), p = useGrowth(pt), v = vigor(p), paths = useMemo(() => { const a = [...new Set(done.map(d => d.path))]; if (next && !a.length) a.push(next.path); return a; }, [done, next]);
  const press = (f?: () => void) => f ? { role: 'button', tabIndex: 0, onClick: f, onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } } } : {};
  const wood = ramp(p, 12.4, 14.6), age = ramp(p, 14, 80), H = 26 + 455 * v, W = 6 + 50 * Math.max(0, (v - 0.26) / 0.74) ** 1.15, base: Pt = [400, G + 6], n = paths.length, fork = n > 1 ? step(base, 0, H * 0.32) : base, spread = n > 1 ? Math.min(44, 24 + n * 6) : 0;
  const limbs = wood > 0 ? paths.map((path, i) => {
    const mine = done.filter(d => d.path === path), a = n > 1 ? -spread + (2 * spread * i) / (n - 1) : 0, len = (n > 1 ? H * 0.68 : H) * (0.76 + 0.24 * Math.min(1, mine.length / 6)), h0 = hash(path), w0 = n > 1 ? W * 0.68 : W;
    const heading = (s: number) => a * (1 - 0.35 * s) + 10 * Math.sin(s * 4.2 + h0 * 6), trunk = stem(fork, len, w0, Math.max(2, w0 * 0.2), heading), at = (f: number) => trunk.spine[Math.min(22, Math.round(f * 22))];
    // Boughs without a milestone fill the crown. They come in one at a time as the tree gets older.
    const extra = Array.from({ length: 12 }, (_, j) => { const f = 0.36 + 0.6 * (((j * 0.618) + h0) % 1), born = 13 + j * 4.6 * (0.7 + h0 * 0.5), k = ramp(p, born, born + 16); return { key: 'x' + j, f, k, side: j % 2 ? 1 : -1, h: hash(path + j), d: undefined as Done | undefined, bl: 0 }; }).filter(x => x.k > 0.03);
    const own = mine.map((d, j) => ({ key: d.id, f: 0.4 + 0.52 * ((j + 0.7) / Math.max(mine.length, 1)), k: 1, side: (j + i) % 2 ? 1 : -1, h: hash(d.id), d, bl: d.stage }));
    const boughs = [...extra, ...own].map(b => {
      const crown = Math.sin(Math.PI * Math.min(1, 0.3 + b.f * 0.72)) * 0.75 + 0.3, l = (20 + 128 * v + 60 * v ** 3) * crown * (0.72 + 0.4 * b.h) * (b.d ? 0.8 + b.bl * 0.06 : b.k), a0 = heading(b.f) + b.side * (66 - 26 * b.f + 16 * (b.h - 0.5)), s = stem(at(b.f), l, Math.max(1.6, w0 * 0.34 * (1.2 - b.f)), 1.2, t => a0 - b.side * 20 * t + 9 * Math.sin(t * 5 + b.h * 9), 10), r = (13 + 43 * v) * (0.72 + 0.42 * b.h) * (b.d ? 1 : b.k);
      return { ...b, stem: s, end: s.spine[10], mid: s.spine[6], r };
    });
    return { path, trunk, tip: trunk.spine[22], h0, boughs, c: BLOOMS[i % BLOOMS.length], w0 };
  }) : [];
  const nl = limbs.find(l => l.path === next?.path) ?? limbs[0], tipR = 14 + 40 * v, topY = nl ? nl.tip[1] - tipR - 12 : G - 190, bud: Pt = p < 3 ? [446, G + 44] : nl && wood > 0.5 ? [nl.tip[0], topY] : [400, G + 14 - 58 * ramp(p, 1.6, 4.6) - 96 * ramp(p, 3.4, 14) - 34 - 40 * ramp(p, 7, 12)];
  // Seedlings are small, so the view starts close to the soil and backs away as the plant gets taller.
  const zoom = 1 + 1.25 * (1 - ramp(p, 6, 24)), mark: Pt = [400 + (bud[0] - 400) * zoom, G + (bud[1] - G) * zoom];
  const Clump = ({ at, r, h }: { at: Pt; r: number; h: number }) => <use href={`#${id}k${Math.floor(h * 3.99)}`} transform={`translate(${P2(at)}) rotate(${n1((h - 0.5) * 50)}) scale(${Math.round(r * 1.05) / 100})`} />;
  // Where the trunk stands just above the soil, so the root flare meets it.
  const collar = n > 1 || !limbs[0] ? 400 : limbs[0].trunk.spine.reduce((a, q) => (Math.abs(q[1] - G + W * 0.9) < Math.abs(a[1] - G + W * 0.9) ? q : a))[0];
  const main = wood > 0 ? (roots.length ? roots : ['', '', '']).slice(0, 4).map((name, i, a) => { const x = i - (a.length - 1) / 2; return { name, all: root([400 + x * W * 0.3, G + 14], 180 - x * 44, (56 + 112 * v) * (1 - Math.abs(x) * 0.06), 3 + W * 0.36, 0.17 + i * 0.21) }; }) : [];
  return <svg className={'tree' + (mini ? ' mini' : '')} viewBox={mini ? '150 40 500 640' : '0 0 800 760'} preserveAspectRatio="xMidYMax meet" role={onPick ? 'group' : 'img'} aria-label={label ?? `Growth tree, stage ${STAGES[st].n}, ${done.length} ${done.length === 1 ? 'milestone' : 'milestones'}`}>
    <Defs id={id} /><Sky id={id} /><g transform={`translate(400 ${G}) scale(${Math.round(zoom * 1000) / 1000}) translate(-400 ${-G})`}><Ground id={id} />
    {wood < 1 && <g opacity={1 - wood}><Seedling id={id} p={p} dots={onPick && (spine => done.map((d, i) => { const c = spine[Math.round(6 + (14 * (i + 0.5)) / done.length)]; return <g key={d.id} className="node" {...press(() => onPick(d.id))} aria-label={`${d.t}, finished ${d.date}`}><title>{d.t}</title><circle cx={n1(c[0])} cy={n1(c[1])} r="16" fill="transparent" /><circle cx={n1(c[0])} cy={n1(c[1])} r={picked === d.id ? 7 : 4.5} fill="#f6efd8" stroke="#5b6b34" strokeWidth="1.5" /></g>; }))} /></g>}
    {wood > 0 && <g opacity={wood}>
      {main.map((m, i) => <g key={i} fill="#8f7459">{m.all.map((r, j) => <path key={j} d={r.d} opacity={r.w > 2 ? 1 : 0.75} />)}{m.name && !mini && <text x={n1(m.all[0].tip[0])} y={n1(m.all[0].tip[1] + 20)} textAnchor="middle" className="t-root">{m.name}</text>}</g>)}
      <ellipse cx="418" cy={G + 5} rx={n1(W * 1.4 + 90 * v)} ry={n1(4 + 5 * v)} fill="#0b1a14" opacity=".2" />
      <g className="sway">
        {limbs.map(l => <g key={l.path}>{l.boughs.filter(b => b.h > 0.45).map(b => <g key={b.key} opacity=".82"><Clump at={[b.mid[0], b.mid[1] + b.r * 0.1]} r={b.r * 0.92} h={(b.h * 7) % 1} /></g>)}</g>)}
        {n > 1 && <path d={stem(base, H * 0.34, W * 1.15, W * 0.95, () => 0, 8).d} fill={`url(#${id}t)`} />}
        <path d={`M${400 - W * 0.95} ${G + 11}Q${400 - W * 0.56} ${G + 2} ${n1(collar - W * 0.5)} ${n1(G - W * 0.9)}H${n1(collar + W * 0.5)}Q${400 + W * 0.56} ${G + 2} ${400 + W * 1.02} ${G + 12}Z`} fill={`url(#${id}t)`} />
        {limbs.map(l => <g key={l.path}>
          {l.boughs.map(b => <path key={b.key} d={b.stem.d} fill="#5d4c3e" />)}<path d={l.trunk.d} fill={`url(#${id}t)`} />
          {age < 0.35 && <path d={l.trunk.d} fill="#83964f" opacity={n1((1 - age / 0.35) * 7) / 10} />}
          {W > 12 && [-0.3, -0.12, 0.08, 0.27].map((o, i) => <path key={o} d={`M${l.trunk.spine.slice(0, 15 - i * 2).map((q, j) => `${n1(q[0] + o * l.w0 * (1 - j / 26) + Math.sin(j * 2.1 + i * 2) * l.w0 * 0.03)} ${n1(q[1])}`).join('L')}`} fill="none" stroke={i % 2 ? '#2e231b' : '#b3a18d'} strokeWidth={n1(0.8 + W * 0.02)} strokeDasharray={`${9 + i * 5} ${4 + i * 3} ${17 - i * 2} 6`} opacity=".38" />)}
        </g>)}
        {limbs.map((l, i) => <g key={l.path}>{l.boughs.map((b, j) => <g key={b.key} className={b.d ? 'pop' : undefined}><g className="rustle" style={{ animationDelay: `-${n1(b.h * 6)}s`, animationDuration: `${n1(5 + ((j + i) % 4) * 0.9)}s` }}><Clump at={b.end} r={b.r} h={b.h} /></g></g>)}<Clump at={l.tip} r={tipR} h={l.h0} /></g>)}
        {limbs.map(l => <g key={l.path}>{l.boughs.filter(b => b.d).map(b => { const d = b.d!, e = b.end, s = 4.5 + 4.6 * v + d.stage * 0.4; return <g key={d.id} className={'node' + (picked === d.id ? ' on' : '')} {...press(onPick && (() => onPick(d.id)))} aria-label={onPick ? `${d.t}, finished ${d.date}` : undefined}><g className="pop late"><title>{d.t}</title>{onPick && <circle cx={n1(e[0])} cy={n1(e[1])} r="24" fill="transparent" />}{picked === d.id && <circle cx={n1(e[0])} cy={n1(e[1])} r={20 + 8 * v} fill="none" stroke="#fff" strokeWidth="3" />}
          {[[-0.9, 0.35, 0.8, 0.2], [0.85, 0.5, 0.72, 0.6], [0.1, -0.5, 1, 0.9]].slice(d.stage > 2 ? 0 : d.stage > 1 ? 1 : 2).map(([x, y, k, t]) => <Bloom key={x} at={[e[0] + x * s, e[1] + y * s]} s={s * k} c={l.c} turn={t + b.h} />)}</g></g>; })}
          {n > 1 && !mini && <text x={n1(l.tip[0])} y={n1(Math.max(22, l.tip[1] - tipR - 14 - (l === nl && next ? 24 : 0)))} textAnchor="middle" className="t-path">{names[l.path]}</text>}</g>)}
      </g></g>}
    </g>{next && <g className="bud" {...press(onNext)} aria-label={`Next step: ${next.t}`}><circle className="ring" cx={n1(mark[0])} cy={n1(mark[1])} r="12" fill="none" stroke="#fff" strokeWidth="2" /><circle cx={n1(mark[0])} cy={n1(mark[1])} r="6.5" fill="#fff" stroke="#b8506a" strokeWidth="3" />{onNext && <circle cx={n1(mark[0])} cy={n1(mark[1])} r="26" fill="transparent" />}</g>}
  </svg>;
}
