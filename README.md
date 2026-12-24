# DevSim

**Live:** https://devsim-navy.vercel.app (the first visit after a quiet spell takes about a minute)

A full-stack TypeScript project. So far you can create an account, log in, explore your virtual company and its project, and switch between light and dark themes.

## Stack

| Part     | Technology                        |
| -------- | --------------------------------- |
| Frontend | React, TypeScript, Vite           |
| Backend  | Node.js, Express, TypeScript      |
| Database | PostgreSQL (Neon), Prisma 7 |
| Tooling  | pnpm workspaces                   |

## Requirements

- Node.js 24 or newer
- pnpm 12
- A PostgreSQL database (a free Neon project works)

## Getting started

Run all commands from the repository root.

```bash
pnpm install
cp apps/api/.env.example apps/api/.env   # then fill it in
pnpm --filter @devsim/api db:deploy       # create the tables
pnpm dev
```

- Web app: http://localhost:5173
- API health check: http://localhost:3000/api/health

## Commands

| Command          | What it does                                 |
| ---------------- | -------------------------------------------- |
| `pnpm dev`       | Run the web app and API with live reload     |
| `pnpm dev:web`   | Run only the web app                         |
| `pnpm dev:api`   | Run only the API                             |
| `pnpm build`     | Build every package                          |
| `pnpm typecheck` | Check types in every package                 |
| `pnpm test`      | Run API tests (uses your database)           |

To run the built API, use `pnpm build` and then `pnpm --filter @devsim/api start`.
To preview the built web app, use `pnpm --filter @devsim/web preview`.

The API uses port 3000. Set the `PORT` environment variable to change it.

## Layout

```
apps/web          React frontend
apps/api          Express backend
packages/shared   Types and constants used by both
```
