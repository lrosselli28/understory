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
import { AboutPage } from './pages/About';
const NAV: [string, string][] = [['pathway', 'Pathway'], ['school', 'My school'], ['map', 'Map'], ['outreach', 'Outreach'], ['careers', 'Careers'], ['tree', 'Tree'], ['planner', 'Planner'], ['alerts', 'Alerts']];
const TITLE: Record<string, string> = { home: 'Understory', start: 'Get started', about: 'About and sources', ...Object.fromEntries(NAV) };
export function App() {
  const r = useRoute(), root = r.replace(/-.*/, '').replace('career', 'careers').replace('careerss', 'careers'), s = useStore(), ui = useUi(), [open, setOpen] = useState(false);
  useEffect(() => { scrollTo(0, 0); setOpen(false); document.title = root === 'home' ? 'Understory' : `${TITLE[root] ?? 'Page'} · Understory`; }, [r, root]);
  const arg = r.slice(r.indexOf('-') + 1), has = r.includes('-');
  const page = root === 'start' ? <Start /> : root === 'pathway' ? <PathwayPage /> : root === 'school' ? <SchoolPage /> : root === 'map' ? <MapPage /> : root === 'outreach' ? <OutreachPage pick={has ? arg : undefined} /> : root === 'careers' ? <CareersPage pick={has && arg !== 'quiz' ? arg : undefined} quiz={arg === 'quiz' && has} /> : root === 'tree' ? <TreePage /> : root === 'planner' ? <PlannerPage /> : root === 'alerts' ? <AlertsPage /> : root === 'unsubscribe' ? <UnsubscribePage token={arg} /> : root === 'about' ? <AboutPage /> : <Home />;
  return <div className={'app' + (ui.chat ? ' chatting' : '')}><a className="skip" href="#main" onClick={e => { e.preventDefault(); document.getElementById('main')?.focus(); }}>Skip to content</a>
    <nav className="top" aria-label="Main"><a className="brand" href="#home"><svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true"><path d="M16 28V14" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" /><path d="M16 18Q4 18 5 7q11-1 11 11z" fill="#3fb274" /><path d="M16 15q0-11 11-10 1 11-11 10z" fill="#ff7fa3" /></svg>Understory</a>
      <div className={'links' + (open ? ' open' : '')} id="nav">{NAV.map(([id, t]) => <a key={id} href={'#' + id} aria-current={root === id ? 'page' : undefined}>{t}</a>)}<a className="only-m" href="#about">About and sources</a></div>
      <div className="end">{s.account ? <a className="acct" href="#about" title="Account and data">{s.account.name.slice(0, 14)}</a> : s.profile.done ? <button className="link" onClick={() => setUi({ save: 'You can use everything without an account. Saving means it will still be here tomorrow.' })}>Save</button> : null}
        {s.profile.done || root !== 'home' ? <button className="btn small" onClick={() => setUi({ chat: !ui.chat })} aria-expanded={ui.chat}><Icon n="chat" s={18} />Advisor</button> : <button className="btn small" onClick={() => go('start')}>Start</button>}
        <button className="ico burger" aria-label="Menu" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}><Icon n={open ? 'x' : 'menu'} s={24} /></button></div></nav>
    <main id="main" tabIndex={-1} key={root}>{page}</main>
    {root !== 'start' && <footer><div className="band"><div className="foot"><div><strong className="brand">Understory</strong><p>The understory is the layer of a forest where young trees grow. This one is for Long Island high school students.</p></div><div className="cols"><div>{NAV.slice(0, 4).map(([i, t]) => <a key={i} href={'#' + i}>{t}</a>)}</div><div>{NAV.slice(4).map(([i, t]) => <a key={i} href={'#' + i}>{t}</a>)}</div><div><a href="#about">About and sources</a><a href="#about">Privacy</a><a href="#start">Edit my answers</a></div></div></div>
      <p className="fine">Understory offers guidance for growth. No activity, pathway or milestone guarantees admission to any college. Decisions depend on many factors and stay uncertain for everyone. Always confirm dates, costs and eligibility with the organizer.</p></div></footer>}
    {ui.chat && <Advisor />}<SaveDialog />{ui.toast && <div className="toast" role="status">{ui.toast}</div>}</div>;
}
