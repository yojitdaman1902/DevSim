import { LESSONS, saveLessonSchema, type TrainingResponse } from '@devsim/shared';
import { Router } from 'express';

import { requireUserId } from '../auth/session.js';
import { prisma } from '../db.js';
import { HttpError, parseBody } from '../http/errors.js';

export const trainingRouter = Router();

trainingRouter.get('/', async (req, res) => {
  const userId = await requireUserId(req);
  const rows = await prisma.lessonProgress.findMany({ where: { userId } });
  const saved = new Map(rows.map((row) => [row.lessonId, row]));

  res.json({
    lessons: LESSONS.map(({ id }) => ({
      id,
      code: saved.get(id)?.code ?? null,
      passed: saved.get(id)?.passed ?? false,
    })),
  } satisfies TrainingResponse);
});

trainingRouter.put('/:id', async (req, res) => {
  const userId = await requireUserId(req);
  const { code, passed } = parseBody(saveLessonSchema, req.body);
  const index = LESSONS.findIndex((lesson) => lesson.id === req.params.id);
  const lesson = LESSONS[index];
  if (!lesson) {
    throw new HttpError(404, 'Lesson not found');
  }

  const previous = LESSONS[index - 1];
  if (previous) {
    const done = await prisma.lessonProgress.findFirst({
      where: { userId, lessonId: previous.id, passed: true },
    });
    if (!done) {
      throw new HttpError(403, 'Pass the previous lesson first');
    }
  }

  // A passed lesson stays passed, even if the code is changed afterwards.
  await prisma.lessonProgress.upsert({
    where: { userId_lessonId: { userId, lessonId: lesson.id } },
    create: { userId, lessonId: lesson.id, code, passed: passed ?? false },
    update: { code, ...(passed && { passed }) },
  });
  res.status(204).end();
});
