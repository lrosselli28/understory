import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { points, stageOf, vigor, STAGES, type Done } from '../engine/growth';

const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return ((h >>> 0) % 1000) / 1000; };
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Eases toward a target so the whole tree visibly grows when a step is finished. */
function useEase(target: number, ms = 1500) {
  const [v, setV] = useState(target), cur = useRef(target);
  useEffect(() => { if (calm()) { cur.current = target; setV(target); return; } const a = cur.current, t0 = performance.now(); let id = 0; const f = (t: number) => { const k = Math.min(1, (t - t0) / ms), e = 1 - (1 - k) ** 3; cur.current = a + (target - a) * e; setV(cur.current); if (k < 1) id = requestAnimationFrame(f); }; id = requestAnimationFrame(f); return () => cancelAnimationFrame(id); }, [target, ms]);
  return v;
}
export const BLOOMS = ['#ff7fa3', '#ffd166', '#b9a2ff', '#ff9d6e', '#8fd3ff'];
const G = 560; // ground line
type Pt = [number, number]; const rad = (d: number) => d * Math.PI / 180;
const step = ([x, y]: Pt, a: number, l: number): Pt => [x + Math.sin(rad(a)) * l, y - Math.cos(rad(a)) * l];
const n1 = (n: number) => Math.round(n * 10) / 10;
/** A tapered, slightly bowed limb drawn as one closed shape. */
function limb(a: Pt, b: Pt, w0: number, w1: number, bow = 0) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, m: Pt = [(a[0] + b[0]) / 2 + nx * bow, (a[1] + b[1]) / 2 + ny * bow], q = (w0 + w1) / 4;
  const p = (x: Pt, s: number) => `${n1(x[0] + nx * s)} ${n1(x[1] + ny * s)}`;
  return `M${p(a, w0 / 2)}Q${p(m, q)} ${p(b, w1 / 2)}L${p(b, -w1 / 2)}Q${p(m, -q)} ${p(a, -w0 / 2)}Z`;
}
function Leaves({ at, r, seed }: { at: Pt; r: number; seed: number }) {
  const c = [0, 1, 2, 3, 4, 5].map(i => { const a = i * 60 + seed * 90; return [at[0] + Math.cos(rad(a)) * r * 0.62, at[1] + Math.sin(rad(a)) * r * 0.42, r * (0.52 + 0.16 * ((seed * 7 + i * 0.37) % 1))]; });
  return <>
    {c.map(([x, y, q], i) => <circle key={'a' + i} cx={n1(x)} cy={n1(y + r * 0.2)} r={n1(q)} fill="var(--leaf-lo)" />)}
    {c.map(([x, y, q], i) => <circle key={'b' + i} cx={n1(x - r * 0.04)} cy={n1(y - r * 0.04)} r={n1(q * 0.93)} fill="var(--leaf-mid)" />)}
    {c.filter(([, y]) => y < at[1] + r * 0.2).map(([x, y, q], i) => <circle key={'c' + i} cx={n1(x - r * 0.16)} cy={n1(y - r * 0.22)} r={n1(q * 0.52)} fill="var(--leaf-hi)" />)}
  </>;
}
function Bloom({ at, s, c }: { at: Pt; s: number; c: string }) {
  return <g transform={`translate(${n1(at[0])} ${n1(at[1])})`}>{[0, 72, 144, 216, 288].map(a => <ellipse key={a} rx={s * 0.42} ry={s * 0.62} cy={-s * 0.55} fill={c} transform={`rotate(${a})`} />)}<circle r={s * 0.3} fill="#fff6d8" /></g>;
}
export interface TreeProps { done: Done[]; names: Record<string, string>; next?: { t: string; path: string }; roots?: string[]; onPick?: (id: string) => void; onNext?: () => void; picked?: string; mini?: boolean; label?: string }

