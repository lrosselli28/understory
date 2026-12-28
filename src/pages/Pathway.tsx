import { useState } from 'react';
import { FIELD, FIELDS } from '../data/fields';
import { allSteps, valueLens, type Step } from '../engine/pathway';
import { points, stageOf, STAGES, toNext } from '../engine/growth';
import { matchOpps, niceDate, rankFields } from '../engine/match';
import { SKILLS, strengths, young } from '../engine/profile';
import { complete, pathwayOf, set, setUi, useStore, withAccount } from '../lib/store';
import { go } from '../lib/router';
import { Nearby } from '../ui/Nearby';
import { Tree } from '../ui/Tree';
import { Dialog, Icon, OppStatus, PageHead, SaveOpp } from '../ui/bits';
import { OPP } from '../data/opportunities';
function Card({ s, path }: { s: Step; path: string }) {
  const st = useStore(), done = st.done.some(d => d.id === s.id), k = st.ladder[s.id] ?? 0, [open, setOpen] = useState(!!s.ladder && k > 0), o = s.opp ? OPP[s.opp] : undefined;
  return <article className={'step' + (done ? ' done' : '')}><button className="tick" aria-pressed={done} aria-label={done ? `Mark “${s.t}” as not done` : `Mark “${s.t}” as done`} onClick={() => complete(s, path)}><Icon n="check" /></button><div><h3>{s.t}</h3><p>{s.d}</p>{!done && <p className="first"><strong>Begin:</strong> {s.first}</p>}
    <ul className="why">{s.why.map((w, i) => <li key={i} data-from={w.from}><b>{w.from}</b>{w.t}</li>)}</ul>
    {s.ladder && !done && <div className="ladder"><button className="link" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Hide the smaller steps' : `This may feel big. Show ${s.ladder.length} smaller steps`}</button>{open && <ol>{s.ladder.map((l, i) => <li key={i}><label><input type="checkbox" id={`${s.id}-${i}`} checked={i < k} onChange={() => set(x => ({ ladder: { ...x.ladder, [s.id]: i < k ? i : i + 1 } }))} /><span>{l}</span></label></li>)}</ol>}</div>}
    <div className="meta"><span>{s.kind}</span><span>About {s.hrs} {s.hrs === 1 ? 'hour' : 'hours'}</span>{o?.deadline && <span>Closes {niceDate(o.deadline)}</span>}{o && <OppStatus o={o} />}{s.link && !done && <a href={'#' + s.link.to}>{s.link.t}</a>}{!done && <button className="link" onClick={() => { set(x => ({ hidden: [...x.hidden, s.id] })); }}>Not for me</button>}</div></div></article>;
}
export function PathwayPage() {
  const s = useStore(), p = s.profile, w = pathwayOf(s), f = w.field, [pick, setPick] = useState(false);
  if (!p.done) return <div className="band empty"><h1>Your pathway starts with a few questions</h1><p>It takes about five minutes, and you can skip any of them.</p><button className="btn" onClick={() => go('start')}>{s.step ? 'Pick up where I left off' : 'Start'}</button></div>;
  const steps = allSteps(w).filter(x => !s.hidden.includes(x.id)), next = steps.find(x => !s.done.some(d => d.id === x.id)), pt = points(s.done), tn = toNext(pt), opps = matchOpps(p, f.id).filter(m => m.fits && !m.late && !m.o.closed && !(young(p) && m.o.reach === 3) && !steps.some(x => x.opp === m.o.id)).slice(0, 4), main = rankFields(p)[0].f.id, all = [main, ...s.paths.filter(x => x !== main)], cur = f.id, st = strengths(p);
  return <><div className="band tight"><PageHead t={p.name ? `${p.name}’s ${f.short.toLowerCase()} pathway` : `Your ${f.short.toLowerCase()} pathway`}><p>{w.thesis}</p></PageHead>
    <div className="tabs" role="group" aria-label="Pathways">{all.map(x => <button key={x} aria-pressed={x === cur} onClick={() => set({ active: x === main ? undefined : x })}>{FIELD[x].short}</button>)}<button className="add" onClick={() => withAccount('Following more than one pathway works best when both are saved.', () => setPick(true))}>Add another pathway</button><button className="add" onClick={() => go('start')}>Edit my answers</button></div></div>
    <div className="band path"><div className="phases">{w.phases.map(ph => { const l = ph.steps.filter(x => !s.hidden.includes(x.id)), n = l.filter(x => s.done.some(d => d.id === x.id)).length; return <section key={ph.name}><header><h2>{ph.name}</h2><span>{ph.when}{n > 0 && `, ${n} of ${l.length} done`}</span></header>{l.map(x => <Card key={x.id} s={x} path={f.id} />)}{!l.length && <p className="fine">You’ve set these steps aside.</p>}</section>; })}
      {s.hidden.some(h => h.startsWith(f.id + ':')) && <button className="link" onClick={() => set({ hidden: s.hidden.filter(h => !h.startsWith(f.id + ':')) })}>Bring back the steps I set aside</button>}
      {!!w.left.length && <section className="left"><h2>Left out on purpose</h2><dl>{w.left.map(x => <div key={x.t}><dt>{x.t}</dt><dd>{x.d}</dd></div>)}</dl></section>}</div>
      <aside className="rail"><a className="treecard" href="#tree"><Tree mini done={s.done} names={Object.fromEntries(FIELDS.map(x => [x.id, x.short]))} next={next && { t: next.t, path: f.id }} /><div><strong>{STAGES[stageOf(pt)].n}</strong><span>{tn ? `${tn.need} points until ${tn.name.toLowerCase()}` : 'Fully grown, and still growing'}</span></div></a>
        {next && <div className="nextcard"><h2>Do this next</h2><p><strong>{next.t}</strong></p><p>{next.first}</p><div className="row"><button className="btn bloom small" onClick={() => complete(next, f.id)}>I did it</button><button className="btn glass small" onClick={() => setUi({ chat: true })}>Help me start</button></div></div>}
        <section><h2>Skills you’ll build</h2><p>{young(p) ? w.project.skills.map(k => SKILLS[k].n).join(', ') : f.skills.join(', ')}{w.stretch ? `, plus ${SKILLS[w.stretch].n.toLowerCase()}` : ''}.</p>{!!st.length && <p>You said {st.slice(0, 2).map(k => SKILLS[k].n.toLowerCase()).join(' and ')} {st.length > 1 ? 'come' : 'comes'} easily. Early steps lean on that.</p>}</section>
        {!!opps.length && <section><h2>Also a good fit</h2><ul className="olist">{opps.map(m => <li key={m.o.id}><strong>{m.o.t}</strong><span>{m.o.org}. {m.why[1] ?? m.why[0]}.</span><SaveOpp id={m.o.id} /></li>)}</ul><a href="#map">See all on the map</a></section>}
        {!young(p) && <section><h2>Businesses near you</h2><p>These rarely post openings, so you’d be asking first.</p><Nearby key={f.id} field={f.id} brief /></section>}
        {!young(p) && (!!p.values.length || !!p.colleges.length) && <section><h2>With college in mind</h2>{p.values.map(v => <p key={v}><strong>{v}.</strong> {valueLens(v)}</p>)}{!!p.colleges.length && <p>For {p.colleges.slice(0, 4).join(', ')}{p.colleges.length > 4 ? ' and others' : ''}: look up whether they have a department, lab or program in {f.short.toLowerCase()} you’d use. That tells you more than any list of activities.</p>}<p className="fine">Admission is uncertain and depends on many factors. Nothing here guarantees it.</p></section>}
      </aside></div>
    {pick && <Dialog title="Add a pathway" onClose={() => setPick(false)}><p>Two is plenty for most people. Your tree grows a separate limb for each.</p><div className="chips">{rankFields(p).filter(x => !all.includes(x.f.id)).map(({ f }) => <button key={f.id} className="chip" onClick={() => { set(x => ({ paths: [...x.paths, f.id], active: f.id })); setPick(false); }}>{f.short}</button>)}</div>{s.paths.length > 0 && <><h3>Remove one</h3><div className="chips">{s.paths.map(x => <button key={x} className="chip on" onClick={() => set(y => ({ paths: y.paths.filter(z => z !== x), active: undefined }))}>{FIELD[x].short}<Icon n="x" s={14} /></button>)}</div></>}</Dialog>}</>;
}
