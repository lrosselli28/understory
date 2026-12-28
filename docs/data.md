# Data

The rule: a missing value is fine, a guessed one isn't.

## Opportunities (`src/data/opportunities.ts`)

- `dated` means someone looked up this cycle's dates or rules. `CHECKED` holds the day. Everything else is `listed`, and the site tells students to confirm it.
- Open the official page before you add a deadline. Update `CHECKED` only after re-checking every dated entry.
- Use `res` when only residents of certain counties may apply.
- Passed deadlines disappear from recommendations on their own. Review the file each August and December.

## Organizations (`src/data/orgs.ts`)

Real organizations and what they work on. No personal names, no email addresses, no claim that they take students. `where` tells the student who to look for.

Companies count here too, even with no posted opportunity. The December 2026 batch at the end of the list was checked through web search: address and what they do, not whether they take students.

## Professors (`src/data/professors.ts`)

Names, titles, topics and work emails copied from a department's own public page, with the page linked and the day in `PROF_CHECKED`. Never guess an address from a pattern. Leave the topic empty when the page doesn't give one. Lecturers count only when the page lists their research. Check the list every August, and remove anyone who asks. Grades 6 and 7 never see it.

## National and global activities

They sit in `opportunities.ts` with region `National` or `Global` and no location. `way` says how a student takes part (write, compete, build, create, perform, research, help) and is matched to the questionnaire.

## Local businesses (`src/data/nearby.ts`)

Kinds of business per field, with a small first ask. We never name a shop. Each kind opens a Google Maps search near the student's town, and businesses a student adds stay in that student's own plan.

## Wages (`src/data/wages.ts`)

National medians from the BLS Occupational Outlook Handbook, each with a year and a link. Careers without a figure send students to O*NET. BLS publishes new figures yearly.

## Schools (`src/data/schools.ts`)

Name, town, county and an approximate location. Club lists belong to each student. To share lists between students, add a table with a source link and a review step. Never publish advisors' names from student entries.