export function Tree({ done, names, next, roots = [], onPick, onNext, picked, mini, label }: TreeProps) {
  const id = useId().replace(/:/g, ''), pt = points(done), st = stageOf(pt), v = useEase(vigor(pt)), paths = useMemo(() => { const p = [...new Set(done.map(d => d.path))]; if (next && !p.length) p.push(next.path); return p; }, [done, next]);
  const H = 26 + 455 * v, W = 5 + 50 * v ** 1.25, base: Pt = [400, G + 3], sprout = pt >= STAGES[1].at || v > 0.085, n = paths.length;
  const fork = n > 1 ? step(base, 0, H * 0.34) : base, spread = n > 1 ? Math.min(46, 24 + n * 7) : 0;
  const limbs = paths.map((p, i) => {
    const mine = done.filter(d => d.path === p), a = n > 1 ? -spread + (2 * spread * i) / (n - 1) : 0, L = (n > 1 ? H * 0.66 : H) * (0.72 + 0.28 * Math.min(1, mine.length / 6)), tip = step(fork, a, L), w0 = n > 1 ? W * 0.62 : W, bow = (i % 2 ? -1 : 1) * L * 0.05;
    const twigs = mine.map((d, j) => { const f = 0.42 + 0.54 * ((j + 0.7) / Math.max(mine.length, 1)), at: Pt = [fork[0] + (tip[0] - fork[0]) * f, fork[1] + (tip[1] - fork[1]) * f], side = (j + i) % 2 ? 1 : -1, len = (24 + 13 * d.stage) * (0.35 + 1.75 * v) * (1.25 - 0.45 * f), ang = a + side * (72 - 30 * f + 14 * (hash(d.id) - 0.5)), end = step(at, ang, len); return { d, at, end, w: Math.max(1.8, W * 0.2 * (1.2 - f)), r: (9 + 4.6 * d.stage) * (0.45 + 1.75 * v), h: hash(d.id) }; });
    return { p, a, tip, w0, bow, twigs, c: BLOOMS[i % BLOOMS.length] };
  });
  const nl = limbs.find(l => l.p === next?.path) ?? limbs[0], bud: Pt = sprout && nl ? [nl.tip[0], nl.tip[1] - (st >= 2 ? 30 * (0.45 + 1.75 * v) + 14 : 14)] : [400, G + 46];
  const press = (f?: () => void) => f ? { role: 'button', tabIndex: 0, onClick: f, onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } } } : {};
  return <svg className={'tree' + (mini ? ' mini' : '')} viewBox={mini ? '150 40 500 640' : '0 0 800 760'} preserveAspectRatio="xMidYMax meet" role={onPick ? 'group' : 'img'} aria-label={label ?? `Growth tree, stage ${STAGES[st].n}, ${done.length} ${done.length === 1 ? 'milestone' : 'milestones'}`}>
    <defs>
      <linearGradient id={id + 's'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--sky-a)" /><stop offset="1" stopColor="var(--sky-b)" /></linearGradient>
      <linearGradient id={id + 'w'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--sea-a)" /><stop offset="1" stopColor="var(--sea-b)" /></linearGradient>
      <linearGradient id={id + 't'} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#9a6b4c" /><stop offset="1" stopColor="#5b3a2b" /></linearGradient>
    </defs>
    <rect x="-1200" y="-600" width="3200" height="1200" fill={`url(#${id}s)`} />
    <circle cx="610" cy="190" r="62" fill="var(--sun)" />
    <g fill="var(--cloud)"><path d="M70 170q10-30 44-24q18-34 56-18q34-6 40 24q22 0 24 18z" /><path d="M560 300q8-20 32-16q14-24 42-12q26-2 28 16q16 0 18 12z" opacity=".7" /></g>
    <rect x="-1200" y="428" width="3200" height="140" fill={`url(#${id}w)`} />
    <g fill="var(--cloud)" opacity=".5"><rect x="80" y="452" width="90" height="3" rx="1.5" /><rect x="520" y="446" width="130" height="3" rx="1.5" /><rect x="250" y="476" width="60" height="3" rx="1.5" /><rect x="600" y="488" width="80" height="3" rx="1.5" /></g>
    <path d="M-1200 470L-200 452Q20 392 170 440T330 470L-1200 520z" fill="var(--bluff)" />
    <g className="light" transform="translate(118 300)"><path d="M-13 122L-8 34H8L13 122z" fill="#fff" /><path d="M-11.2 92L-9.6 62H9.6L11.2 92z" fill="#8d3b2c" /><path d="M2 122L3 34H8L13 122z" fill="#0b2a2a" opacity=".14" /><rect x="-10" y="29" width="20" height="5" rx="1" fill="#274b46" /><rect x="-6" y="15" width="12" height="14" fill="#ffe9a8" /><path d="M-8 15Q0 2 8 15z" fill="#274b46" /></g>
    <path d="M-1200 520Q-100 500 240 528T800 512T2000 520V600H-1200z" fill="var(--dune)" />
    <path d={`M-1200 ${G}Q0 ${G - 22} 400 ${G - 2}T2000 ${G - 8}V760H-1200z`} fill="var(--grass)" />
    <path d={`M-1200 ${G + 16}Q0 ${G - 6} 400 ${G + 13}T2000 ${G + 8}V1600H-1200z`} fill="var(--soil-a)" />
    <path d="M-1200 684Q100 660 420 682T2000 672V1600H-1200z" fill="var(--soil-b)" />
    <g fill="var(--soil-c)">{[[90, 640, 9], [200, 715, 13], [300, 640, 6], [560, 700, 11], [650, 628, 8], [720, 700, 12], [470, 735, 7]].map(([x, y, r]) => <ellipse key={x} cx={x} cy={y} rx={r * 1.5} ry={r} />)}</g>
    {/* Roots: what the student brings */}
    {(roots.length ? roots : ['', '', '']).slice(0, 4).map((r, i, a) => { const k = 0.2 + v * 0.95, s = i - (a.length - 1) / 2, x = 400 + s * 210 * k, y = G + 16 + (74 + (i % 2) * 44) * k; return <g key={i}><path d={`M${400 + s * 4} ${G + 8}Q${400 + s * 50 * k} ${G + 54 * k} ${n1(x)} ${n1(y)}`} fill="none" stroke="#c79a72" strokeWidth={n1(1.6 + 7 * v)} strokeLinecap="round" />{r && !mini && v > 0.05 && <text x={n1(x)} y={n1(y + 20)} textAnchor="middle" className="t-root">{r}</text>}</g>; })}
    {!sprout && <g><ellipse cx="400" cy={G + 38} rx="17" ry="22" fill="#a96f3f" transform={`rotate(18 400 ${G + 38})`} /><path d={`M393 ${G + 24}q12 10 8 32`} stroke="#6d4221" strokeWidth="2" fill="none" /><ellipse cx="394" cy={G + 32} rx="4" ry="8" fill="#d9a673" transform={`rotate(18 394 ${G + 32})`} />{pt > 0 && <path d={`M400 ${G + 18}Q397 ${G} 402 ${G - 8 - pt * 3}`} stroke="var(--leaf-mid)" strokeWidth="5" strokeLinecap="round" fill="none" />}</g>}
    {sprout && <g className="sway">
      {st >= 2 && <ellipse cx="400" cy={G + 6} rx={W * 2.2 + 60 * v} ry={7} fill="#0b2a2a" opacity=".16" />}
      {n > 1 && <path d={limb(base, step(fork, 0, 4), W * 1.12, W * 0.9)} fill={st > 1 ? `url(#${id}t)` : 'var(--leaf-mid)'} />}
      {limbs.map(l => <g key={l.p}>
        {l.twigs.map(t => <path key={t.d.id} d={limb(t.at, t.end, t.w * 1.6, t.w * 0.6, 4)} fill={st > 1 ? '#6b4634' : 'var(--leaf-lo)'} />)}
        <path d={limb(fork, l.tip, l.w0 * 1.1, Math.max(2.5, l.w0 * 0.22), l.bow)} fill={st > 1 ? `url(#${id}t)` : 'var(--leaf-mid)'} />
        {st < 2 && [-1, 1].map(s => <path key={s} transform={`translate(${n1(l.tip[0])} ${n1(l.tip[1] + 6)}) rotate(${s * 58}) scale(${n1(0.7 + 3 * v)})`} d="M0 0Q-17-15 0-40Q17-15 0 0z" fill={s < 0 ? 'var(--leaf-mid)' : 'var(--leaf-hi)'} />)}
      </g>)}
      {limbs.map(l => <g key={l.p}>
        {st >= 2 && <Leaves at={l.tip} r={30 * (0.45 + 1.75 * v)} seed={hash(l.p)} />}
        {l.twigs.map(t => <g key={t.d.id} className="pop">{st >= 1 && <Leaves at={t.end} r={t.r} seed={t.h} />}</g>)}
      </g>)}
      {limbs.map(l => <g key={l.p}>{l.twigs.map(t => <g key={t.d.id} className={'node' + (picked === t.d.id ? ' on' : '')} {...press(onPick && (() => onPick(t.d.id)))} aria-label={onPick ? `${t.d.t}, finished ${t.d.date}` : undefined}><g className="pop late"><title>{t.d.t}</title>{onPick && <circle cx={n1(t.end[0])} cy={n1(t.end[1])} r="24" fill="transparent" />}{picked === t.d.id && <circle cx={n1(t.end[0])} cy={n1(t.end[1])} r={20 + 8 * v} fill="none" stroke="#fff" strokeWidth="3" />}<Bloom at={t.end} s={7 + 9 * v + t.d.stage} c={l.c} /></g></g>)}
        {n > 1 && !mini && <text x={n1(l.tip[0])} y={n1(Math.max(20, Math.min(l.tip[1] - 30 * (0.45 + 1.75 * v), ...l.twigs.map(t => t.end[1] - t.r * 1.45)) - 16 - (l === nl && !l.twigs.length ? 34 : 0)))} textAnchor="middle" className="t-path">{names[l.p]}</text>}</g>)}
    </g>}
    {next && <g className="bud" {...press(onNext)} aria-label={`Next step: ${next.t}`}><circle className="ring" cx={n1(bud[0])} cy={n1(bud[1])} r="15" fill="none" stroke="#fff" strokeWidth="2.5" /><circle cx={n1(bud[0])} cy={n1(bud[1])} r="8.5" fill="#fff" stroke="#d92c66" strokeWidth="4" />{onNext && <circle cx={n1(bud[0])} cy={n1(bud[1])} r="26" fill="transparent" />}</g>}
  </svg>;
}
