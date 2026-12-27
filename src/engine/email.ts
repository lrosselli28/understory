import type { Ask, Org } from '../data/orgs';
import { FIELD, NEW_CLUB } from '../data/fields';
import { SKILLS, gradeName, strengths, type Club, type Profile } from './profile';
import { rankFields } from './match';

export interface Draft { subject: string; body: string }
export interface MailInput { ask: Ask; noticed: string; question: string; proof: string; tone: 'warm' | 'brief' | 'formal'; to?: string }
const ASK: Record<Ask, { real: string; line: string; subj: string }> = {
  Mentorship: { real: 'Two or three short conversations over a few months. Ask for the first one only.', line: 'Would you be open to one 15-minute call in the next few weeks? I’d like to hear how you would approach this if you were starting out.', subj: 'a question about' },
  'Informational chat': { real: 'Fifteen minutes by phone or video, or answers by email.', line: 'Would you have 15 minutes for a call, or would you be willing to answer two questions by email?', subj: 'two questions about' },
  'Job shadowing': { real: 'Half a day of quiet observation. Hospitals and labs may have age and privacy rules.', line: 'Is there any chance I could observe for part of a day, following whatever rules you have for visitors under 18?', subj: 'a request to learn about' },
  Volunteering: { real: 'A fixed weekly slot. Reliability is what they need most.', line: 'I can offer a regular weekly time and would be glad to start with whatever is hardest to staff. Is there a next step I should take?', subj: 'an offer to help with' },
  'Research assistance': { real: 'A small task such as cleaning data, reading papers or logging samples. Few labs can take a high schooler straight away.', line: 'If there is a small task a careful beginner could do, such as organizing data or summarizing papers, I’d be glad to try it. If not, I’d value a suggestion for what to learn next.', subj: 'a question about' },
  'Project collaboration': { real: 'Their advice on scope, and a use for the finished work.', line: 'I plan to do this project either way. Would a version of it be useful to you, and what would make it more so?', subj: 'a project on' },
  Internship: { real: 'Often informal at first. Ask what a student your age has done there before.', line: 'Has a high school student ever helped your team, even informally? If so, I’d like to know how to be considered.', subj: 'an offer to help with' },
};
export const realistic = (a: Ask) => ASK[a].real;
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const end = (s: string) => (/[.?!]$/.test(s.trim()) ? s.trim() : s.trim() + '.');

export function coldEmail(p: Profile, o: Org, m: MailInput): Draft {
  const f = FIELD[rankFields(p).find(r => o.f.includes(r.f.id))?.f.id ?? o.f[0]], topic = o.subj.split(/,| and /)[0].trim(), who = p.name || '[your name]', sch = p.schoolName || '[your school]';
  const st = strengths(p)[0], hello = m.to ? `Dear ${m.to},` : m.tone === 'formal' ? `Dear ${o.name} team,` : 'Hello,';
  const intro = `My name is ${who}, and I’m in ${gradeName(p.grade)} at ${sch}.`;
  const noticed = m.noticed ? end(/^(i|i’ve|i've|my)\s/i.test(m.noticed.trim()) ? cap(m.noticed.trim()) : `I was interested to see ${m.noticed.trim().replace(/^(Your|The)\b/, x => x.toLowerCase())}`) : `[One specific thing you read or saw about their work on ${o.subj}]`;
  const proof = m.proof ? end(cap(m.proof)) : st && m.tone !== 'brief' ? `I’m still a beginner, but I’m careful and I put real time into ${SKILLS[st].n.toLowerCase()}.` : '';
  const q = m.question ? `What I’d most like to ask is this: ${m.question.trim().replace(/[.?]*$/, '')}?` : '';
  const parts = m.tone === 'brief' ? [`${intro} ${noticed}`, q, ASK[m.ask].line] : [intro + ` I’m trying to learn whether ${f.short.toLowerCase()} is a direction I want to follow.`, noticed + (proof ? ' ' + proof : ''), q, ASK[m.ask].line, 'I know you’re busy, so even a one-line reply or a pointer to someone else would help.'];
  return { subject: `High school student with ${ASK[m.ask].subj} ${topic}`, body: [hello, ...parts.filter(Boolean), `Thank you for your time,\n${who}\n${sch}`].join('\n\n') };
}
export const followUp = (p: Profile, o: Org): Draft => ({ subject: 'Following up on my note', body: `Hello,\n\nI wrote last week about ${o.subj.split(',')[0]} and wanted to follow up once in case it slipped by. If now isn’t a good time, I completely understand. If someone else would be better to ask, I’d be grateful for their name.\n\nThank you,\n${p.name || '[your name]'}\n${p.schoolName || '[your school]'}` });

/** Checks that keep outreach from reading like a mass email. */
export function lint(d: Draft): { ok: boolean; t: string }[] {
  const b = d.body, w = b.split(/\s+/).length;
  return [
    { ok: !/\[[^\]]+\]/.test(b), t: /\[[^\]]+\]/.test(b) ? 'Fill in the parts in [brackets]. The specific detail matters most.' : 'No blanks left to fill' },
    { ok: w <= 190, t: w <= 190 ? `${w} words, short enough to read on a phone` : `${w} words. Cut it below 190.` },
    { ok: !/passionate|esteemed|prestigious|dream|to whom it may concern|perfect candidate|humbly/i.test(b), t: /passionate|esteemed|prestigious|dream|to whom it may concern|perfect candidate|humbly/i.test(b) ? 'Swap stock phrases for something only you would write' : 'No stock phrases' },
    { ok: (b.match(/\?/g) ?? []).length >= 1 && (b.match(/\?/g) ?? []).length <= 3, t: (b.match(/\?/g) ?? []).length ? 'Asks a clear question' : 'Ask one clear question' },
    { ok: !/recommendation letter|college application|resume builder|my application/i.test(b), t: 'Keeps college applications out of it' },
  ];
}

