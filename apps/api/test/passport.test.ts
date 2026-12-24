// Runs against the database in DATABASE_URL and deletes only the account it creates.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { after, before, test } from 'node:test';

import type { OwnPassportResponse } from '@devsim/shared';

import { app } from '../src/app.js';
import { prisma } from '../src/db.js';

const email = `test-${randomUUID()}@example.com`;
let server: Server;
let base: string;
let cookie: string;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://localhost:${(server.address() as AddressInfo).port}/api`;

  const response = await fetch(`${base}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Test', email, password: 'correct-horse-battery' }),
  });
  cookie = response.headers.getSetCookie()[0]?.split(';')[0] ?? '';
});

after(async () => {
  await prisma.user.deleteMany({ where: { email } });
  await prisma.$disconnect();
  server.close();
});

const call = async (path: string, method = 'GET') => {
  const response = await fetch(`${base}/passport${path}`, { method, headers: { Cookie: cookie } });
  return (await response.json()) as OwnPassportResponse;
};
const visit = (slug: string | null) => fetch(`${base}/passport/public/${slug}`);

test('a passport is private until shared, hides the email, and can be revoked', async () => {
  assert.equal((await fetch(`${base}/passport`)).status, 401);
  assert.equal((await call('')).slug, null);

  const { slug } = await call('/share', 'POST');
  assert.ok(slug && slug.length >= 16);
  assert.equal((await call('/share', 'POST')).slug, slug);

  const shared = await visit(slug);
  assert.equal(shared.status, 200);
  const text = await shared.text();
  assert.ok(!text.includes(email));
  assert.ok(text.includes('"tickets":[]'));

  await call('/share', 'DELETE');
  assert.equal((await visit(slug)).status, 404);
});
