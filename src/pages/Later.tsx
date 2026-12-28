import { YOUNG } from '../data/young';
import { pathwayOf, useStore } from '../lib/store';
import { copy, PageHead } from '../ui/bits';
/** What grades 6 and 7 see in place of the college, course, résumé and outreach tools. */
export const LATER = ['colleges', 'courses', 'resume', 'outreach'];
const WHY: Record<string, [string, string]> = {
  colleges: ['Colleges can wait', 'You have years before this matters. Finding out what you enjoy is a better use of today.'],
  courses: ['Course planning starts in high school', 'Most of your classes are chosen for you right now. Do your best in them, and tell a counselor if one feels too easy or too hard.'],
  resume: ['You don’t need a résumé yet', 'Your growth tree keeps track of what you’ve finished, so you’ll have it when you do need one.'] };
export function LaterPage({ page }: { page: string }) {
  const s = useStore(), w = pathwayOf(s), f = w.field, short = f.short.toLowerCase();
  if (page !== 'outreach') return <div className="band narrow about"><PageHead t={WHY[page][0]}><p>{WHY[page][1]}</p></PageHead><div className="row"><a className="btn" href="#pathway">Back to my plan</a><a href="#start">Change my grade</a></div></div>;
  const note = `I’m working on a project about ${short} for fun. It’s called “${w.project.t}”.\n\nI’d like to ask someone who works in ${short} a question. Could you help me find the right person and send the message with me?\n\nMy question is: [write your question here]`;
  return <div className="band narrow about"><PageHead t="Ask a grown-up to reach out with you"><p>In 6th and 7th grade, a parent, guardian or teacher should send the first message to anyone you don’t know.</p></PageHead>
    <h2>How to do it</h2><ol><li>Write down one question you really want answered.</li><li>Show it to an adult you trust and ask for their help.</li><li>Let them send it, read the reply together, and go with you if you visit.</li></ol>
    <h2>A note to give them</h2><div className="paper"><p className="pre">{note}</p><button className="btn soft" onClick={() => copy(note)}>Copy this</button></div>
    <h2>Places to visit together for {short}</h2><p>{YOUNG[f.id].see}.</p>
    <h2>Stay safe</h2><ul><li>Don’t share your full name, address, school or photos with people you don’t know.</li><li>If a message makes you uncomfortable, stop and tell an adult.</li></ul></div>;
}
