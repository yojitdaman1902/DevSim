// Runs against the database in DATABASE_URL and deletes only the account it creates.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { after, before, test } from 'node:test';

import type { TrainingResponse } from '@devsim/shared';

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

const save = (id: string, body: object) =>
  fetch(`${base}/training/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Cookie: cookie },
    body: JSON.stringify(body),
  });

test('lessons unlock in order and stay passed', async () => {
  assert.equal((await save('functions', { code: 'x' })).status, 403);
  assert.equal((await save('values', { code: 'x' })).status, 204);
  assert.equal((await save('functions', { code: 'x' })).status, 403);
  assert.equal((await save('values', { code: 'y', passed: true })).status, 204);
  assert.equal((await save('values', { code: 'z', passed: false })).status, 204);
  assert.equal((await save('functions', { code: 'x' })).status, 204);
  assert.equal((await save('nope', { code: 'x' })).status, 404);

  const response = await fetch(`${base}/training`, { headers: { Cookie: cookie } });
  const { lessons } = (await response.json()) as TrainingResponse;
  assert.deepEqual(lessons[0], { id: 'values', code: 'z', passed: true });
});
