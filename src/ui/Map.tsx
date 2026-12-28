import { geoMercator, geoPath } from 'd3-geo';
import { select } from 'd3-selection';
import 'd3-transition';
import { zoom, zoomIdentity, type ZoomBehavior, type ZoomTransform } from 'd3-zoom';
import { useEffect, useMemo, useRef, useState } from 'react';
import { feature, mesh } from 'topojson-client';
import type { FeatureCollection, Geometry } from 'geojson';
import region from '../data/region.json';

const topo = region as unknown as Parameters<typeof feature>[0], obj = (topo.objects as Record<string, never>).c;
const land = feature(topo, obj) as unknown as FeatureCollection<Geometry, { n: string; s: string }>;
const lines = mesh(topo, obj, (a, b) => a !== b);
const W = 1000, H = 560, proj = geoMercator().fitExtent([[24, 40], [W - 24, H - 30]], { type: 'MultiPoint', coordinates: [[-74.05, 40.52], [-71.85, 41.16]] } as never), path = geoPath(proj);
const home = land.features.filter(f => ['Nassau', 'Suffolk'].includes(f.properties.n) && f.properties.s === '36');
const PLACES: [string, number, number, number][] = [['Nassau', -73.59, 40.735, 1], ['Suffolk', -72.98, 40.855, 1], ['Manhattan', -73.97, 40.785, 3], ['Queens', -73.82, 40.72, 2.2], ['Brooklyn', -73.95, 40.645, 2.2], ['Westchester', -73.76, 41.12, 1], ['Connecticut', -72.75, 41.4, 1], ['New Jersey', -74.28, 40.72, 1], ['North Fork', -72.42, 41.035, 2.2], ['Montauk', -71.95, 41.05, 1.6], ['Long Island Sound', -72.95, 41.06, 1], ['Atlantic Ocean', -72.6, 40.62, 1], ['Great South Bay', -73.12, 40.675, 3.4], ['Peconic Bay', -72.5, 40.95, 4]];
export interface Pin { id: string; lat: number; lon: number; t: string; group: 'opp' | 'org'; hot?: boolean }
export function RegionMap({ pins, school, city, sel, onSel }: { pins: Pin[]; /** start on New York City */ city?: boolean; school?: { lat: number; lon: number; name: string }; sel?: string; onSel: (id: string) => void }) {
  const ref = useRef<SVGSVGElement>(null), z = useRef<ZoomBehavior<SVGSVGElement, unknown>>(undefined), [t, setT] = useState<ZoomTransform>(zoomIdentity), [px, setPx] = useState(1);
  useEffect(() => { const el = ref.current!, s = select(el); z.current = zoom<SVGSVGElement, unknown>().scaleExtent([0.6, 40]).translateExtent([[-700, -900], [W + 500, H + 500]]).filter(e => !e.button && (e.type !== 'wheel' || e.ctrlKey || e.metaKey) && !(e.type === 'touchstart' && e.touches.length < 2)).on('zoom', e => setT(e.transform)); s.call(z.current).on('dblclick.zoom', null); const ro = new ResizeObserver(() => { const r = el.getBoundingClientRect(); setPx(Math.max(r.width / W, r.height / H) || 1); }); ro.observe(el); return () => { ro.disconnect(); s.on('.zoom', null); }; }, []);
  const xy = useMemo(() => pins.map(p => ({ p, c: proj([p.lon, p.lat])! })), [pins]), u = 1 / px; // u: one screen pixel in map units
  const fly = (x: number, y: number, k: number) => { const s = select(ref.current!), tr = zoomIdentity.translate(W / 2 - x * k, H / 2 - y * k).scale(k); if (matchMedia('(prefers-reduced-motion: reduce)').matches) s.call(z.current!.transform, tr); else s.transition().duration(700).call(z.current!.transform, tr); };
  useEffect(() => { if (city) { const c = proj([-73.94, 40.75])!; select(ref.current!).call(z.current!.transform, zoomIdentity.translate(W / 2 - c[0] * 4, H / 2 - c[1] * 4).scale(4)); } }, [city]);
  const by = (k: number) => { const s = select(ref.current!); s.transition().duration(260).call(z.current!.scaleBy, k); };
  const groups = useMemo(() => { const g: { x: number; y: number; m: Pin[] }[] = [], R = 30 / px / t.k; for (const { p, c } of xy) { const h = p.id !== sel && g.find(a => a.m[0].id !== sel && Math.hypot(a.x - c[0], a.y - c[1]) < R); if (h) { h.x = (h.x * h.m.length + c[0]) / (h.m.length + 1); h.y = (h.y * h.m.length + c[1]) / (h.m.length + 1); h.m.push(p); } else g.push({ x: c[0], y: c[1], m: [p] }); } return g.sort((a, b) => +(a.m[0].id === sel) - +(b.m[0].id === sel)); }, [xy, t.k, px, sel]);
  useEffect(() => { const s = xy.find(a => a.p.id === sel); if (s) { const [x, y] = t.apply(s.c); if (x < 60 || x > W - 60 || y < 60 || y > H - 60 || t.k < 2) fly(s.c[0], s.c[1], Math.max(t.k, 4)); } // eslint-disable-next-line
  }, [sel]);
  const sc = school && proj([school.lon, school.lat])!;
  return <div className="map"><svg ref={ref} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" role="group" aria-label="Map of opportunities across Long Island and the region">
    <rect width={W} height={H} x="0" y="0" fill="var(--m-sea)" style={{ transform: 'scale(4)', transformOrigin: 'center' }} />
    <g transform={t.toString()}>
      <g fill="var(--m-land)">{land.features.map((f, i) => <path key={i} d={path(f) ?? ''} />)}</g>
      <g fill="var(--m-home)">{home.map((f, i) => <path key={i} d={path(f) ?? ''} />)}</g>
      <path d={path(lines) ?? ''} fill="none" stroke="var(--m-line)" strokeWidth={1.1 * u / t.k} />
    </g>
    <g className="m-names" aria-hidden="true">{PLACES.filter(p => t.k >= p[3] && t.k < p[3] * 14).map(([n, lo, la]) => { const [x, y] = t.apply(proj([lo, la])!); return <text key={n} x={x} y={y} fontSize={13 * u} className={/Sound|Ocean|Bay/.test(n) ? 'water' : ''}>{n}</text>; })}</g>
    {sc && (() => { const [x, y] = t.apply(sc); return <g transform={`translate(${x} ${y}) scale(${u})`} pointerEvents="none"><circle r="17" fill="none" stroke="var(--ink)" strokeWidth="2" strokeDasharray="4 4" /><text y="-23" textAnchor="middle" className="m-school">{school!.name}</text></g>; })()}
    {groups.map(g => { const [x, y] = t.apply([g.x, g.y]), one = g.m.length === 1 ? g.m[0] : undefined, on = one?.id === sel; if (x < -40 || x > W + 40 || y < -300 || y > H + 300) return null; const act = () => one ? onSel(one.id) : t.k > 26 ? onSel(g.m[(g.m.findIndex(m => m.id === sel) + 1) % g.m.length].id) : fly(g.x, g.y, Math.min(40, t.k * 2.6));
      return <g key={g.m[0].id} className={'pin' + (on ? ' on' : '')} transform={`translate(${n(x)} ${n(y)}) scale(${n(u * 100) / 100})`} role="button" tabIndex={0} aria-label={one ? one.t : `${g.m.length} places here. Zoom in`} onClick={act} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } }}>
        {one ? <><path d="M0 0C-4-7-12-12-12-21a12 12 0 0 1 24 0C12-12 4-7 0 0z" fill={one.group === 'opp' ? 'var(--bloom)' : 'var(--m-org)'} stroke="#fff" strokeWidth="2" transform={on ? 'scale(1.45)' : undefined} /><circle cy="-21" r={one.hot ? 5 : 3.5} fill="#fff" transform={on ? 'scale(1.45)' : undefined} /><title>{one.t}</title></>
          : <><circle r={13 + Math.min(10, g.m.length / 2.5)} fill={g.m.some(m => m.group === 'opp') ? 'var(--bloom)' : 'var(--m-org)'} stroke="#fff" strokeWidth="2.5" /><text y="4.5" textAnchor="middle" className="m-n">{g.m.length}</text></>}
      </g>; })}
  </svg>
    <div className="m-ctl"><button onClick={() => by(1.8)} aria-label="Zoom in">+</button><button onClick={() => by(1 / 1.8)} aria-label="Zoom out">−</button><button className="wide" onClick={() => fly(W / 2, H / 2, 1)}>Whole Island</button><button className="wide" onClick={() => { const c = proj([-73.97, 40.76])!; fly(c[0], c[1], 5); }}>NYC</button>{sc && <button className="wide" onClick={() => fly(sc[0], sc[1], 7)}>My school</button>}</div>
  </div>;
}
const n = (v: number) => Math.round(v * 10) / 10;
