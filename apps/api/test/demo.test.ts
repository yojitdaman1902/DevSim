// Runs against the database in DATABASE_URL and deletes only what it creates.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { after, before, test } from 'node:test';

import type { AuthResponse, OwnPassportResponse } from '@devsim/shared';

import { app } from '../src/app.js';
import { prisma } from '../src/db.js';

let server: Server;
let base: string;
let demoId: string | undefined;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://localhost:${(server.address() as AddressInfo).port}/api`;
});

after(async () => {
  if (demoId) await prisma.user.deleteMany({ where: { id: demoId } });
  await prisma.$disconnect();
  server.close();
});

test('the demo signs a visitor into a filled account that cannot be shared', async () => {
  const response = await fetch(`${base}/auth/demo`, { method: 'POST' });
  assert.equal(response.status, 201);
  demoId = ((await response.json()) as AuthResponse).user.id;
  const Cookie = response.headers.getSetCookie()[0]?.split(';')[0] ?? '';

  const passport = await fetch(`${base}/passport`, { headers: { Cookie } });
  assert.equal(((await passport.json()) as OwnPassportResponse).passport.tickets[0]?.key, 'HD-4');
  assert.equal((await fetch(`${base}/passport/share`, { method: 'POST', headers: { Cookie } })).status, 403);
});

test('repeated wrong passwords lock that account only', async () => {
  const login = (email: string) =>
    fetch(`${base}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: 'wrong-password' }),
    });
  const target = `test-${randomUUID()}@example.com`;
  for (let i = 0; i < 10; i++) assert.equal((await login(target)).status, 401);
  assert.equal((await login(target)).status, 429);
  assert.equal((await login(`other-${target}`)).status, 401);
});
