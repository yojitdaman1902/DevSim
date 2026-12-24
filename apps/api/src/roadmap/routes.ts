import { buildRoadmap, LESSONS, type Profile, profileSchema, type RoadmapResponse } from '@devsim/shared';
import { Router } from 'express';

import { requireUserId } from '../auth/session.js';
import { prisma } from '../db.js';
import { parseBody } from '../http/errors.js';

async function respond(userId: string, profile: Profile | null): Promise<RoadmapResponse> {
  if (!profile) return { profile: null, roadmap: null };
  const submissions = await prisma.submission.findMany({
    where: { userId, review: { verdict: 'APPROVED' } },
    orderBy: { createdAt: 'asc' },
    select: { failedRuns: true, ticket: { select: { key: true } } },
  });
  const completions = submissions.map((item) => ({ key: item.ticket.key, failedRuns: item.failedRuns }));
  const passed = await prisma.lessonProgress.count({ where: { userId, passed: true } });
  return { profile, roadmap: buildRoadmap(profile, completions, passed >= LESSONS.length) };
}

export const roadmapRouter = Router();

roadmapRouter.get('/', async (req, res) => {
  const userId = await requireUserId(req);
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { profile: true } });
  const saved = profileSchema.safeParse(user?.profile);
  res.json(await respond(userId, saved.success ? saved.data : null));
});

roadmapRouter.put('/', async (req, res) => {
  const userId = await requireUserId(req);
  const profile = parseBody(profileSchema, req.body);
  await prisma.user.update({ where: { id: userId }, data: { profile } });
  res.json(await respond(userId, profile));
});