export type SchoolAsk = 'start' | 'role' | 'improve' | 'event' | 'partner';
export const SCHOOL_ASKS: Record<SchoolAsk, string> = { start: 'Start a new club', role: 'Ask for a leadership role', improve: 'Improve an existing club', event: 'Run an event or competition', partner: 'Partner with a local organization' };
export interface Script { mail: Draft; talk: string[]; proposal: string[]; push: [string, string][] }
export function schoolScript(p: Profile, ask: SchoolAsk, who: 'teacher' | 'advisor' | 'principal', fieldId: string, club?: Club, teacher = ''): Script {
  const f = FIELD[fieldId], me = p.name || '[your name]', c = club?.name ?? f.clubName, dear = teacher || (who === 'principal' ? 'Principal [name]' : '[teacher’s name]');
  const what = { start: NEW_CLUB[f.id], role: `a specific responsibility in ${c}`, improve: `${f.improve}`, event: f.launch.t.toLowerCase(), partner: f.community.t.toLowerCase() }[ask];
  const need = { start: 'an advisor for one meeting every two weeks and a room', role: 'one job I can own for the next eight weeks', improve: 'ten minutes at the next meeting to describe it', event: 'approval for a date and a space', partner: 'your advice on what the school needs before I contact them' }[ask];
  const small = { start: 'a four-meeting trial', role: 'an eight-week trial', improve: 'a single session', event: 'a small first version for thirty people', partner: 'one joint activity' }[ask];
  return {
    mail: { subject: ask === 'role' ? `Could I take something on in ${c}?` : `Five minutes about ${ask === 'improve' ? c : what}?`, body: `Dear ${dear},\n\nI’m ${me}, in ${gradeName(p.grade)}. I’d like to propose ${what}. ${ask === 'start' ? `I checked the current club list and didn’t find anything like it.` : `I think it could help ${ask === 'role' ? 'the club, and I’d like to learn by doing it' : 'students who don’t have a way into this yet'}.`}\n\nI’ve written a half-page plan, and I’m suggesting ${small} so that it’s easy to stop if it doesn’t work. What I’d need is ${need}.\n\nCould I stop by for five minutes this week? Before school, lunch or after ninth period all work for me.\n\nThank you,\n${me}` },
    talk: [`“Hi, do you have five minutes? I’m ${me}. I had an idea and wanted your opinion before I take it further.”`, `“I’d like to try ${what}.”`, `“I’m suggesting ${small}, so there’s little risk.”`, `“What I’d need from you is ${need}.”`, '“What would you change about it?” Then stop talking and listen.'],
    proposal: [`What: ${cap(what)}`, `Why here: ${ask === 'start' ? `${p.schoolName || 'Our school'} has no group for this` : `Builds on ${c}`}`, `Who it serves: students interested in ${f.short.toLowerCase()}, including beginners`, `First eight weeks: ${small}, then a short review with you`, `What we need: ${need}`, 'Cost: $0 to begin', 'How we’ll know it worked: attendance, one finished piece of work, and what members say'],
    push: [['“We already have something like that.”', 'Good. Ask who runs it and offer to build this inside it.'], ['“I don’t have time to advise.”', 'Ask whether they’d advise the trial only, or who else they’d suggest.'], ['“You need more students first.”', 'Ask for the number, then come back with names.'], ['“No.”', 'Say thank you, and ask what would make it easier to say yes to. A no to this version is useful information.']],
  };
}
