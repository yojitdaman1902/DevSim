// Runs against the database in DATABASE_URL and deletes only the account it creates.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readdirSync } from 'node:fs';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { after, before, test } from 'node:test';

import { HELPDESK_FILES, type ActivityResponse, type ReviewResponse, type TicketResponse, type TicketsResponse } from '@devsim/shared';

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

test('a new student sees twelve tickets, all to do', async () => {
  const response = await fetch(`${base}/tickets`, { headers: { Cookie: cookie } });
  const { tickets } = (await response.json()) as TicketsResponse;
  assert.equal(tickets.length, 12);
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

test('files are saved only while the ticket is in progress', async () => {
  const save = (key: string, path: string) =>
    fetch(`${base}/tickets/${key}/files`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: JSON.stringify({ path, content: 'changed' }),
    });

  assert.equal((await save('HD-3', 'src/dates.ts')).status, 409);
  assert.equal((await move('HD-3', 'IN_PROGRESS')).status, 200);
  assert.equal((await save('HD-3', '../../secrets')).status, 400);
  assert.equal((await save('HD-3', 'src/dates.ts')).status, 204);

  const response = await fetch(`${base}/tickets/HD-3/files`, { headers: { Cookie: cookie } });
  assert.deepEqual(await response.json(), { files: { 'src/dates.ts': 'changed' } });
});

test('the file list matches the sample project', () => {
  const root = new URL('../../../samples/helpdesk/', import.meta.url);
  const onDisk = readdirSync(new URL('src/', root)).map((name) => `src/${name}`);
  assert.deepEqual([...HELPDESK_FILES].sort(), ['README.md', ...onDisk].sort());
});

test('submitting needs passing tests and works only once', async () => {
  const submit = (passed: boolean) =>
    fetch(`${base}/tickets/HD-4/submissions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: JSON.stringify({ results: [{ name: 'a', passed }] }),
    });

  assert.equal((await move('HD-4', 'IN_PROGRESS')).status, 200);
  assert.equal((await move('HD-4', 'IN_REVIEW')).status, 409);
  assert.equal((await submit(false)).status, 409);
  assert.equal((await submit(true)).status, 201);
  assert.equal((await submit(true)).status, 409);

  const response = await fetch(`${base}/tickets/HD-4/review`, { method: 'POST', headers: { Cookie: cookie } });
  const { review } = (await response.json()) as ReviewResponse;
  assert.equal(review?.source, 'RULES');
  const ticket = await fetch(`${base}/tickets/HD-4`, { headers: { Cookie: cookie } });
  assert.equal(((await ticket.json()) as TicketResponse).ticket.status, 'DONE');
});

test('activity lists the latest submissions with their verdict', async () => {
  const response = await fetch(`${base}/tickets/activity`, { headers: { Cookie: cookie } });
  const { activity } = (await response.json()) as ActivityResponse;
  assert.deepEqual([activity[0]?.key, activity[0]?.verdict], ['HD-4', 'APPROVED']);
});

test('a student cannot mark a ticket done', async () => {
  assert.equal((await move('HD-1', 'DONE')).status, 409);
});
