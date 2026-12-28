import { NEW_CLUB, FIELD, type Field, type Project, type SkillId } from '../data/fields';
import { CAREER } from '../data/careers';
import { OPP } from '../data/opportunities';
import { YOUNG } from '../data/young';
import { matchOpps, matchOrgs, matchProfs, rankFields } from './match';
import { ACTIONS, SKILLS, SNAG, SUPPORT, nervous, strengths, weaknesses, young, type ActionId, type Club, type Profile } from './profile';

export interface Why { from: 'Interest' | 'School' | 'Strength' | 'Growth' | 'Comfort' | 'Time' | 'Budget' | 'Place' | 'Grade' | 'Goal'; t: string }
export interface Step { id: string; stage: 1 | 2 | 3 | 4 | 5; kind: string; t: string; d: string; first: string; why: Why[]; ladder?: string[]; hrs: number; skill?: SkillId; link?: { t: string; to: string }; opp?: string }
export interface Phase { name: string; when: string; steps: Step[] }
export interface Pathway { field: Field; second: Field; club?: Club; project: Project; thesis: string; phases: Phase[]; left: { t: string; d: string }[]; stretch?: SkillId }

/** Micro-steps that lead up to something a student finds frightening. Level 1 gets the longest run-up. */
export function ladder(a: ActionId, p: Profile, topic: string): string[] | undefined {
  const lv = p.comfort[a] ?? 3; if (lv > 2) return undefined;
  const afraid = p.barriers.includes('no') || p.barriers.includes('reject');
  const cold = a === 'emailProf' || a === 'emailCompany' || a === 'nonprofit' || a === 'mentor';
  const L = cold ? ['Read one page about what they do and note one thing you wonder about', `Write three sentences: who you are, what caught your eye about ${topic}, and one question`, 'Show the draft to someone you trust', 'Send the first one to a friendly target, such as a librarian or a former teacher', 'Send the real one', 'Wait eight days, then send one short follow-up', afraid ? 'Log the result either way. Silence is the most common reply, and it says little about you' : 'Log what happened and what you would change']
    : a === 'talkTeacher' || a === 'askPrincipal' ? [`Spend twenty minutes reading how other schools run ${topic}`, 'Check whether something similar already exists, and who advises it', 'Write a half-page proposal: what, who, when, and what you need from them', 'Practice your first two sentences aloud, twice', 'Send a short message asking for five minutes', afraid ? 'Have the conversation. If the answer is no, ask “what would make this easier to say yes to?”' : 'Have the conversation', 'Send a thank-you with the next step in writing']
    : a === 'recruit' ? ['Name two people who might like this', 'Ask one of them for help with a single task, once', 'Thank them and tell them what it led to', 'Ask a teacher to mention it to one class', 'Hold a first session for however many people come']
    : a === 'present' || a === 'lead' || a === 'event' ? ['Watch someone else do it and write down what worked', 'Take one small speaking or organizing job', 'Rehearse with one person', 'Do it for five people', 'Do the real thing', 'Write down one thing to keep and one to change']
    : ['Look at three examples and note what you like', 'Make a rough version nobody else will see', 'Show it to one person', 'Fix one thing', 'Put it out'];
  return lv === 1 ? L : L.slice(1);
}

