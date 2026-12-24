# DevSim

A virtual software company and engineering simulation for college students and aspiring
software engineers. Users join a virtual company, take engineering tickets, change an
existing codebase, run tests, submit for review by an AI Tech Lead, and build an
evidence-based Skill Passport.

This file is the source of truth for product direction and development rules.

## Product principles

- Learn by doing, through realistic engineering workflows.
- Evaluate actual work, not quiz scores. Avoid points and leaderboard gamification.
- Give students evidence they can show recruiters.
- Accommodate beginners while exposing them to professional practice.

## Core user journey

Register → join or be assigned a company → enter a project → receive a ticket → read
requirements → change code in the workspace → run tests → submit → AI review → improve if
needed → evidence added to the Skill Passport.

## Portfolio goal

A recruiter opens one link, understands DevSim within a minute and can try it, and the owner
can explain how it works.

## Modules

1. **Engineering workspace:** dashboard showing the current ticket, feedback waiting and next
   step (includes the company profile), projects and a ticket board.
2. **Code workspace:** Monaco editor, file explorer, a predefined TypeScript repository, task
   instructions, tests, submission. Desktop only; phones can read tickets and passports.
3. **AI Tech Lead:** reviews correctness, readability, maintainability, edge cases, naming,
   bugs and practices. Comments sit beside the changed lines; the student fixes and resubmits.
4. **Skill Passport:** tickets completed, code changes, test results and reviews. Evidence
   only, no percentages or levels. A public link the student can share; private until then.
5. **Demo mode:** "Try the demo" opens a ready-filled account without sign-up.

## Non-negotiable rules

