import type { SkillId } from '../data/fields';
export const SKILLS: Record<SkillId, { n: string; q: string }> = {
  academics: { n: 'Academics', q: 'Classes and tests' }, writing: { n: 'Writing', q: 'Essays, stories, explaining on paper' }, math: { n: 'Math', q: 'Numbers and logic' },
  speaking: { n: 'Public speaking', q: 'Talking to a room' }, creativity: { n: 'Creativity', q: 'Coming up with new ideas' }, leadership: { n: 'Leadership', q: 'Getting a group moving' },
  research: { n: 'Research', q: 'Digging until you find out' }, organization: { n: 'Organization', q: 'Keeping track of things' }, social: { n: 'Social confidence', q: 'Meeting new people' },
  solo: { n: 'Working alone', q: 'Self-directed work' }, team: { n: 'Working in groups', q: 'Shared projects' }, technical: { n: 'Technical skills', q: 'Code, tools, equipment' },
  communication: { n: 'Communication', q: 'Being understood' }, problem: { n: 'Problem solving', q: 'Getting unstuck' },
};
export type ActionId = 'talkTeacher' | 'askPrincipal' | 'emailProf' | 'emailCompany' | 'nonprofit' | 'event' | 'recruit' | 'present' | 'startAlone' | 'apply' | 'lead' | 'website' | 'article' | 'mentor';
export const ACTIONS: Record<ActionId, string> = {
  talkTeacher: 'Talking to a teacher about starting a club', askPrincipal: 'Asking a principal for permission', emailProf: 'Emailing a professor you have never met', emailCompany: 'Emailing a company you have never met',
  nonprofit: 'Approaching a nonprofit', event: 'Organizing an event', recruit: 'Asking other students to join you', present: 'Presenting your research in public', startAlone: 'Starting a project alone',
  apply: 'Applying for something competitive', lead: 'Taking a leadership position', website: 'Creating a website', article: 'Publishing an article', mentor: 'Asking an adult to mentor you',
};
export const COMFORT = ['', 'Not yet', 'Nervous', 'Okay with it', 'Easy'];
export const BARRIERS: Record<string, string> = {
  no: 'I’m afraid teachers will say no', adults: 'I don’t know how to approach adults', friends: 'I don’t have friends who want to join in', few: 'My school doesn’t offer many clubs', experience: 'I don’t have experience',
  confidence: 'I’m not confident in my abilities', money: 'I don’t have money to start something', begin: 'I don’t know where to begin', reject: 'I’m worried about being rejected', time: 'I don’t have enough time',
};
export const VALUES = ['Research', 'Leadership', 'Community impact', 'Entrepreneurship', 'Academic achievement', 'Journalism', 'Environmental impact', 'Science', 'Economics', 'Public policy', 'Creative work', 'Athletics', 'Intellectual exploration', 'Building something independently'];
export const REGIONS = ['Long Island', 'New York City', 'New York State', 'New England', 'Mid-Atlantic', 'Southeast', 'Midwest', 'West Coast', 'Anywhere in the United States', 'International'];
export const COLLEGES = ['Dartmouth', 'Boston College', 'Cornell', 'Columbia', 'Yale', 'Princeton', 'Harvard', 'University of Pennsylvania', 'Brown', 'NYU', 'Northeastern', 'Georgetown', 'University of Michigan', 'Stanford', 'MIT', 'UCLA', 'UC Berkeley', 'Duke', 'Northwestern', 'Johns Hopkins', 'Boston University', 'Tufts', 'Fordham', 'Syracuse', 'Stony Brook', 'Binghamton', 'Hofstra', 'Adelphi', 'Villanova', 'UNC Chapel Hill', 'University of Virginia', 'Notre Dame', 'Penn State', 'Rutgers', 'University of Delaware', 'Cooper Union', 'Howard University', 'Nassau Community College', 'Suffolk County Community College'];
export const WITH = { people: 'People', data: 'Data', tech: 'Technology', nature: 'Nature', ideas: 'Ideas', hands: 'My hands' } as const;
export const MOTIVE = { money: 'Earning well', research: 'Finding things out', help: 'Helping people', build: 'Building something', influence: 'Changing how things are run', create: 'Making something beautiful' } as const;
/** What a student does when nobody is asking, and what it says about what they like to work with and why. */
export const FREE: Record<string, { t: string; w?: keyof typeof WITH; m?: keyof typeof MOTIVE }> = {
  read: { t: 'Read or look things up', w: 'ideas' }, make: { t: 'Build or fix things', w: 'hands', m: 'build' }, code: { t: 'Code or mess with computers', w: 'tech' }, games: { t: 'Play strategy games', w: 'data' }, draw: { t: 'Draw, design or take photos', m: 'create' }, music: { t: 'Play music, sing or act', m: 'create' },
  film: { t: 'Make videos', w: 'tech', m: 'create' }, write: { t: 'Write', w: 'ideas', m: 'create' }, sport: { t: 'Play a sport or work out', w: 'people' }, outside: { t: 'Spend time outdoors', w: 'nature' }, animals: { t: 'Look after animals', w: 'nature', m: 'help' }, care: { t: 'Help friends or family', w: 'people', m: 'help' }, sell: { t: 'Sell or trade things', w: 'people', m: 'money' }, argue: { t: 'Debate the news', w: 'ideas', m: 'influence' }, stats: { t: 'Follow stats or markets', w: 'data', m: 'money' }, rest: { t: 'Rest, honestly' } };