const clubFor = (f: Field, p: Profile) => {
  const m = p.clubs.filter(c => f.club.test(c.name)); const rank = { leader: 2, member: 1, none: 0 };
  return m.sort((a, b) => rank[b.role] - rank[a.role] || (f.club.exec(a.name)!.index - f.club.exec(b.name)!.index))[0];
};
function pickProject(f: Field, p: Profile): Project {
  const st = strengths(p), wk = weaknesses(p), words = (p.goal + ' ' + p.concern).toLowerCase();
  return [...f.projects].map((x, i) => ({ x, s: x.skills.filter(k => st.includes(k)).length * 3 + x.skills.filter(k => wk.includes(k)).length - Math.max(0, x.cost - p.budget) * 6 - (p.hours <= 2 ? x.hrs / 8 : 0) + x.t.toLowerCase().split(/\W+/).filter(w => w.length > 4 && words.includes(w)).length * 4 - i * 0.5 }))
    .sort((a, b) => b.s - a.s)[0].x;
}
const STRETCH: Record<SkillId, { t: string; d: string; first: string }> = {
  academics: { t: 'Build one steady study routine', d: 'Two fixed sessions a week in your hardest class. This keeps grades from paying for your activities.', first: 'Ask that teacher what the strongest students do that you don’t.' },
  writing: { t: 'Write 150 words a week about your project', d: 'A short, plain update each Sunday. In three months you will have a record of your thinking, and practice you barely noticed.', first: 'Write today’s: what I did, what surprised me, what is next.' },
  math: { t: 'Learn the one piece of math your project needs', d: 'You don’t need all of statistics. Averages, spread and one honest chart will carry most student projects.', first: 'Make one chart from ten numbers you collected yourself.' },
  speaking: { t: 'Speak for sixty seconds, once a week', d: 'Start with one person, then a table, then a club. Give the update on your own work, because you already know the material.', first: 'Explain your project aloud to one person at home.' },
  creativity: { t: 'Collect ideas before judging them', d: 'Ten bad ideas on a page usually contain one good one.', first: 'Write ten versions of your project’s next step in five minutes.' },
  leadership: { t: 'Own one small job end to end', d: 'Leadership starts with being the person who reliably handles one thing. A title can come later.', first: 'Ask your advisor which small job keeps getting dropped.' },
  research: { t: 'Learn to read one real source a week', d: 'Read the abstract, then the figures, then the ending. Write one sentence on what it claims.', first: 'Pick one source about your topic and do exactly that.' },
  organization: { t: 'Keep a one-page project log', d: 'Date, what you did, what is next. Five lines a week is enough.', first: 'Open the planner here and add your next two sessions.' },
  social: { t: 'Have one short new conversation a week', d: 'Use a question you truly want answered. It gives both of you something to do.', first: 'Ask someone in a club you don’t know how they got into it.' },
  solo: { t: 'Set a standing work date with someone', d: 'Working beside someone, even on different things, keeps solo projects alive.', first: 'Text one friend and propose the same hour each week.' },
  team: { t: 'Do one job on someone else’s project', d: 'Joining as a helper is the easiest way to learn how you work with others.', first: 'Offer one specific hour of help to a club.' },
  technical: { t: 'Learn one tool well enough to use it', d: 'Pick the tool your project needs: a spreadsheet, a sensor, a design app or a little code.', first: 'Follow one beginner tutorial to the end.' },
  communication: { t: 'Explain your work to a ten-year-old', d: 'If it survives that, it will survive an email to a professor.', first: 'Write your project in two sentences with no jargon.' },
  problem: { t: 'Keep a “stuck list”', d: 'Write what you tried and what happened. It turns being stuck into evidence.', first: 'Start with the thing that is unclear right now.' },
};

