import { useSyncExternalStore } from 'react';
import { emptyProfile, type Profile } from '../engine/profile';
import type { Done } from '../engine/growth';
import { defaultSettings, type Block, type PlanSettings, type Task } from '../engine/planner';
import { buildPathway } from '../engine/pathway';
import type { Place } from '../data/nearby';
import type { Entry } from '../engine/resume';
import { today } from '../engine/match';

export interface Outreach { org: string; status: 'draft' | 'sent' | 'replied' | 'closed'; subject: string; body: string; date: string; ask: string }
export interface Alerts { on: boolean; email: string; freq: 'daily' | 'weekly' | 'monthly'; kinds: string[]; fields: string[]; regions: string[]; times: string[]; free: boolean; deadlines: boolean; searches: string[] }
export interface College { name: string; stage: 'exploring' | 'applying' | 'applied' | 'decided'; checks: string[]; notes: string; deadline: string }
export interface Account { name: string; email?: string; mode: 'device' | 'cloud' }
export interface Msg { who: 'me' | 'guide'; text: string; via?: 'ai' | 'device'; acts?: import('../engine/advisor').Act[] }
export interface State {
  profile: Profile; done: Done[]; paths: string[]; active?: string; saved: string[]; outreach: Outreach[]; settings: PlanSettings; week?: Block[]; tasks: Task[]; hidden: string[]; ladder: Record<string, number>;
  alerts: Alerts; account?: Account; chat: Msg[]; step: number;
  colleges: College[]; courses: Record<number, string[]>; resume: Entry[]; honors: string[]; places: Place[];
}
const fresh = (): State => ({ profile: emptyProfile(), done: [], paths: [], saved: [], outreach: [], settings: defaultSettings, tasks: [], hidden: [], ladder: {}, chat: [], step: 0, colleges: [], courses: {}, resume: [], honors: [], places: [], alerts: { on: false, email: '', freq: 'weekly', kinds: [], fields: [], regions: ['Long Island', 'National', 'Global'], times: [], free: true, deadlines: true, searches: [] } });
const KEY = 'understory-1';
const box = (k: 'localStorage' | 'sessionStorage') => { try { return window[k]; } catch { return undefined; } };
function read(): State {
  for (const k of ['localStorage', 'sessionStorage'] as const) try { const v = box(k)?.getItem(KEY); if (v) { const s = JSON.parse(v), f = fresh(); return { ...f, ...s, profile: { ...f.profile, ...s.profile }, settings: { ...f.settings, ...s.settings }, alerts: { ...f.alerts, ...s.alerts } }; } } catch { /* unreadable or blocked storage: begin fresh */ }
  return fresh();
}
let state = read(); const subs = new Set<() => void>(); let onSave: ((s: State) => void) | undefined;
/** Guests are kept for this tab only. Saving moves the same data to this device, or to the cloud account. */
export function set(patch: Partial<State> | ((s: State) => Partial<State>)) {
  state = { ...state, ...(typeof patch === 'function' ? patch(state) : patch) };
  try { const j = JSON.stringify(state); if (state.account) { box('localStorage')?.setItem(KEY, j); box('sessionStorage')?.removeItem(KEY); } else box('sessionStorage')?.setItem(KEY, j); } catch { /* storage full or blocked: keep working in memory */ }
  subs.forEach(f => f()); if (state.account?.mode === 'cloud') onSave?.(state);
}
export const get = () => state;
export const setCloudSaver = (f: typeof onSave) => { onSave = f; };
export const setProfile = (p: Partial<Profile>) => set(s => ({ profile: { ...s.profile, ...p } }));
export const useStore = () => useSyncExternalStore(f => { subs.add(f); return () => subs.delete(f); }, () => state);
export function wipe() { for (const k of ['localStorage', 'sessionStorage'] as const) try { box(k)?.removeItem(KEY); } catch { /* nothing stored */ } state = fresh(); subs.forEach(f => f()); }
export const pathwayOf = (s: State) => buildPathway(s.profile, s.active && s.paths.includes(s.active) ? s.active : undefined);

// ---- transient interface state ----
export interface Ui { save?: string; chat: boolean; toast?: string }
let ui: Ui = { chat: false }; const uis = new Set<() => void>();
export const setUi = (p: Partial<Ui>) => { ui = { ...ui, ...p }; uis.forEach(f => f()); };
export const useUi = () => useSyncExternalStore(f => { uis.add(f); return () => uis.delete(f); }, () => ui);
let tt: ReturnType<typeof setTimeout>; export const toast = (t: string) => { setUi({ toast: t }); clearTimeout(tt); tt = setTimeout(() => setUi({ toast: undefined }), 4200); };
/** Gentle gate: runs the action when saved, otherwise explains what saving adds. */
export const withAccount = (why: string, f: () => void) => { if (state.account) f(); else setUi({ save: why }); };

export function complete(step: { id: string; t: string; stage: number; kind: string }, path: string, own = false) {
  if (state.done.some(d => d.id === step.id)) { set(s => ({ done: s.done.filter(d => d.id !== step.id) })); toast('Marked as not done.'); return; }
  set(s => ({ done: [...s.done, { id: step.id, t: step.t, stage: step.stage, kind: step.kind, path, date: today(), own }] }));
  toast('Done. Your tree just grew.');
}
