# Understory

A personal extracurricular and career pathway planner for students in grades 6 to 12 on Long Island and in New York City. A student answers questions one at a time. The site builds a pathway, a school strategy, an opportunity map, outreach drafts, a career explorer, a course plan, a college list, a résumé, a planner and a tree that grows as they finish real things.

It runs as a static site with no accounts and no keys. Adding the optional backend turns on synced accounts, email digests and an AI advisor.

## Grades 6 and 7

`young()` in `src/engine/profile.ts` switches on a simpler version. It doesn't ask for a name or school, uses the small projects in `src/data/young.ts`, sends outreach through an adult, and replaces the college, course and résumé pages with a short note.

## Run it

```bash
npm install
npm run dev
```

`npm test` runs the engine and data checks. `npm run build` writes the site to `dist/`.

## Put it on GitHub Pages

1. Push this folder to a repository with a `main` branch.
2. In the repository, open Settings, then Pages, and set Source to "GitHub Actions".
3. Push to `main`. `.github/workflows/deploy.yml` tests, builds and deploys.

Asset paths are relative and routes use `#`, so any repository name or custom domain works.

## What works without a backend

Everything on screen: onboarding, pathways, school tools, map, outreach, careers, tree, planner, alert settings with a live digest preview, and an on-device advisor. Guests' answers last for the browser tab. "Save on this device" keeps them in that browser.

## What the backend adds

Synced accounts by email link, digests by email, and an AI advisor. See [docs/backend.md](docs/backend.md).

## Where things are

| Path | What it holds |
| --- | --- |
| `src/data` | Fields, careers, wages, schools, opportunities, organizations, professors, map outlines |
| `src/engine` | Matching, pathways, growth, planner, emails, on-device advisor. Plain functions, no interface code |
| `src/lib` | State, routing, optional cloud, AI provider choice |
| `src/ui`, `src/pages` | Interface |
| `supabase` | Database schema and three server functions |
| `tests` | Rules the engine must never break |

[docs/data.md](docs/data.md) explains how to add and verify entries.