const clip = (s: string) => { const t = s.trim().replace(/\s+/g, ' ').replace(/\.+$/, ''); return t.length > 90 ? t.slice(0, 88).trimEnd() + '…' : t; };
/** Someone the student already trusts, to practice on first. */
const ally = (p: Profile) => { const k = p.support.find(x => x !== 'none' && x !== 'teacher'); return k ? [{ from: 'Comfort' as const, t: `Practice it once with someone you trust. You named ${SUPPORT[k][0].toLowerCase() + SUPPORT[k].slice(1)}` }] : []; };
export function buildPathway(p: Profile, fieldId?: string, now?: string): Pathway {
  if (young(p)) return buildYoung(p, fieldId, now);
  const ranked = rankFields(p), field = FIELD[fieldId ?? ranked[0].f.id], second = ranked.find(r => r.f.id !== field.id)!.f;
  const f = field.id, S = (k: string) => `${f}:${k}`, club = clubFor(field, p), project = pickProject(field, p), st = strengths(p), wk = weaknesses(p), stretch = wk[0];
  const careers = p.careers.map(c => CAREER[c]).filter(c => c?.field === f), opps = matchOpps(p, f, now).filter(m => m.fits && !m.late && !m.o.closed), left: Pathway['left'] = [];
  const cap = p.hours <= 2 ? 2 : p.hours <= 5 ? 3 : 4, short = field.short.toLowerCase(), strong = st.find(k => project.skills.includes(k)), sch = p.schoolName || 'your school';
  const note = p.follow[f] ? field.follow.options.find(o => o.label === p.follow[f])?.note : undefined;

  // ---------- Phase 1: look around ----------
  const p1: Step[] = [];
  if (!p.clubsKnown) p1.push({ id: S('audit'), stage: 1, kind: 'School', t: `Find out what ${sch} already has`, d: 'Get the full list of clubs and advisors from the activities office or school site. Add it here and this plan will rewrite itself around it.', first: 'Search your school’s site for “clubs”, copy the list and paste it into the School page.', why: [{ from: 'School', t: 'We don’t know your school’s clubs yet, and that changes what is worth starting' }], hrs: 1, link: { t: 'Add your clubs', to: 'school' } });
  if (p.unsure || !p.fields.length) p1.push({ id: S('sample'), stage: 1, kind: 'Explore', t: `Try ${short} for one afternoon before you commit`, d: `Compare it with ${second.short.toLowerCase()}. Spend two hours on each and notice which one you keep thinking about.`, first: project.first, why: [{ from: 'Interest', t: `You said you’re still deciding, so this tests an idea cheaply. ${ranked.find(r => r.f.id === f)!.why.length ? 'We suggest it because ' + ranked.find(r => r.f.id === f)!.why[0] + '.' : ''}` }], hrs: 4, link: { t: 'Explore careers', to: 'careers' } });
  p1.push({ id: S('idea'), stage: 1, kind: 'Project', t: `Scope it: ${project.t.toLowerCase()}`, d: project.d, first: project.first, why: [{ from: 'Interest', t: note && !/sampler|sample|not sure/i.test(note) ? `It can lean toward ${note}, which you said pulls you most` : careers[0] ? `It’s work a ${careers[0].name.toLowerCase()} would recognize` : `It’s a real taste of ${short}` }, ...(strong ? [{ from: 'Strength' as const, t: `It uses your ${SKILLS[strong].n.toLowerCase()}` }] : []), ...(p.wonder ? [{ from: 'Interest' as const, t: `You wondered: “${clip(p.wonder)}” Bend the project toward that if you can` }] : []), ...(project.cost === 0 ? [{ from: 'Budget' as const, t: 'It costs nothing' }] : [])], hrs: 3 });
  if (club && club.role === 'none') p1.push({ id: S('visit'), stage: 1, kind: 'School', t: `Sit in on one ${club.name} meeting`, d: 'Go once, just to watch. Notice what members actually do and what nobody has time for.', first: 'Find the day and room, and put it in your planner.', why: [{ from: 'School', t: `${sch} already has it, so you can start with people rather than paperwork` }, ...(nervous(p, 'recruit') || (p.skills.social ?? 3) <= 2 ? [{ from: 'Comfort' as const, t: 'Nobody has to be asked for anything yet' }] : [])], hrs: 1 });

  // ---------- Phase 2: step in ----------
  const p2: Step[] = [];
  if (club) {
    if (club.role === 'none') p2.push({ id: S('join'), stage: 2, kind: 'School', t: `Join ${club.name}`, d: `Become a regular before you suggest anything. Offer to take one small job${stretch === 'speaking' ? ' behind the scenes' : ''}.`, first: 'Attend three meetings in a row.', why: [{ from: 'School', t: `A second ${short} club would compete with this one` }], hrs: 6 });
    else p2.push({ id: S('advisor'), stage: 2, kind: 'Leadership', t: club.role === 'leader' ? `Ask your advisor what ${club.name} should be known for` : `Ask the ${club.name} advisor for a real responsibility`, d: club.role === 'leader' ? 'You already lead it. Use this conversation to agree on one goal bigger than running meetings.' : 'Ask to own something specific. It’s easier to say yes to a job than to a title.', first: 'Write down two jobs you could own from start to finish.', why: [{ from: 'School', t: club.role === 'leader' ? 'You have the position, so the next step is what you do with it' : 'You’re already a member, so you’ve earned this conversation' }, ...(nervous(p, 'talkTeacher') ? [{ from: 'Comfort' as const, t: 'It’s broken into small steps because talking to teachers feels hard right now' }] : []), ...ally(p)], ladder: ladder('talkTeacher', p, club.name), hrs: 2, link: { t: 'Get a script', to: 'school' } });
    left.push({ t: `Starting a new ${short} club`, d: `${club.name} already exists at ${sch}. Building inside it gets you to real work sooner. Come back to this if you outgrow it.` });
  } else if (p.clubsKnown) {
    if (p.hours <= 2) left.push({ t: `Founding ${NEW_CLUB[field.id]}`, d: `${sch} doesn’t have one, but a club takes three or more hours a week. With ${p.hours} hours, a project of your own will go further.` });
    else p2.push({ id: S('propose'), stage: 2, kind: 'School', t: `Propose ${NEW_CLUB[field.id]} to one teacher`, d: 'You found a real gap. Bring a half-page plan and ask for five minutes, not a commitment.', first: 'List three teachers who might care, and why each one would.', why: [{ from: 'School', t: `Nothing like it is on the list you gave for ${sch}` }, ...(nervous(p, 'talkTeacher') ? [{ from: 'Comfort' as const, t: 'You said this feels hard, so there’s a run-up first' }] : []), ...ally(p)], ladder: ladder('talkTeacher', p, `a ${field.clubName}`), hrs: 4, link: { t: 'Get a script', to: 'school' } });
  }
  const near = opps.find(m => m.o.reach === 1 && ['Volunteer', 'Community science', 'Leadership'].includes(m.o.kind));
  if (near) p2.push(oppStep(near, 2, S, 'Local'));
  const org = matchOrgs(p, f)[0].o, act: ActionId = org.type === 'University' || org.type === 'Research institute' ? 'emailProf' : /Company|Startup|Local business/.test(org.type) ? 'emailCompany' : 'nonprofit';
  const want = p.contact.includes('research') ? 'research' : p.contact.includes('shadow') ? 'shadow' : '', profs = want ? matchProfs(p, f) : [];
  if (profs.length) p2.push({ id: S('reach'), stage: 2, kind: 'Outreach', t: `Write to one professor who works on ${short}`, d: `We list ${profs.length} near you, with the email address each one’s department publishes. ${want === 'shadow' ? 'Ask to observe for part of a day.' : 'Ask about one small task, or for advice on what to learn first.'} Most won’t have room for a high school student, so a kind no is normal.`, first: 'Choose two and read about their work before you write a word.', why: [{ from: 'Goal', t: want === 'shadow' ? 'You said you’d like to shadow someone at work' : 'You said you’d like to help with research' }, ...(nervous(p, 'emailProf') ? [{ from: 'Comfort' as const, t: 'This makes you nervous, so it comes with a slower run-up' }] : [])], ladder: ladder('emailProf', p, 'their work'), hrs: 3, link: { t: 'See the professors', to: 'outreach-professors' } });
  else p2.push({ id: S('reach'), stage: 2, kind: 'Outreach', t: `Ask one person at ${org.name} one good question`, d: `They work on ${org.subj}. ${org.angle}.`, first: `Look at ${org.where}.`, why: [{ from: 'Place', t: 'It’s one of the closest strong matches in our directory' }, ...(nervous(p, act) ? [{ from: 'Comfort' as const, t: `“${ACTIONS[act]}” makes you nervous, so practice on someone friendly first` }] : [])], ladder: ladder(act, p, 'their work'), hrs: 2, link: { t: 'Draft the email', to: 'outreach-' + org.id } });
  if (stretch) p2.push({ id: S('stretch-' + stretch), stage: 2, kind: 'Growth', ...STRETCH[stretch], why: [{ from: 'Growth', t: `You rated ${SKILLS[stretch].n.toLowerCase()} low. This is the smallest useful practice` }], hrs: 3, skill: stretch });

  // ---------- Phase 3: make something ----------
  const p3: Step[] = [];
  p3.push({ id: S('make'), stage: 3, kind: 'Project', t: `Finish it: ${project.out.toLowerCase()}`, d: `Take “${project.t.toLowerCase()}” to a version you’d show a stranger. Plan about ${project.hrs} hours, which is roughly ${Math.max(2, Math.ceil(project.hrs / Math.max(1, p.hours * 0.6)))} weeks at your pace.${SNAG[p.snag] ? ` ${SNAG[p.snag].tip}.` : ''}`, first: p.crew === 'pair' || p.crew === 'team' ? 'Ask one person to do it with you, then block two sessions a week in your planner.' : 'Block two sessions a week in your planner.', why: [{ from: 'Time', t: `Sized for ${p.hours} hours a week` }, ...(p.values.includes('Building something independently') ? [{ from: 'Goal' as const, t: 'You value building something independently' }] : [])], hrs: project.hrs, skill: strong, ladder: ladder('startAlone', p, project.t.toLowerCase()), link: { t: 'Plan the sessions', to: 'planner' } });
  const helper = !!p.fix || p.style.includes('help') || p.motive.includes('help') || p.values.includes('Community impact');
  if (club && club.role !== 'leader') p3.push({ id: S('improve'), stage: 3, kind: 'Initiative', t: `Start something new inside ${club.name}`, d: `Propose ${field.improve}.`, first: 'Describe it to two members and see who lights up.', why: [{ from: 'School', t: 'The club gives you a room, an advisor and people on day one' }], hrs: 16, ladder: ladder('recruit', p, club.name), link: { t: 'Build the proposal', to: 'school' } });
  else p3.push({ id: S('launch'), stage: 3, kind: 'Initiative', t: field.launch.t, d: field.launch.d, first: 'Write one paragraph on who it helps and how you’d know.', why: [{ from: 'School', t: club ? `You’ve led ${club.name}, so a new program is the next real step` : 'This would be new at your school' }], hrs: 20, ladder: ladder('askPrincipal', p, field.launch.t.toLowerCase()), link: { t: 'Build the proposal', to: 'school' } });
  const fresh = p.past.includes('none'), seasoned = p.past.some(x => x === 'won' || x === 'research');
  const comp = opps.find(m => (m.o.kind === 'Competition' || m.o.kind === 'Research') && m.o.id !== near?.o.id && m.o.reach <= (fresh ? (p.grade >= 11 ? 2 : 1) : p.grade >= 11 || seasoned ? 3 : 2)) ?? opps.find(m => m.o.kind === 'Competition' && m.o.id !== near?.o.id && m.o.reach < 3);
  if (comp) p3.push(oppStep(comp, 3, S, comp.o.kind));
  const wide = opps.find(m => (m.o.region === 'National' || m.o.region === 'Global') && m.o.kind === 'Competition' && m.o.f.includes(f) && m.o.id !== near?.o.id && m.o.id !== comp?.o.id && m.o.reach < 3 && !(p.scale.length === 1 && p.scale[0] === 'near'));
  if (wide) p3.push(oppStep(wide, 3, S, wide.o.region === 'Global' ? 'Global' : 'National'));
  if (helper) p3.push({ id: S('community'), stage: 3, kind: 'Community', t: field.community.t, d: field.community.d, first: 'Ask one person it’s meant for whether they’d want it.', why: [{ from: 'Goal', t: p.fix ? `You’d like to change this near you: “${clip(p.fix)}”` : 'You said helping people matters to you' }], hrs: 18, ladder: ladder('nonprofit', p, field.community.t.toLowerCase()) });
  if (helper) p3.sort((a, b) => ord(a) - ord(b));

  // ---------- Phase 4: keep it going ----------
  const p4: Step[] = [], senior = p.grade >= 12;
  p4.push({ id: S('publish'), stage: 4, kind: 'Publication', t: 'Put the work where people can find it', d: `A good home for it: ${field.publish}.`, first: 'Write a 100-word summary for someone outside the field.', why: [{ from: 'Goal', t: p.values.find(v => /Research|Journalism|Intellectual/.test(v)) ? `You value ${p.values.find(v => /Research|Journalism|Intellectual/.test(v))!.toLowerCase()}` : 'Finished work opens doors that intentions can’t' }], hrs: 8, ladder: ladder('article', p, short) });
  if (senior) p4.push({ id: S('handover'), stage: 5, kind: 'Legacy', t: 'Hand it to someone younger', d: 'Write a two-page guide and train one successor. That’s what makes it last after June.', first: 'Name the person.', why: [{ from: 'Grade', t: 'You graduate this year, so continuity matters more than growth' }], hrs: 6 });
  else p4.push({ id: S('sustain'), stage: 4, kind: 'Leadership', t: 'Bring in two people and share the work', d: 'Give each of them something real to own. An activity that survives your busy week is worth more than three that don’t.', first: 'List the jobs you do that someone else could learn.', why: [{ from: 'Grade', t: `You have ${12 - p.grade === 1 ? 'a year' : `${12 - p.grade} more years`} to let this grow` }], hrs: 12, ladder: ladder('recruit', p, short) });
  const big = opps.find(m => m.o.reach === 3 && m.o.id !== comp?.o.id);
  if (big && p.grade >= 10) p4.push(oppStep(big, 4, S, 'Stretch goal'));
  p4.push({ id: S('impact'), stage: 5, kind: 'Impact', t: 'Measure what changed, and say it plainly', d: 'Count something that matters to the people involved: readers, repairs, samples, hours of help. Then ask one of them what it meant.', first: 'Pick the number now, so you can start counting.', why: [{ from: 'Goal', t: p.goal ? `It connects back to your goal: “${p.goal.slice(0, 90)}${p.goal.length > 90 ? '…' : ''}”` : 'It turns activity into something you can stand behind' }], hrs: 4 });

  const costly = matchOpps(p, f, now).find(m => m.o.cost === 'High cost' && m.o.f.includes(f)); if (costly && p.budget < 2) left.push({ t: costly.o.t, d: `It charges a significant fee, and you set a ${p.budget ? 'small' : 'zero'} budget. Nothing in your plan depends on paying to take part.` });
  const later = matchOpps(p, f, now).find(m => m.o.f.includes(f) && p.grade < m.o.g[0] && m.o.g[0] <= 12); if (later) left.push({ t: later.o.t, d: `It opens in ${later.o.g[0]}th grade. The steps here will make you a stronger applicant by then.` });
  if (p.barriers.includes('time')) left.push({ t: 'A longer list', d: `You’re short on time, so each stage stops at ${cap} steps. Finishing two things beats starting six.` });

  const trim = (a: Step[]) => a.slice(0, cap);
  const thesis = [
    careers[0] ? `You chose ${careers.slice(0, 2).map(c => c.name.toLowerCase()).join(' and ')} as a career to look into, so this pathway builds toward ${short}.` : p.unsure ? `You’re still exploring, so this pathway tests ${short} with small, low-risk steps before asking for commitment.` : `This pathway builds from your interest in ${short}.`,
    strong ? `It leans on your ${SKILLS[strong].n.toLowerCase()}${stretch ? ` and gives ${SKILLS[stretch].n.toLowerCase()} a little practice each week` : ''}.` : stretch ? `It gives ${SKILLS[stretch].n.toLowerCase()} a little practice each week.` : '',
    club ? `${club.name} is your base at school.` : p.clubsKnown ? `${sch} has a gap here, which you could fill.` : '',
  ].filter(Boolean).join(' ');
  return { field, second, club, project, thesis, stretch, left, phases: [
    { name: 'Look around', when: 'Next 3 weeks', steps: trim(p1) }, { name: 'Step in', when: 'This term', steps: trim(p2) }, { name: 'Make something', when: senior ? 'By spring' : '3 to 9 months', steps: trim(p3) }, { name: 'Keep it going', when: senior ? 'Before graduation' : 'Next school year', steps: trim(p4) } ] };
}
/** The plan for grades 6 and 7. Small projects, people the student already knows, and an adult for anything outside school. */
function buildYoung(p: Profile, fieldId?: string, now?: string): Pathway {
  const ranked = rankFields(p), field = FIELD[fieldId ?? ranked[0].f.id], second = ranked.find(r => r.f.id !== field.id)!.f, f = field.id, S = (k: string) => `${f}:${k}`, short = field.short.toLowerCase();
  const club = clubFor(field, p), project = YOUNG[f], st = strengths(p), stretch = weaknesses(p)[0], strong = st.find(k => project.skills.includes(k)), cap = p.hours <= 2 ? 2 : p.hours <= 5 ? 3 : 4;
  const all = matchOpps(p, f, now), opps = all.filter(m => m.fits && !m.late && !m.o.closed && m.o.cost !== 'High cost' && m.o.reach < 3), left: Pathway['left'] = [];
  const near = opps.find(m => m.o.kind !== 'Competition'), comp = opps.find(m => m.o.kind === 'Competition' && m.o.f.includes(f));
  const p1: Step[] = [];
  p1.push({ id: S('idea'), stage: 1, kind: 'Project', t: project.t, d: project.d, first: project.first, why: [{ from: 'Interest', t: `It’s a quick way to find out if you like ${short}` }, ...(strong ? [{ from: 'Strength' as const, t: `It uses your ${SKILLS[strong].n.toLowerCase()}` }] : []), { from: 'Budget', t: 'It costs little or nothing' }], hrs: 2 });
  if (p.unsure || !p.fields.length) p1.push({ id: S('sample'), stage: 1, kind: 'Explore', t: `Compare it with ${second.short.toLowerCase()}`, d: `Give this one a try too: ${YOUNG[second.id].t.toLowerCase()}. Which one did you keep thinking about?`, first: YOUNG[second.id].first, why: [{ from: 'Interest', t: 'You’re not sure yet, and trying two things is a good way to find out' }], hrs: 2, link: { t: 'Explore careers', to: 'careers' } });
  if (club && club.role === 'none') p1.push({ id: S('visit'), stage: 1, kind: 'School', t: `Go to one ${club.name} meeting`, d: 'Just watch. You don’t have to join.', first: 'Find out the day and the room.', why: [{ from: 'School', t: 'Your school already has it' }], hrs: 1 });
  if (!p.clubsKnown) p1.push({ id: S('audit'), stage: 1, kind: 'School', t: 'Find out what clubs your school has', d: 'Ask your homeroom teacher or look on the school website. Add them here and your plan will change to fit.', first: 'Ask one teacher where the club list is.', why: [{ from: 'School', t: 'We don’t know your school’s clubs yet' }], hrs: 1, link: { t: 'Add your clubs', to: 'school' } });
  const p2: Step[] = [];
  if (club) p2.push(club.role === 'none' ? { id: S('join'), stage: 2, kind: 'School', t: `Join ${club.name}`, d: 'Go three times before you decide whether it’s for you.', first: 'Ask a friend to come to the first one.', why: [{ from: 'School', t: `It’s the easiest way to meet people who like ${short}` }], hrs: 6 } : { id: S('advisor'), stage: 2, kind: 'Leadership', t: `Offer to do one job in ${club.name}`, d: 'Pick something small that helps, such as setting up, taking photos or welcoming new people.', first: 'Ask the teacher who runs it, “What could I help with?”', why: [{ from: 'School', t: 'You’re already part of it' }], ladder: ladder('talkTeacher', p, club.name), hrs: 3 });
  p2.push({ id: S('ask'), stage: 2, kind: 'People', t: `Ask someone you know about ${short}`, d: 'A teacher, a librarian or a relative is perfect. Ask what they’d read, watch or try first.', first: 'Write down one question you really want answered.', why: [{ from: 'Growth', t: 'Asking good questions gets easier with practice' }, ...(nervous(p, 'talkTeacher') ? [{ from: 'Comfort' as const, t: 'It’s someone you already know, so it’s a gentle place to start' }] : [])], hrs: 1 });
  if (near) p2.push(oppStep(near, 2, S, 'Local', true));
  if (stretch) p2.push({ id: S('stretch-' + stretch), stage: 2, kind: 'Growth', ...STRETCH[stretch], ...YOUNG_STRETCH[stretch], why: [{ from: 'Growth', t: `You said ${SKILLS[stretch].n.toLowerCase()} is hard for you. This is a small way to practice` }], hrs: 2, skill: stretch });
  const p3: Step[] = [];
  p3.push({ id: S('make'), stage: 3, kind: 'Project', t: `Finish it: ${project.out.toLowerCase()}`, d: `It doesn’t have to be perfect. It should take about ${project.hrs} hours, a little at a time.`, first: 'Pick one afternoon a week and put it in your planner.', why: [{ from: 'Time', t: `It fits in ${p.hours} ${p.hours === 1 ? 'hour' : 'hours'} a week` }], hrs: project.hrs, skill: strong, link: { t: 'Plan the time', to: 'planner' } });
  p3.push({ id: S('share'), stage: 3, kind: 'Share', t: 'Show it to someone', d: 'Show your family, your class or a club. Ask what they liked and what confused them.', first: 'Choose who sees it first.', why: [{ from: 'Growth', t: 'You’ll notice things you’d never spot by yourself' }], ladder: ladder('present', p, short), hrs: 1 });
  if (comp) p3.push(oppStep(comp, 3, S, 'Competition', true));
  const p4: Step[] = [
    { id: S('see'), stage: 4, kind: 'Explore', t: `See ${short} in real life`, d: `An idea to do with an adult: ${project.see[0].toLowerCase() + project.see.slice(1)}.`, first: 'Ask a parent, guardian or teacher if they’d go with you.', why: [{ from: 'Place', t: 'Seeing the real thing beats reading about it' }], hrs: 3 },
    { id: S('reflect'), stage: 4, kind: 'Reflect', t: 'Decide: keep going, change it or try something new', d: 'All three are good answers. Write down what you liked, what you didn’t and what you’d try next.', first: 'Finish this sentence: “I forgot about the time when I was…”', why: [{ from: 'Goal', t: p.goal ? `You wrote: “${p.goal.slice(0, 90)}${p.goal.length > 90 ? '…' : ''}”` : 'You have years to change your mind' }], hrs: 1 },
  ];
  if (club) left.push({ t: 'Starting your own club', d: `${club.name} is already there. Being a good member comes first.` });
  left.push({ t: 'Emailing people you don’t know', d: 'Ask a parent, guardian or teacher to write to anyone outside your school, and to come along if you visit.' });
  left.push({ t: 'College planning', d: 'It can wait. Right now, find out what you enjoy and do your best in class.' });
  const later = all.find(m => m.o.f.includes(f) && p.grade < m.o.g[0] && m.o.g[0] <= 9 && m.o.cost !== 'High cost'); if (later) left.push({ t: later.o.t, d: `It opens in ${later.o.g[0]}th grade, so there’s nothing to do yet.` });
  const trim = (a: Step[]) => a.slice(0, cap);
  const thesis = [p.unsure ? `You’re still exploring, so this plan tries ${short} in small ways.` : `This plan starts from your interest in ${short}.`, strong ? `It uses your ${SKILLS[strong].n.toLowerCase()}.` : '', club ? `${club.name} is a good place to meet people who like it too.` : ''].filter(Boolean).join(' ');
  return { field, second, club, project, thesis, stretch, left, phases: [{ name: 'Try it', when: 'Next 3 weeks', steps: trim(p1) }, { name: 'Find your people', when: 'This term', steps: trim(p2) }, { name: 'Finish something', when: 'By the end of the school year', steps: trim(p3) }, { name: 'Look back', when: 'This summer', steps: trim(p4) }] };
}
/** Replacements where the high school version mentions advisors, professors or data work. */
const YOUNG_STRETCH: Partial<Record<SkillId, { t: string; d: string; first: string }>> = {
  academics: { t: 'Pick one good homework spot', d: 'Same place, same time, phone in another room. It makes the rest of the evening yours.', first: 'Try it tomorrow for 20 minutes.' },
  writing: { t: 'Write five lines a week', d: 'Say what you did, what surprised you and what’s next. Nobody grades it.', first: 'Write today’s five lines.' },
  math: { t: 'Make one chart about your week', d: 'Count something you care about and draw it. That’s real math.', first: 'Choose what to count.' },
  leadership: { t: 'Be the person who does one job', d: 'Pick one small job at home or in a group and do it every time without being asked.', first: 'Choose the job.' },
  research: { t: 'Look one thing up properly', d: 'Find the same fact in two places. If they disagree, ask a librarian why.', first: 'Write down one thing you’ve always wondered.' },
  organization: { t: 'Write tomorrow’s list tonight', d: 'Three things, on paper. Cross them off.', first: 'Write tonight’s list.' },
  social: { t: 'Say hi to one new person a week', d: 'Ask about something you can see, such as a book, a sticker or a game.', first: 'Think of someone who might like company.' },
  solo: { t: 'Work next to someone', d: 'Do your project while a friend or relative does theirs.', first: 'Ask someone to pick a time with you.' },
  technical: { t: 'Learn one tool', d: 'It could be a sewing needle, a drill with an adult, or Scratch.', first: 'Ask someone to show you the first step.' },
  communication: { t: 'Explain your project in two sentences', d: 'Try it on someone younger than you. If they get it, it works.', first: 'Write the two sentences.' },
};
const ord = (s: Step) => ({ make: 0, community: 1, improve: 2, launch: 2 } as Record<string, number>)[s.id.split(':')[1]] ?? 3;
function oppStep(m: ReturnType<typeof matchOpps>[number], stage: Step['stage'], S: (k: string) => string, kind: string, kid = false): Step {
  const o = m.o;
  return { id: S('opp-' + o.id), stage, kind, t: `${o.kind === 'Competition' ? 'Enter' : o.kind === 'Research' || o.reach === 3 ? 'Apply to' : 'Try'} ${o.t}`, d: `${o.d}${o.status === 'listed' ? ' Confirm this cycle’s dates with the organizer.' : ''}`, first: kid ? 'Open the official page with a parent, guardian or teacher, and check the age rule and dates together.' : o.deadline ? `Put ${o.deadline.slice(5).replace('-', '/')} in your planner, with a reminder two weeks earlier.` : 'Open the official page and write down the next date and any age rule.', why: m.why.slice(0, 3).map(t => ({ from: /miles/.test(t) ? 'Place' : /Pays/.test(t) ? 'Budget' : /middle school/.test(t) ? 'Grade' : /experience|selective/.test(t) ? 'Comfort' : /Closes/.test(t) ? 'Time' : 'Interest', t })), hrs: o.reach === 3 ? 12 : 6, opp: o.id, link: { t: 'See details', to: 'map' } };
}
export const allSteps = (w: Pathway) => w.phases.flatMap(x => x.steps);
export const stepOpp = (s: Step) => (s.opp ? OPP[s.opp] : undefined);

