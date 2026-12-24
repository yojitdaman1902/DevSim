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

## Modules

1. **Engineering workspace:** company dashboard and profile, membership and roles, projects,
   ticket board with status tracking, activity and submission history. The user can always
   see their company, project, assigned tasks and next step.
2. **Code workspace:** Monaco editor, file explorer, predefined JavaScript/TypeScript
   repositories, task instructions, test execution, submission. Extensible to other
   languages later.
3. **AI Tech Lead:** reviews correctness, readability, maintainability, logic, edge cases,
   naming, bugs and best practices. Gives an overall review, specific observations,
   suggested improvements and next steps.
4. **Skill Passport:** completed tickets, projects, demonstrated skills and competencies,
   test results, review feedback, submission history.
5. **Company simulation:** the professional setting that ties the other four together.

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

In order: authentication, company dashboard, membership, projects and tickets, code
workspace, controlled tests, submissions, AI review, Skill Passport, deployment and docs.

Out of scope: multiplayer or real-time collaboration, a GitHub clone, multiple programming
languages, complex employee management, elaborate gamification, social networking.

## Roadmap

1. Project foundation (done)
2. (done) Database and authentication: PostgreSQL, Prisma, User/Company/Membership models,
   register, log in, log out, protected routes, auth state
3. (done) Company dashboard: navigation, membership, project overview
4. Projects and tickets: models, list, details, assignment and status workflow
5. Code workspace: Monaco, file explorer, sample repository, editing, persistence
6. Testing and submission: controlled test engine, results, submission history
7. AI Tech Lead: provider abstraction, structured review, persistence, fallback
8. Skill Passport: evidence, competencies, submission-linked achievements
9. Integration and polish: full journey, responsive, errors, loading, security, accessibility
10. Deployment: production setup, migrations, docs, demo

Work one milestone at a time and do not start the next without being asked.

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

Before deploying: set `NODE_ENV=production` (Secure cookie) and configure Express
`trust proxy`, otherwise all users share one rate limit behind the hosting proxies.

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

- Premium, minimal, developer-focused; inspired by Linear, Vercel and GitHub without
  copying them. Strong typography and hierarchy.
- Indigo/violet accent, charcoal dark surfaces, off-white light surfaces, subtle borders,
  semantic color tokens.
- Themes: light, dark and system, with manual switching and a persisted preference.
- Moderate animation: page and modal transitions, hover, loading, notification, progress and
  AI typing states. No distracting backgrounds or bouncing. Respect `prefers-reduced-motion`.
- Responsive for desktop, tablet and mobile; the code workspace is desktop-first.
- Accessible: semantic HTML, keyboard support, visible focus, sufficient contrast.

## Working rules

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
