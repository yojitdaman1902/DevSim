// Runs against the database in DATABASE_URL and deletes only the account it creates.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { after, before, test } from 'node:test';

import { app } from '../src/app.js';
import { prisma } from '../src/db.js';

const email = `test-${randomUUID()}@example.com`;
const password = 'correct-horse-battery';
let server: Server;
let base: string;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://localhost:${(server.address() as AddressInfo).port}/api/auth`;
});

after(async () => {
  await prisma.user.deleteMany({ where: { email } });
  await prisma.$disconnect();
  server.close();
});

function post(path: string, body: unknown, cookie = '') {
  return fetch(base + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: cookie },
    body: JSON.stringify(body),
  });
}

const me = (cookie: string) => fetch(`${base}/me`, { headers: { Cookie: cookie } });
const cookieOf = (response: Response) => response.headers.getSetCookie()[0]?.split(';')[0] ?? '';

test('rejects invalid input with field messages', async () => {
  const response = await post('/register', { name: '', email: 'nope', password: 'short' });
  assert.equal(response.status, 400);
  const { error } = (await response.json()) as { error: { fields: object } };
  assert.deepEqual(Object.keys(error.fields).sort(), ['email', 'name', 'password']);
});

test('registers, joins the starter company and sets a protected cookie', async () => {
  const response = await post('/register', { name: 'Test', email: email.toUpperCase(), password });
  assert.equal(response.status, 201);
  assert.match(response.headers.getSetCookie()[0] ?? '', /HttpOnly; SameSite=Lax/);

  const text = await response.text();
  assert.ok(!text.includes('passwordHash'));
  assert.ok(text.includes(email));
  assert.ok(text.includes('northwind-labs'));
  assert.equal((await me(cookieOf(response))).status, 200);
});

test('refuses a duplicate email', async () => {
  const response = await post('/register', { name: 'Again', email, password });
  assert.equal(response.status, 409);
});

test('logs in with the right password only', async () => {
  assert.equal((await post('/login', { email, password: 'wrong-password' })).status, 401);
  assert.equal((await post('/login', { email: `no-${email}`, password })).status, 401);

  const response = await post('/login', { email, password });
  assert.equal(response.status, 200);
  assert.equal((await me(cookieOf(response))).status, 200);
});

test('refuses a missing or tampered cookie', async () => {
  assert.equal((await me('')).status, 401);
  const cookie = cookieOf(await post('/login', { email, password }));
  assert.equal((await me(`${cookie}x`)).status, 401);
});

test('logout clears the cookie', async () => {
  const response = await post('/logout', {});
  assert.equal(response.status, 204);
  assert.match(response.headers.getSetCookie()[0] ?? '', /devsim_session=;/);
});
