import { useRef, useState } from 'react';
import { NEW_CLUB } from '../data/fields';
import { CLUB_KINDS } from '../data/schools';
import { SCHOOL_ASKS, schoolScript, type SchoolAsk } from '../engine/email';
import { young } from '../engine/profile';
import { matchOpps, matchOrgs } from '../engine/match';
import { pathwayOf, set, toast, useStore, withAccount } from '../lib/store';
import { go } from '../lib/router';
import { Chip, copy, PageHead } from '../ui/bits';
import { AreaPick, ClubEditor, SchoolPick } from '../ui/Clubs';
interface Idea { t: string; d: string; ask: SchoolAsk; club?: string; tag: string }
export function SchoolPage() {
  const s = useStore(), p = s.profile, w = pathwayOf(s), f = w.field, box = useRef<HTMLElement>(null);
  const [ask, setAsk] = useState<SchoolAsk>(w.club ? 'role' : 'start'), [who, setWho] = useState<'teacher' | 'advisor' | 'principal'>('teacher'), [club, setClub] = useState(''), [tn, setTn] = useState(''), [tab, setTab] = useState(0);
  const mine = p.clubs.filter(c => f.club.test(c.name)), c = p.clubs.find(x => x.name === club) ?? w.club, scr = schoolScript(p, ask, who, f.id, c, tn || (who !== 'principal' ? c?.advisor : '') || '');
  const org = matchOrgs(p, f.id)[0]?.o, comp = matchOpps(p, f.id).find(m => m.o.kind === 'Competition' && m.fits && !m.late && !m.o.closed && !(young(p) && m.o.reach === 3))?.o, kid = young(p);
  const ideas: Idea[] = [
    ...mine.slice(0, kid ? 0 : 2).map(x => ({ t: `Make ${x.name} better`, d: `Propose ${f.improve}. It’s easier to approve than a new club, and the people are already there.`, ask: 'improve' as const, club: x.name, tag: 'Improve' })),
    ...mine.slice(0, 1).map(x => ({ t: x.role === 'leader' ? `Hand a real job in ${x.name} to someone younger` : `Take one job in ${x.name}`, d: x.role === 'leader' ? 'Your best work as a leader is a club that runs without you. Write down how one task is done, then give it away.' : 'Skip the title for now. Ask to own something small for eight weeks: a newsletter, a data sheet, a speaker.', ask: 'role' as const, club: x.name, tag: 'Lead' })),
    ...(!mine.length ? [{ t: `Start ${NEW_CLUB[f.id]}`, d: p.clubsKnown ? 'Nothing on your list covers this, so a new group makes sense. Begin with a four-meeting trial.' : 'We don’t know your school’s clubs yet. Add them above first, in case this already exists.', ask: 'start' as const, tag: 'Start' }] : []),
    ...(kid ? [] : [{ t: f.launch.t, d: f.launch.d, ask: 'event' as const, tag: 'Launch' },
    { t: f.community.t, d: `${f.community.d}${org ? ` ${org.name} would be one place to ask.` : ''}`, ask: 'partner' as const, tag: 'Partner' }]),
    ...(kid || p.clubs.some(x => /research/i.test(x.name)) ? [] : [{ t: 'A small research group', d: 'Three or four students, one teacher, one question a term. Your school doesn’t list a research program, and this is the lightest way to begin one.', ask: 'start' as const, tag: 'Research' }]),
    ...(comp ? [{ t: `Enter a team in ${comp.t}`, d: `${comp.d} A shared deadline is a good way to bring in people who wouldn’t join a club.`, ask: (kid ? 'role' : 'event') as SchoolAsk, tag: 'Compete' }] : []),
  ];
  const use = (i: Idea) => { setAsk(i.ask); if (i.club) setClub(i.club); setTab(0); box.current?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
  const plan = (t: string) => withAccount('Save your plan and this will show up in your planner.', () => { const d = new Date(Date.now() + 14 * 864e5).toISOString().slice(0, 10); set(x => ({ tasks: [...x.tasks, { id: 'g-' + Date.now(), t, due: d, kind: 'goal' }] })); toast('Added to your planner, two weeks out.'); });
  const text = [`Subject: ${scr.mail.subject}\n\n${scr.mail.body}`, scr.talk.join('\n\n'), scr.proposal.join('\n'), scr.push.map(x => x.join('\n')).join('\n\n')][tab];
  const know = p.clubsKnown || p.clubs.length > 0;
  return <><div className="band tight"><PageHead t={kid ? 'Clubs at your school' : 'Build your school’s EC ecosystem'}><p>Join first. Then take a real job, improve what’s there, and start something new only when nothing fits.</p></PageHead></div>
    <section className="band split"><div><h2>{kid || p.schoolName ? 'What your school offers' : 'Find your school'}</h2>{kid ? <AreaPick /> : <SchoolPick />}{(kid || p.schoolName) && <><p className="fine">Lists come from students, so they may be incomplete. Only you can see this one.</p><ClubEditor detail /></>}</div>
      <div className="covers"><h2>What’s covered</h2>{know ? <ul>{CLUB_KINDS.map(([n, re, fs]) => { const h = p.clubs.filter(x => re.test(x.name)), me = fs.includes(f.id) || fs.includes(w.second.id); return <li key={n} className={(h.length ? 'has' : 'gap') + (me ? ' me' : '')}><strong>{n}</strong><span>{h.length ? h.map(x => x.name).join(', ') : me ? 'Nothing listed, and it’s one of your interests' : 'Nothing listed'}</span></li>; })}</ul> : <p>Add a few clubs and we’ll show what’s well covered and where there’s room.</p>}</div></section>
    <section className="band pine"><h2>Your strategy for {f.short.toLowerCase()}</h2><ol className="ladderline">{[
      ['Join', mine.length ? `${mine.map(x => x.name).join(' and ')}${mine.some(x => x.role !== 'none') ? '. You’re already in.' : '. Go to one meeting as a visitor.'}` : 'No matching club listed. Try the closest one for a month, for the people.', mine.some(x => x.role !== 'none')],
      ['Own a job', 'Pick something small that someone would miss if it stopped.', mine.some(x => x.role === 'leader')],
      ['Improve it', kid ? 'Suggest one small change, and offer to do it yourself.' : `Suggest ${f.improve}.`, false], ['Start something', mine.length ? 'Only if the club says no and you still have three people who want it.' : `Try ${NEW_CLUB[f.id]} for four meetings.`, false]].map(([t, d, on]) => <li key={t as string} className={on ? 'on' : ''}><strong>{t}</strong><span>{d}</span></li>)}</ol></section>
    <section className="band"><h2>Ideas that suit this school</h2><div className="ideas">{ideas.map(i => <article key={i.t}><span className="tag">{i.tag}</span><h3>{i.t}</h3><p>{i.d}</p><div className="row"><button className="btn small" onClick={() => use(i)}>Help me propose it</button><button className="link" onClick={() => plan(i.t)}>Add to planner</button></div></article>)}</div>{!p.done && <p>These use our best guess about you. <a href="#start">Answer the questions</a> to make them yours.</p>}</section>
    <section className="band pale" ref={box}><h2>Proposal helper</h2><div className="split"><div className="form"><label>I want to<select id="sc-ask" value={ask} onChange={e => setAsk(e.target.value as SchoolAsk)}>{Object.entries(SCHOOL_ASKS).filter(([k]) => !kid || k === 'start' || k === 'role').map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
      <fieldset><legend>I’m talking to</legend><div className="chips">{([['teacher', 'A teacher'], ['advisor', 'A club advisor'], ['principal', 'An administrator']] as const).filter(x => !kid || x[0] !== 'principal').map(([k, t]) => <Chip key={k} on={who === k} onClick={() => setWho(k)}>{t}</Chip>)}</div></fieldset>
      {p.clubs.length > 0 && ask !== 'start' && <label>About<select id="sc-club" value={c?.name ?? ''} onChange={e => setClub(e.target.value)}><option value="">No particular club</option>{p.clubs.map(x => <option key={x.name}>{x.name}</option>)}</select></label>}
      <label>Their name, if you know it<input id="sc-name" value={tn} onChange={e => setTn(e.target.value)} placeholder="Ms. or Mr. …" /></label><p className="fine">Feeling nervous? The <button className="link" onClick={() => go('pathway')}>smaller steps in your pathway</button> lead up to this conversation.</p></div>
      <div className="paper"><div className="tabs" role="group" aria-label="Script">{['Email', 'What to say', 'Half-page plan', 'If they say no'].map((t, i) => <button key={t} aria-pressed={tab === i} onClick={() => setTab(i)}>{t}</button>)}</div>
        {tab === 0 ? <><p><strong>{scr.mail.subject}</strong></p><p className="pre">{scr.mail.body}</p></> : tab === 1 ? <ol>{scr.talk.map(x => <li key={x}>{x}</li>)}</ol> : tab === 2 ? <ul className="plain">{scr.proposal.map(x => { const [a, ...b] = x.split(': '); return <li key={x}><strong>{a}.</strong> {b.join(': ')}</li>; })}</ul> : <dl>{scr.push.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>}
        <button className="btn soft" onClick={() => copy(text)}>Copy this</button><p className="fine">Rewrite it in your own words before you send it. Teachers can tell.</p></div></div></section></>;
}