- Never execute submitted code on the API server. Arbitrary execution needs a properly
  isolated environment (Node's `vm` module is not one).
- Test results and AI review are stored and shown separately. Passing tests does not mean
  good code, and a review must never claim tests passed on its own authority.
- Every skill record traces back to a completed task and its review. No invented levels or
  arbitrary scores.
- The AI provider sits behind a replaceable service interface, with a deterministic
  fallback when no API key is set. API access needs its own credentials; a Claude Pro
  subscription does not provide it.

## Budget: $0

The owner pays nothing to build or run DevSim.

- Use only free tools and free plans, with no paid upgrades. Check a plan's current terms
  before relying on it, and tell the owner before anything would need a card.
- Database: Neon Free. API: Render free web service (sleeps when idle, so the UI needs a
  "waking up" state). Web: Vercel Hobby (non-commercial use only). Default subdomains.
- AI reviews: a free-tier provider behind the service interface, falling back to the
  deterministic review when there is no key or the quota is used up. Claude's API is paid,
  so it is not used.

## MVP scope

Depth over breadth: one company, one project, about six excellent tickets (bugs, small
features, one refactor).

Out of scope: multiple companies, admin roles, member lists, a separate activity feed,
multiplayer, a GitHub clone, multiple programming languages, gamification, social features.
Animations use Motion through `apps/web/src/motion/Animated.tsx`: short, purposeful, and
off for reduced motion. The one project has no pages of its own.

## Learner flow

Sign up → answer 3-4 questions (languages, projects, Git, goal) → starting level (Training,
Starter, Junior, Confident) → a roadmap of tickets → work, test, review → the roadmap adjusts
to results.

- **Training:** for students who don't know JavaScript. About 10 short lessons, each a note,
  an exercise in the editor and tests; passing unlocks the next. A short check lets others
  skip it. Listed separately from ticket work in the Skill Passport.
- Teach only what the next step needs, with links to free resources.
- Roadmaps use simple rules, not AI. Self-reported answers never enter the Skill Passport.
- About 12 tickets in total.

## Roadmap

Done: foundation, auth, dashboard, deployment with CI, tickets, code editor.

1. Test runner and submission
2. Training lessons
3. Starting questions and roadmap
4. AI review
5. Skill Passport with public link
6. Demo mode, polish, classmate testing (5-10 users), README with screenshots, video,
   architecture diagram and hard decisions

Work one step at a time and do not start the next without being asked.

## Architecture

pnpm monorepo, TypeScript throughout.

- `apps/web` (`@devsim/web`): React + Vite single-page app. Talks to the API over REST only.
- `apps/api` (`@devsim/api`): Express 5 on Node. `src/app.ts` configures the app,
  `src/server.ts` starts it.
- `packages/shared` (`@devsim/shared`): types, validation schemas and small constants used
  by both apps. Compiled to `dist/`, so it is built before the apps (root scripts do this).

Dependency direction: apps may import from `packages/*`. Packages never import from apps,
and apps never import from each other.

### Planned stack (add each when first needed)

- Web: Tailwind CSS, Motion for React, Monaco Editor, Lucide React, Inter font.
- Data: PostgreSQL with Prisma in `apps/api`. The web app never accesses the database.
- Auth: bcrypt password hashing, JWT, Secure HttpOnly cookies.
- Hosting: web on Vercel, API on Render or similar, database on Neon.

### Data model direction

User, Company, Membership, Project, Ticket, Submission, TestResult, Review, SkillRecord.
Use foreign keys, unique constraints, indexes and timestamps. Add each model with the
feature that needs it.

## Commands (from the root)

- `pnpm dev`, `pnpm dev:web`, `pnpm dev:api`
- `pnpm typecheck`, `pnpm test`, `pnpm build`
- New migration: `pnpm --filter @devsim/api db:migrate`
- Add a dependency: `pnpm --filter @devsim/api add <name>`

API tests use `node:test` and run against the database in `apps/api/.env`, removing only
what they create. There is no linter or frontend test yet.

## How authentication works

- Routes: `/api/auth/register`, `login`, `logout`, `me`. New users join `northwind-labs`.
- Session: a 7-day JWT in an HttpOnly, SameSite=Lax cookie. It cannot be revoked
  server-side before it expires.
- Protected API routes call `requireUserId` (`apps/api/src/auth/session.ts`).
- Prisma stays on 7.x; Prisma 8 has a different API.

## Frontend structure

- `layout/AppShell.tsx` holds navigation and loads the company once; pages read it with
  `useCompany()`. Only members can read a company (`GET /api/companies/:slug`).
- Colors are `light-dark()` tokens in `index.css`; the theme switch only changes
  `color-scheme`. Keep `build.cssTarget` in `vite.config.ts`, or manual themes break in
  production.
- In fetch effects, ignore answers that arrive after cleanup.

## Tickets

- `Ticket` is the shared backlog; `TicketProgress` is one student's status (no row = TODO).
- Allowed moves live in `canMoveTicket` (`packages/shared/src/ticket-status.ts`).
- Ticket texts are inserted by migrations. A new ticket needs sample code, `TEST_CASES`,
  `TICKET_GUIDE` and `HELPDESK_FILES` entries to match.

## Code workspace

- The sample project students edit is `samples/helpdesk` (its bugs are intentional: do not
  fix them). Its file list is `HELPDESK_FILES` in shared; a test keeps them in step.
- Only changed files are stored (`WorkspaceFile`), per student and ticket, and only while
  the ticket is In progress.
- Monaco is lazy-loaded and desktop only.
- Tests are in `packages/shared/src/testing`, run in a Web Worker in the student's browser
  (`runTests` executes code: never call it in the API). Submitting stores the files and the
  reported results and is the only way to reach In review.

## Training

- Lessons are data in `packages/shared/src/training.ts`; tests in `testing/lessons.ts`.
- `LessonProgress` holds each student's code and pass. The API enforces the order.
- Tickets are not locked behind Training, so there is no skip check.

## Roadmap rules

`buildRoadmap` (`packages/shared/src/roadmap.ts`) turns the three answers in `User.profile`
and the submissions into a level and ticket order. Each new ticket needs a `TICKET_GUIDE`
entry. `failedRuns` is counted by the browser.

## Reviews

- `apps/api/src/review/reviewer.ts`: Groq (`GROQ_API_KEY`, optional) with a rule-based
  fallback. Groq requires account holders to be 18+. Student name and email are never sent.
- APPROVED moves the ticket to Done, CHANGES_REQUESTED back to In progress. Only approved
  submissions count in the roadmap; RULES reviews never count as skill evidence.

## Skill Passport

- `apps/api/src/passport/routes.ts` builds it from APPROVED submissions. Only AI-reviewed
  tickets count as skills. Never include the email address.
- Private until `User.passportSlug` is set; the public page is `/p/:slug` (noindex).

## Demo

`POST /api/auth/demo` creates a throwaway account (`User.isDemo`, deleted after a day). Demo
accounts get no AI reviews and cannot share a passport.

## Visual identity and landing page

- Color tokens are in `index.css`. Color carries meaning: bug = danger, feature and passing =
  success, refactor = warning.
- Maya is a fictional Tech Lead. Her greetings are pre-written; only AI reviews say "AI".
- `/welcome` is built from `components/landing`. Keep "Try the demo" usable before scrolling.
  The "try a ticket" answers must match what the real HD-4 tests would do.
- Screenshots in `apps/web/src/assets` (light and dark): retake them after big visual changes.

## Inside the app

Inspired by the GeNIE student app, without copying it: no sidebar; a top bar with a sliding
menu (bottom tab bar on phones); every page opens with a deep plum `PageHeader` panel (path,
title, key numbers, branch graph); roomy rounded cards. Effects are in `motion/effects.tsx`
and `.spot`. No stickers or color blocks. Keep the editor plain.

## Deployment

- Web: https://devsim-navy.vercel.app (`vercel.json`). API: https://devsim-api.onrender.com
  (`render.yaml`, which also applies migrations). Both use the development Neon database.
- Login limits count failures per account, because visitors may share one proxy address.

## Coding conventions

- TypeScript `strict`. No `any`; use `unknown` and narrow it. Avoid `!` and `as` casts.
- ES modules. In `apps/api` and `packages/shared`, relative imports end in `.js`.
- Use `import type` (or inline `type`) for type-only imports.
- Prefer named exports.
- Files: React components `PascalCase.tsx`, other modules `kebab-case.ts`.
- API request and response shapes live in `packages/shared`.
- Validate all external input (request bodies, query strings, environment variables).
- Handle errors properly; avoid duplicated logic.
- Comments explain why, not what. Keep code readable for a beginner.

## UI direction

- Editorial and playful, chosen by the owner over the original indigo developer-tool look:
  cream with a deep plum accent and text (orange and blue were rejected), flat color blocks, Fraunces serif headlines with
  italic accents, Inter for text, original hand-drawn sketches.
- The landing page is interactive (draggable notes, a fixable ticket, scroll effects). Inside
  the app is calmer, and the code editor stays plain.
- Themes: light, dark and system, with a persisted preference.
- Motion respects reduced-motion. Responsive; the code workspace is desktop-first.
- Accessible: semantic HTML, keyboard support, visible focus, sufficient contrast.

## Working rules

- From the tickets step on, the owner writes one small piece in each step and you review it.
  Offer a well-bounded task and wait for their attempt.
- Do not add Claude as co-author or add AI attribution lines to commits or pull requests.
- Explain decisions well enough that the owner can defend them in an interview.
- Inspect the existing code first. Preserve working code; no unrelated refactoring.
- Make reasonable technical decisions independently; ask only when the answer changes the
  work.
- The project owner is new to full-stack backend work. Say what each major step does before
  doing it. For important decisions, explain what the technology is, why it is used and how
  the parts communicate, briefly and once. No line-by-line commentary unless asked.
- Do not add a dependency without a clear need. Use stable, compatible versions.
- Stay on TypeScript 6.x until `typescript-eslint` supports 7.
- Versions shared by several packages go in the catalog in `pnpm-workspace.yaml`.
- Never commit `.env` files or secrets. Document new variables in `.env.example`.
- Before finishing, run type checks, relevant tests and a production build. Fix failures;
  never claim something works without verifying it.
- Keep reports concise and do not write unnecessary documentation.
- Commit verified work without asking, in logically separate commits, and explain each
  commit (what, why, how). Never discard or overwrite the owner's work without permission.

## Decisions

- **Test execution:** MVP tests run in the student's browser. Results are labelled
  "unverified" because a client can fake them. Trusted results would need an isolated
  sandbox service.
- **Companies and tickets:** every new student joins one starter company and gets their own
  copy of each ticket.
- **Development database:** Neon PostgreSQL.
- **Auth cookies:** API routes live under `/api`. Vite proxies it in development and Vercel
  rewrites it to the API host in production, so the browser sees a single origin.
- **AI reviews:** fallback (rule-based) reviews do not count as skill evidence.

Still open: which free AI provider (Milestone 7).