/** How a college preference changes emphasis. Developmental advice only: nothing here predicts admission. */
export function valueLens(v: string): string {
  return ({ Research: 'Stay with one question long enough to be wrong about it. Keep a dated notebook.', Leadership: 'Show responsibility growing over time: a job, then a team, then someone you trained.', 'Community impact': 'Work with people, for more than one season, and ask them what changed.', Entrepreneurship: 'Sell or ship something small, and keep honest numbers, including the losses.', 'Academic achievement': 'Protect your grades first. Then go one course or book past the syllabus in one subject.', Journalism: 'Publish regularly, correct mistakes in public and keep your best three pieces.', 'Environmental impact': 'Pick one place on Long Island and return to it until you know it well.', Science: 'Do one investigation with proper controls, and explain it to someone outside science.', Economics: 'Answer one local question with real data and show your uncertainty.', 'Public policy': 'Follow one local decision from proposal to vote, and speak at least once.', 'Creative work': 'Finish pieces. A small body of completed work says more than one grand plan.', Athletics: 'Let commitment to your sport count, and connect it to coaching, data or health.', 'Intellectual exploration': 'Follow a question across two subjects and write about where they meet.', 'Building something independently': 'Make a thing with users, and keep it running after the excitement fades.' } as Record<string, string>)[v] ?? '';
}
