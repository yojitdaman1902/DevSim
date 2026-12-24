import {
  canMoveTicket,
  moveTicketSchema,
  saveFileSchema,
  type Ticket,
  type TicketResponse,
  type TicketsResponse,
  type WorkspaceResponse,
} from '@devsim/shared';
import { Router } from 'express';

import { requireUserId } from '../auth/session.js';
import { prisma } from '../db.js';
import { HttpError, parseBody } from '../http/errors.js';

/** Tickets of the companies the user belongs to, with that user's own progress. */
async function findTickets(userId: string, key?: string) {
  const rows = await prisma.ticket.findMany({
    where: {
      ...(key !== undefined && { key }),
      project: { company: { memberships: { some: { userId } } } },
    },
    orderBy: { position: 'asc' },
    include: {
      project: { select: { slug: true, name: true } },
      progress: { where: { userId }, select: { status: true } },
    },
  });

  return rows.map((row) => ({
    id: row.id,
    ticket: {
      key: row.key,
      type: row.type,
      title: row.title,
      description: row.description,
      criteria: row.criteria,
      project: row.project,
      status: row.progress[0]?.status ?? 'TODO',
    } satisfies Ticket,
  }));
}

async function findTicket(userId: string, key: string) {
  const [found] = await findTickets(userId, key);
  if (!found) {
    throw new HttpError(404, 'Ticket not found');
  }
  return found;
}

export const ticketsRouter = Router();

ticketsRouter.get('/', async (req, res) => {
  const found = await findTickets(await requireUserId(req));
  res.json({ tickets: found.map((item) => item.ticket) } satisfies TicketsResponse);
});

ticketsRouter.get('/:key', async (req, res) => {
  const { ticket } = await findTicket(await requireUserId(req), req.params.key);
  res.json({ ticket } satisfies TicketResponse);
});

ticketsRouter.patch('/:key/status', async (req, res) => {
  const userId = await requireUserId(req);
  const { status } = parseBody(moveTicketSchema, req.body);
  const { id: ticketId, ticket } = await findTicket(userId, req.params.key);

  // The screen hides moves that are not allowed, but only this check enforces it.
  if (!canMoveTicket(ticket.status, status)) {
    throw new HttpError(409, 'That move is not allowed');
  }
  await prisma.ticketProgress.upsert({
    where: { userId_ticketId: { userId, ticketId } },
    create: { userId, ticketId, status },
    update: { status },
  });
  res.json({ ticket: { ...ticket, status } } satisfies TicketResponse);
});

ticketsRouter.get('/:key/files', async (req, res) => {
  const userId = await requireUserId(req);
  const { id: ticketId } = await findTicket(userId, req.params.key);
  const rows = await prisma.workspaceFile.findMany({ where: { userId, ticketId } });
  const files = Object.fromEntries(rows.map((row) => [row.path, row.content]));
  res.json({ files } satisfies WorkspaceResponse);
});

ticketsRouter.put('/:key/files', async (req, res) => {
  const userId = await requireUserId(req);
  const { path, content } = parseBody(saveFileSchema, req.body);
  const { id: ticketId, ticket } = await findTicket(userId, req.params.key);

  // Work that has been handed in must not change underneath the reviewer.
  if (ticket.status !== 'IN_PROGRESS') {
    throw new HttpError(409, 'Move the ticket to In progress to edit its files');
  }
  await prisma.workspaceFile.upsert({
    where: { userId_ticketId_path: { userId, ticketId, path } },
    create: { userId, ticketId, path, content },
    update: { content },
  });
  res.status(204).end();
});
