// Runs against the database in DATABASE_URL and deletes only the account it creates.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { after, before, test } from 'node:test';

import type { TicketResponse, TicketsResponse } from '@devsim/shared';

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
  assert.equal(response.status, 201);
  cookie = response.headers.getSetCookie()[0]?.split(';')[0] ?? '';
});

after(async () => {
  await prisma.user.deleteMany({ where: { email } });
  await prisma.$disconnect();
  server.close();
});

const move = (key: string, status: string) =>
  fetch(`${base}/tickets/${key}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Cookie: cookie },
    body: JSON.stringify({ status }),
  });

test('a new student sees six tickets, all to do', async () => {
  const response = await fetch(`${base}/tickets`, { headers: { Cookie: cookie } });
  const { tickets } = (await response.json()) as TicketsResponse;
  assert.equal(tickets.length, 6);
  assert.ok(tickets.every((ticket) => ticket.status === 'TODO'));
});

test('refuses signed-out visitors, unknown tickets and bad statuses', async () => {
  assert.equal((await fetch(`${base}/tickets`)).status, 401);
  assert.equal((await move('HD-99', 'IN_PROGRESS')).status, 404);
  assert.equal((await move('HD-1', 'FINISHED')).status, 400);
});

test('an allowed move is saved', async () => {
  assert.equal((await move('HD-2', 'IN_PROGRESS')).status, 200);
  const response = await fetch(`${base}/tickets/HD-2`, { headers: { Cookie: cookie } });
  const { ticket } = (await response.json()) as TicketResponse;
  assert.equal(ticket.status, 'IN_PROGRESS');
});

test('a student cannot mark a ticket done', async () => {
  assert.equal((await move('HD-1', 'DONE')).status, 409);
});
