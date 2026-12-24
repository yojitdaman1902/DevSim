import { existsSync } from 'node:fs';
import { defineConfig } from 'prisma/config';

if (existsSync('.env')) {
  process.loadEnvFile('.env');
}

// Migrations need a direct connection. Neon's direct host is the pooled host
// without "-pooler". `prisma generate` needs no database, so an empty URL is fine there.
const url = process.env.DIRECT_URL ?? process.env.DATABASE_URL?.replace('-pooler.', '.') ?? '';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  datasource: { url },
});
