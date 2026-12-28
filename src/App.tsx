import { useEffect, useState } from 'react';
import { go, useRoute } from './lib/router';
import { setUi, useStore, useUi } from './lib/store';
import { Icon, SaveDialog } from './ui/bits';
import { Advisor } from './ui/Advisor';
import { Home } from './pages/Home';
import { Start } from './pages/Start';
import { PathwayPage } from './pages/Pathway';
import { SchoolPage } from './pages/School';
import { MapPage } from './pages/MapPage';
import { OutreachPage } from './pages/Outreach';
import { CareersPage } from './pages/Careers';
import { TreePage } from './pages/TreePage';
import { PlannerPage } from './pages/Planner';
import { AlertsPage, UnsubscribePage } from './pages/Alerts';
import { Dashboard } from './pages/Dashboard';
import { CollegesPage } from './pages/Colleges';
import { CoursesPage } from './pages/Courses';
import { LATER, LaterPage } from './pages/Later';
import { young } from './engine/profile';
import { ResumePage } from './pages/Resume';
import { AboutPage } from './pages/About';
import { FamiliesPage, PrivacyPage, SchoolsPage } from './pages/Info';
/** Sections across the top, each with its pages. */
const NAV: { t: string; pages: [string, string][] }[] = [
  { t: 'Dashboard', pages: [['dashboard', 'Dashboard']] }, { t: 'My plan', pages: [['pathway', 'Pathway'], ['planner', 'Planner'], ['courses', 'Courses']] }, { t: 'My school', pages: [['school', 'My school']] },
  { t: 'Opportunities', pages: [['map', 'Map'], ['outreach', 'Outreach'], ['alerts', 'Alerts']] }, { t: 'Careers', pages: [['careers', 'Careers']] }, { t: 'Colleges', pages: [['colleges', 'Colleges']] }, { t: 'About me', pages: [['tree', 'Growth tree'], ['resume', 'Résumé']] }];
const PAGES = NAV.flatMap(n => n.pages);
const INFO: [string, string][] = [['schools', 'For schools'], ['families', 'For families'], ['about', 'About and sources'], ['privacy', 'Privacy']];
const TITLE: Record<string, string> = { home: 'Understory', start: 'Get started', about: 'About and sources', schools: 'For schools', families: 'For students and families', privacy: 'Privacy', ...Object.fromEntries(PAGES) };
export function App() {
  const r = useRoute(), root = r.replace(/-.*/, '').replace('career', 'careers').replace('careerss', 'careers'), s = useStore(), ui = useUi(), [open, setOpen] = useState(false);
  useEffect(() => { scrollTo(0, 0); setOpen(false); document.title = root === 'home' ? 'Understory' : `${TITLE[root] ?? 'Page'} · Understory`; }, [r, root]);
  const kid = young(s.profile), nav = kid ? NAV.map(n => ({ ...n, pages: n.pages.filter(x => x[0] === 'outreach' || !LATER.includes(x[0])) })).filter(n => n.pages.length) : NAV, pages = nav.flatMap(n => n.pages);
  const group = nav.find(n => n.pages.some(x => x[0] === root));
  const arg = r.slice(r.indexOf('-') + 1), has = r.includes('-');
  const page = kid && LATER.includes(root) ? <LaterPage page={root} /> : root === 'dashboard' ? <Dashboard /> : root === 'colleges' ? <CollegesPage /> : root === 'courses' ? <CoursesPage /> : root === 'resume' ? <ResumePage /> : root === 'start' ? <Start /> : root === 'pathway' ? <PathwayPage /> : root === 'school' ? <SchoolPage /> : root === 'map' ? <MapPage /> : root === 'outreach' ? <OutreachPage pick={has ? arg : undefined} /> : root === 'careers' ? <CareersPage pick={has && arg !== 'quiz' ? arg : undefined} quiz={arg === 'quiz' && has} /> : root === 'tree' ? <TreePage /> : root === 'planner' ? <PlannerPage /> : root === 'alerts' ? <AlertsPage /> : root === 'unsubscribe' ? <UnsubscribePage token={arg} /> : root === 'about' ? <AboutPage /> : root === 'schools' ? <SchoolsPage /> : root === 'families' ? <FamiliesPage /> : root === 'privacy' ? <PrivacyPage /> : <Home />;
  return <div className={'app' + (ui.chat ? ' chatting' : '')}><a className="skip" href="#main" onClick={e => { e.preventDefault(); document.getElementById('main')?.focus(); }}>Skip to content</a>
    <nav className="top" aria-label="Main"><a className="brand" href="#home"><svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true"><path d="M16 28V14" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" /><path d="M16 18Q4 18 5 7q11-1 11 11z" fill="#3fb274" /><path d="M16 15q0-11 11-10 1 11-11 10z" fill="#ff7fa3" /></svg>Understory</a>
      <div className={'links' + (open ? ' open' : '')} id="nav">{nav.map(n => { const on = n.pages.some(x => x[0] === root); return <div key={n.t} className="grp"><a className="lead" href={'#' + n.pages[0][0]} aria-current={on ? 'page' : undefined}>{n.t}</a>{n.pages.length > 1 && <div className="kids">{n.pages.map(([id, t]) => <a key={id} href={'#' + id} aria-current={root === id ? 'page' : undefined}>{t}</a>)}</div>}</div>; })}{INFO.map(([id, t]) => <a key={id} className="only-m" href={'#' + id} aria-current={root === id ? 'page' : undefined}>{t}</a>)}</div>
      <div className="end">{s.account ? <a className="acct" href="#about" title="Account and data">{s.account.name.slice(0, 14)}</a> : s.profile.done ? <button className="link" onClick={() => setUi({ save: 'You can use everything without an account. Saving means it will still be here tomorrow.' })}>Save</button> : null}
        {s.profile.done || root !== 'home' ? <button className="btn small" onClick={() => setUi({ chat: !ui.chat })} aria-expanded={ui.chat}><Icon n="chat" s={18} />Advisor</button> : <button className="btn small" onClick={() => go('start')}>Start</button>}
        <button className="ico burger" aria-label="Menu" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}><Icon n={open ? 'x' : 'menu'} s={24} /></button></div></nav>
    {group && group.pages.length > 1 && <nav className="sub" aria-label={group.t}>{group.pages.map(([id, t]) => <a key={id} href={'#' + id} aria-current={root === id ? 'page' : undefined}>{t}</a>)}</nav>}
    <main id="main" tabIndex={-1} key={root}>{page}</main>
    {root !== 'start' && <footer><div className="band"><div className="foot"><div><strong className="brand">Understory</strong><p>The understory is the layer of a forest where young trees grow. This one is for students in grades 6 to 12 on Long Island and in New York City.</p></div><div className="cols"><div>{pages.slice(0, 6).map(([i, t]) => <a key={i} href={'#' + i}>{t}</a>)}</div><div>{pages.slice(6).map(([i, t]) => <a key={i} href={'#' + i}>{t}</a>)}</div><div>{INFO.map(([id, t]) => <a key={id} href={'#' + id}>{t}</a>)}<a href="#start">Edit my answers</a></div></div></div>
      <p className="fine">Understory offers guidance for growth. No activity, pathway or milestone guarantees admission to any college. Decisions depend on many factors and stay uncertain for everyone. Always confirm dates, costs and eligibility with the organizer.</p></div></footer>}
    {ui.chat && <Advisor />}<SaveDialog />{ui.toast && <div className="toast" role="status">{ui.toast}</div>}</div>;
}
