# DevSim

A full-stack TypeScript project. It is at the foundation stage: no product features yet.

## Stack

| Part     | Technology                        |
| -------- | --------------------------------- |
| Frontend | React, TypeScript, Vite           |
| Backend  | Node.js, Express, TypeScript      |
| Database | PostgreSQL, Prisma (not set up yet) |
| Tooling  | pnpm workspaces                   |

## Requirements

- Node.js 24 or newer
- pnpm 12

## Getting started

Run all commands from the repository root.

```bash
pnpm install
pnpm dev
```

- Web app: http://localhost:5173
- API health check: http://localhost:3000/health

## Commands

| Command          | What it does                                 |
| ---------------- | -------------------------------------------- |
| `pnpm dev`       | Run the web app and API with live reload     |
| `pnpm dev:web`   | Run only the web app                         |
| `pnpm dev:api`   | Run only the API                             |
| `pnpm build`     | Build every package                          |
| `pnpm typecheck` | Check types in every package                 |

To run the built API, use `pnpm build` and then `pnpm --filter @devsim/api start`.
To preview the built web app, use `pnpm --filter @devsim/web preview`.

The API uses port 3000. Set the `PORT` environment variable to change it.

## Layout

```
apps/web          React frontend
apps/api          Express backend
packages/shared   Types and constants used by both
```
