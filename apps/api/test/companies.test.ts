// Runs against the database in DATABASE_URL and deletes only what it creates.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { after, before, test } from 'node:test';

import type { CompanyResponse } from '@devsim/shared';

import { app } from '../src/app.js';
import { prisma } from '../src/db.js';

const id = randomUUID();
const email = `test-${id}@example.com`;
const otherSlug = `test-company-${id}`;
let server: Server;
let base: string;
let cookie: string;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://localhost:${(server.address() as AddressInfo).port}/api`;

  await prisma.company.create({ data: { slug: otherSlug, name: 'Other', description: 'Test' } });
  const response = await fetch(`${base}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Test', email, password: 'correct-horse-battery' }),
  });
  assert.equal(response.status, 201);
  cookie = response.headers.getSetCookie()[0]?.split(';')[0] ?? '';
});

after(async () => {
  await prisma.user.deleteMany({ where: { email } });
  await prisma.company.deleteMany({ where: { slug: otherSlug } });
  await prisma.$disconnect();
  server.close();
});

const get = (slug: string, sent = cookie) =>
  fetch(`${base}/companies/${slug}`, { headers: { Cookie: sent } });

test('a member sees their company and its projects', async () => {
  const response = await get('northwind-labs');
  assert.equal(response.status, 200);
  const { company } = (await response.json()) as CompanyResponse;
  assert.equal(company.membership.role, 'MEMBER');
  assert.ok(company.memberCount >= 1);
  assert.ok(company.projects.some((project) => project.slug === 'helpdesk'));
});

test('a non-member cannot tell the company exists', async () => {
  assert.equal((await get(otherSlug)).status, 404);
  assert.equal((await get('no-such-company')).status, 404);
});

test('a signed-out visitor is refused', async () => {
  assert.equal((await get('northwind-labs', '')).status, 401);
});
