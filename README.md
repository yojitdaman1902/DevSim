# DevSim

**A virtual software company where students learn by doing the job.**

Fix tickets in a real codebase, run tests, get your code reviewed, and share the evidence.

**Live:** https://devsim-navy.vercel.app — press **Try the demo**, no sign-up needed.
(The first visit after a quiet spell takes about a minute while the free server wakes.)

![Welcome screen](docs/screenshots/welcome.png)

## What you can do

- Answer three questions and get a **roadmap** that adjusts to how you do.
- Learn JavaScript in ten hands-on **Training** lessons.
- Take **tickets** (bugs, features, a refactor) and edit the code in the browser.
- Run the tests, submit, and get a **line-by-line AI review**.
- Share a **Skill Passport** showing your actual code changes.

![Code editor with test results](docs/screenshots/editor.png)

![Skill Passport](docs/screenshots/passport.png)

## Architecture

```mermaid
flowchart LR
  B[Browser: React app] -->|/api| V[Vercel]
  V -->|rewrite| A[Render: Express API]
  A --> D[(Neon PostgreSQL)]
  A -->|changed files only| G[Groq AI review]
  B --- W[Web Worker: runs the student's tests]
```

| Part | Technology |
| --- | --- |
| Web | React, TypeScript, Vite, Tailwind CSS, Monaco Editor |
| API | Node.js, Express, Zod, JWT in an HttpOnly cookie |
| Data | PostgreSQL, Prisma |
| Tooling | pnpm workspaces, ESLint, node:test, GitHub Actions |

## Decisions and trade-offs

- **Student code never runs on the server.** Tests run in a Web Worker in the browser, with a
  time limit. The cost: results can be faked, so they are labelled unverified.
- **One origin.** Vercel forwards `/api` to the API, so the login cookie needs no
  cross-site exceptions.
- **AI is optional.** Reviews sit behind one function with a rule-based fallback for when
  there is no key or the free quota runs out. Rule checks never count as a skill.
- **The roadmap is rules, not AI.** It is free, predictable and explainable.
- **Evidence, not scores.** The passport shows the diff so a reader can judge it.
- **Shared types and validation.** The browser and server use the same Zod schemas.

## Known limits

- Ticket tests are visible in this repository.
- Twelve tickets and one project so far.
- AI reviews can be wrong.
- Signing out does not invalidate a copied session token before it expires (7 days).
- No email verification or password reset.

## Run it locally

Needs Node.js 24+, pnpm 12 and a PostgreSQL database (a free Neon project works).

```bash
pnpm install
cp apps/api/.env.example apps/api/.env   # then fill it in
pnpm --filter @devsim/api db:deploy      # create the tables
pnpm dev                                 # http://localhost:5173
```

| Command | What it does |
| --- | --- |
| `pnpm typecheck` | Check types |
| `pnpm lint` | Lint |
| `pnpm test` | Run tests (uses your database) |
| `pnpm build` | Build everything |

```
apps/web          React frontend
apps/api          Express backend
packages/shared   Types, validation, lessons, roadmap rules, test runner
samples/helpdesk  The codebase students work on (its bugs are intentional)
```
