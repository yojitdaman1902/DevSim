import { randomBytes } from 'node:crypto';

import {
  LESSONS,
  type OwnPassportResponse,
  type Passport,
  type PublicPassportResponse,
  TICKET_GUIDE,
} from '@devsim/shared';
import { Router } from 'express';
import { z } from 'zod';

import { requireUserId } from '../auth/session.js';
import { prisma } from '../db.js';
import { HttpError } from '../http/errors.js';
import { originalFiles } from '../review/sample.js';

const files = z.record(z.string(), z.string());
const results = z.array(z.object({ name: z.string(), passed: z.boolean() }));

async function buildPassport(userId: string): Promise<Passport> {
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    select: {
      name: true, // never the email: this can be public
      lessons: { where: { passed: true }, select: { lessonId: true } },
      submissions: {
        where: { review: { verdict: 'APPROVED' } },
        orderBy: { createdAt: 'desc' },
        include: { review: true, ticket: { select: { key: true, title: true, position: true } } },
      },
    },
  });

  // Newest first, so the first one seen for a ticket is its latest approval.
  const latest = new Map<string, (typeof user.submissions)[number]>();
  for (const item of user.submissions) {
    if (!latest.has(item.ticket.key)) latest.set(item.ticket.key, item);
  }

  const tickets = [...latest.values()]
    .sort((a, b) => a.ticket.position - b.ticket.position)
    .flatMap(({ ticket, review, createdAt, files: saved, results: reported }) => {
      if (!review) return [];
      return [
        {
          key: ticket.key,
          title: ticket.title,
          skill: TICKET_GUIDE[ticket.key]?.skill ?? 'Engineering',
          completedAt: createdAt.toISOString(),
          reviewSource: review.source,
          reviewSummary: review.summary,
          tests: results.parse(reported).filter((r) => r.passed).map((r) => r.name),
          changes: Object.entries(files.parse(saved))
            .map(([path, after]) => ({ path, after, before: originalFiles.get(path) ?? '' }))
            .filter((change) => change.before !== change.after),
        },
      ];
    });

  const skills = new Map<string, string[]>();
  for (const ticket of tickets) {
    // Rule checks cannot judge competence, so they prove no skill.
    if (ticket.reviewSource === 'AI') {
      skills.set(ticket.skill, [...(skills.get(ticket.skill) ?? []), ticket.key]);
    }
  }

  const passed = new Set(user.lessons.map((lesson) => lesson.lessonId));
  return {
    name: user.name,
    skills: [...skills].map(([skill, keys]) => ({ skill, tickets: keys })),
    tickets,
    lessons: LESSONS.filter((lesson) => passed.has(lesson.id)).map((lesson) => lesson.title),
  };
}

async function own(userId: string): Promise<OwnPassportResponse> {
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId }, select: { passportSlug: true } });
  return { slug: user.passportSlug, passport: await buildPassport(userId) };
}

export const passportRouter = Router();

passportRouter.get('/', async (req, res) => {
  res.json(await own(await requireUserId(req)));
});

passportRouter.post('/share', async (req, res) => {
  const userId = await requireUserId(req);
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId }, select: { isDemo: true } });
  if (user.isDemo) {
    throw new HttpError(403, 'Create a free account to share your own passport');
  }
  // Only if not already shared, so a double click keeps the same link.
  await prisma.user.updateMany({
    where: { id: userId, passportSlug: null },
    data: { passportSlug: randomBytes(12).toString('base64url') },
  });
  res.json(await own(userId));
});

passportRouter.delete('/share', async (req, res) => {
  const userId = await requireUserId(req);
  await prisma.user.update({ where: { id: userId }, data: { passportSlug: null } });
  res.json(await own(userId));
});

/** No login: the unguessable address is what grants access. */
passportRouter.get('/public/:slug', async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { passportSlug: req.params.slug },
    select: { id: true },
  });
  if (!user) {
    throw new HttpError(404, 'This passport does not exist or is no longer shared');
  }
  res.json({ passport: await buildPassport(user.id) } satisfies PublicPassportResponse);
});