export const SUBJECTS = ['Biology', 'Chemistry', 'Physics', 'Earth science', 'Math', 'Statistics', 'Computer science', 'English', 'History', 'Government', 'Economics', 'Psychology', 'World languages', 'Art', 'Music', 'Theater', 'Health', 'Technology', 'Business', 'Philosophy'];
export const PAST: Record<string, string> = { club: 'Joined a club or team', contest: 'Entered a contest', won: 'Won or placed in something', lead: 'Led a group', job: 'Had a paid job', volunteer: 'Volunteered regularly', research: 'Did my own research', publish: 'Published or performed something', start: 'Started something from nothing', none: 'None of these yet' };
export const STYLE: Record<string, string> = { write: 'Write it', compete: 'Take a test or solve problems', build: 'Build something', create: 'Make art or design', perform: 'Speak, perform or film', research: 'Investigate a question', help: 'Do something useful for people' };
export const SCALE: Record<string, string> = { near: 'Close to home', nation: 'Against students across the country', world: 'Against students around the world' };
export const CREW: Record<string, string> = { solo: 'On my own', pair: 'With one or two people', team: 'With a team', any: 'It depends' };
export const CONTACT: Record<string, string> = { research: 'Help a professor with research', shadow: 'Shadow someone at work', talk: 'Have one short conversation', volunteer: 'Volunteer somewhere', later: 'Not yet, I’d rather start by myself' };
export const SNAG: Record<string, { t: string; tip: string }> = { bored: { t: 'I lose interest', tip: 'Set an end date four weeks out, and decide then whether to go on' }, perfect: { t: 'I want it to be perfect', tip: 'Show someone a rough version in the first week' }, forget: { t: 'I get busy and forget', tip: 'Give it the same hour every week' }, stuck: { t: 'I get stuck and don’t know who to ask', tip: 'Pick one person now who you’ll ask when you’re stuck' }, scope: { t: 'It gets too big', tip: 'Write down what you’re leaving out before you start' }, none: { t: 'I usually finish', tip: 'You usually finish things, so aim a little higher this time' } };
export const SUPPORT: Record<string, string> = { parent: 'A parent or guardian', teacher: 'A teacher', counselor: 'A counselor', coach: 'A coach', sibling: 'An older student or sibling', friend: 'A friend', none: 'Nobody comes to mind' };
export const SEASONS: Record<string, string> = { after: 'After school', evening: 'Evenings', weekend: 'Weekends', breaks: 'School breaks', summer: 'Summer' };
export type Role = 'none' | 'member' | 'leader';
export interface Club { name: string; role: Role; advisor?: string; kind?: 'club' | 'sport' | 'research' | 'organization' }
export interface Commitment { name: string; hours: number }
export interface Profile {
  name: string; grade: number; fields: string[]; unsure: boolean; with: string[]; motive: string[]; follow: Record<string, string>; careers: string[]; curious: string[];
  skills: Partial<Record<SkillId, number>>; comfort: Partial<Record<ActionId, number>>; barriers: string[]; concern: string;
  schoolId?: string; schoolName: string; /** where they live or study, when the school isn't in our list */ area?: string; clubs: Club[]; clubsKnown: boolean;
  hours: number; budget: 0 | 1 | 2; travel: 'walk' | 'transit' | 'car'; commitments: Commitment[]; colleges: string[]; values: string[]; regions: string[]; goal: string; done: boolean;
  /** the longer questions */ tasks: Record<string, number>; free: string[]; loves: string[]; dreads: string[]; past: string[]; proud: string; wonder: string; style: string[]; scale: string[]; crew: string; contact: string[]; snag: string; support: string[]; seasons: string[]; fix: string;
}
export const emptyProfile = (): Profile => ({ name: '', grade: 10, fields: [], unsure: false, with: [], motive: [], follow: {}, careers: [], curious: [], skills: {}, comfort: {}, barriers: [], concern: '', schoolName: '', clubs: [], clubsKnown: false, hours: 4, budget: 0, travel: 'transit', commitments: [], colleges: [], values: [], regions: ['Long Island'], goal: '', done: false, tasks: {}, free: [], loves: [], dreads: [], past: [], proud: '', wonder: '', style: [], scale: [], crew: '', contact: [], snag: '', support: [], seasons: [], fix: '' });
export const skillsOf = (p: Profile, test: (n: number) => boolean) => (Object.entries(p.skills) as [SkillId, number][]).filter(([, v]) => test(v)).sort((a, b) => a[1] - b[1]).map(([k]) => k);
export const strengths = (p: Profile) => skillsOf(p, v => v >= 4).reverse();
export const weaknesses = (p: Profile) => skillsOf(p, v => v <= 2);
export const nervous = (p: Profile, a: ActionId) => (p.comfort[a] ?? 3) <= 2;
/** Grades 6 and 7 get a simpler plan: no name or school asked for, an adult makes first contact, and college waits. */
export const young = (p: { grade: number }) => p.grade <= 7;
/** Generative AI is off through 8th grade, even where the AI advisor is turned on. */
export const aiAllowed = (p: { grade: number }) => p.grade > 8;
export const AREAS = ['Nassau', 'Suffolk', 'New York City'];
export const gradeName = (g: number) => ({ 6: '6th grade', 7: '7th grade', 8: '8th grade', 9: '9th grade', 10: '10th grade', 11: '11th grade', 12: '12th grade' } as Record<number, string>)[g] ?? 'After high school';
/** Pull club names out of text pasted from a school site. */
export function parseClubs(text: string): string[] {
  const seen = new Set<string>();
  return text.split(/[\n,;•·|\t]+/).map(s => s.replace(/^[\s\-–*\d.)]+/, '').replace(/\s*[(:–-]\s*(advisor|adviser|mr|mrs|ms|dr|room|meets|contact).*$/i, '').replace(/\s{2,}/g, ' ').trim())
    .filter(s => s.length > 2 && s.length < 48 && s.split(' ').length <= 6 && !/^(clubs?|activities|extracurriculars?|home|menu|search|contact|page|sports|athletics|calendar)$/i.test(s) && !/https?:|@|\d{3}-\d{4}/.test(s))
    .filter(s => { const k = s.toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 60);
}
