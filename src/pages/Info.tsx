import { CHECKED, FIRST_CHECKED, OPPS } from '../data/opportunities';
import { PROFS } from '../data/professors';
import { niceDate } from '../engine/match';
import { FEEDBACK_URL } from '../lib/site';
import { Out, PageHead } from '../ui/bits';
const FAQ: [string, React.ReactNode][] = [
  ['What does it cost?', 'Nothing. There are no ads and no paid version.'],
  ['Do students need an account or email?', 'No. Every page works without one.'],
  ['Do you collect student records?', <>No. We don’t ask schools for student data, and answers aren’t sent to us. The <a href="#privacy">privacy page</a> has the details.</>],
  ['Is it approved by our district or the state?', 'No, and we don’t claim to be. Please follow your district’s process for new websites before using it in class.'],
  ['Does it work for middle school?', 'Yes, from 6th grade. Grades 6 and 7 get a simpler version with small projects and shorter weeks. It doesn’t ask for a name or school, it leaves college out, and it asks an adult to make first contact with anyone outside school. Grade 8 uses the high school version.']];
/** For counselors and teachers deciding whether to test the site. */
export function SchoolsPage({ form = FEEDBACK_URL }: { form?: string }) {
  const dated = OPPS.filter(o => o.status === 'dated').length;
  return <div className="band narrow about"><PageHead t="For schools"><p>Understory is free for schools and students. It’s new, and we’d like educators to test it before it’s shared widely.</p></PageHead>
    <div className="row"><a className="btn" href="#home">Try Understory</a></div>
    <h2>What we’re asking</h2><ul><li>Spend 10 minutes trying it yourself</li><li>If it looks useful, invite a few students in grades 6 to 12 to try it</li><li>Tell us what was wrong, confusing or missing</li></ul>
    <h2>A 40-minute session</h2><ul><li><strong>First 20 minutes:</strong> students answer the questions. They can skip any of them, or choose “Skip ahead to my plan” if time runs short.</li><li><strong>Next 10 minutes:</strong> they read their pathway and mark one step they’d really do.</li><li><strong>Last 10 minutes:</strong> they check one opportunity on its official page and share one thing they’d change.</li></ul>
    <h2>What to know before you start</h2><ul><li>We looked up dates or rules for {dated} of {OPPS.length} opportunities between {niceDate(FIRST_CHECKED)} and {niceDate(CHECKED)}. The others say they aren’t confirmed, and students should check the official page.</li><li>Companies and organizations are places a student could contact. They haven’t advertised openings or partnered with us.</li><li>From 8th grade, students can also browse {PROFS.length} professors and the work emails their departments publish. Those professors haven’t signed up or agreed to take students. Grades 6 and 7 never see this list.</li><li>The content is strongest for Long Island. New York City has {OPPS.filter(o => o.region === 'New York City').length} listings, but fewer local organizations and schools to pick from.</li><li>The built-in advisor is an automated guide. It doesn’t replace a counselor.</li></ul>
    <h2 id="student-privacy">Student privacy</h2><ul><li><strong>Student data:</strong> we don’t receive any student’s name, answers or plan. They stay in the student’s browser.</li><li><strong>Accounts and tracking:</strong> there are no accounts, ads, tracking tools or cookies.</li><li><strong>AI:</strong> the advisor uses prewritten replies and runs in the browser. It isn’t generative AI.</li><li><strong>Hosting:</strong> GitHub Pages hosts the site and may log visitors’ IP addresses for security.</li><li><strong>Shared computers:</strong> students should choose “Erase my data” on the <a href="#about">About page</a> before they leave.</li><li><strong>Approval:</strong> no school, district or agency has reviewed or approved Understory. New York City schools can ask their privacy team whether it needs a review in ERMA, the city’s approval system. Other schools should check their district’s rules under Education Law 2-d.</li></ul><p>The <a href="#privacy">privacy page</a> has more.</p>
    <h2>Questions schools ask</h2><div className="faq">{FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
    <h2>Send feedback</h2>{form ? <p><Out href={form}>Open the feedback form</Out>. Please don’t include students’ names.</p> : <p>If we emailed you about testing Understory, reply to that message and tell us what worked and what didn’t. Please don’t include students’ names.</p>}</div>;
}
export function FamiliesPage() {
  return <div className="band narrow about"><PageHead t="For students and families"><p>You don’t need a plan, a passion or a perfect résumé to start. You need 10 to 20 minutes, and you can stop early.</p></PageHead>
    <div className="row"><a className="btn" href="#start">Start now</a></div>
    <h2>How it works</h2><ul><li><strong>Tell it about you.</strong> What you enjoy, how much time you have, and what makes you nervous.</li><li><strong>Get a pathway.</strong> Each step says why it’s there and how to begin.</li><li><strong>Do one thing.</strong> Mark it done and your tree grows.</li></ul>
    <h2>For parents and guardians</h2><ul><li>In grades 6 and 7, Understory asks an adult to send any message to someone outside school. From 8th grade, it suggests that students contact organizations, local businesses and professors. Please talk about who they’re writing to and go along to first meetings.</li><li>Check the cost, dates and eligibility of any program on its official page.</li><li>More activities aren’t better. The planner is built around the hours a student really has.</li></ul>
    <h2>If things feel heavy</h2><p>Understory isn’t a crisis service. In the U.S. you can call or text <strong>988</strong> at any time, or 911 in an emergency. A counselor or another adult you trust can help too.</p></div>;
}
/** Describes the site with no backend. Rewrite it before turning on accounts or email (see docs/backend.md). */
export function PrivacyPage() {
  return <div className="band narrow about"><PageHead t="Privacy"><p>This page describes how Understory works today. We’ll update it before anything changes.</p></PageHead>
    <h2>What stays on the student’s device</h2><p>Answers, plans and saved items are kept in the student’s own browser. Guests’ answers disappear when they close the tab. Students who choose “Save on this device” can erase everything from the <a href="#about">About page</a>.</p>
    <h2>What we receive</h2><ul><li>We don’t receive students’ answers, names or plans.</li><li>We don’t sell data or show ads.</li><li>We don’t ask schools for student information.</li><li>We don’t use cookies or tracking tools.</li></ul>
    <h2>The advisor</h2><p>The advisor picks from prewritten replies in the student’s browser. It isn’t generative AI, and questions typed into it aren’t sent to us or anyone else.</p>
    <h2>Other services involved</h2><ul><li>This site is hosted on GitHub Pages, which may log visitors’ IP addresses for security.</li><li>Links to Google Maps search for a type of business near the school’s town. Those links, and links to outside programs, open other sites, and their policies apply.</li></ul>
    <h2>Professors we list</h2><p>We show professors’ names, job titles, departments and work emails. All of it comes from their universities’ public pages, and we link to the page. We don’t add anything private.</p>
    <h2>Younger students</h2><ul><li>The version for grades 6 and 7 doesn’t ask for a name, school, email or birthday.</li><li>Children under 13 should use Understory with a parent, guardian or teacher.</li><li>What they type stays in their browser, like everyone else’s answers. It’s still wise to leave names and addresses out of the text boxes.</li><li>Links to other programs open other sites. Many ask for a parent’s permission, and some don’t allow children under 13 to make accounts.</li></ul></div>;
}
