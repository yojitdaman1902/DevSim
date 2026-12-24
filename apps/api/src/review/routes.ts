import { type Review, reviewContentSchema, type ReviewResponse } from '@devsim/shared';
import { Router } from 'express';
import { z } from 'zod';

import { requireUserId } from '../auth/session.js';
import { prisma } from '../db.js';
import { env } from '../env.js';
import { HttpError } from '../http/errors.js';
import { findTicket } from '../tickets/routes.js';
import { type Reviewed, type ReviewRequest, reviewWithAI, reviewWithRules } from './reviewer.js';
import { importedBy, originalFiles } from './sample.js';

/** Keeps one person from using up the shared free quota. */
const AI_REVIEWS_PER_DAY = 10;

const submittedFiles = z.record(z.string(), z.string());

async function review(userId: string, request: ReviewRequest): Promise<Reviewed> {
  // Demo visitors must not use up the free quota that students rely on.
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { isDemo: true } });
  if (env.GROQ_API_KEY && !user?.isDemo) {
    const used = await prisma.review.count({
      where: { source: 'AI', createdAt: { gt: new Date(Date.now() - 86_400_000) }, submission: { userId } },
    });
    if (used < AI_REVIEWS_PER_DAY) {
      try {
        return await reviewWithAI(request, { apiKey: env.GROQ_API_KEY, model: env.GROQ_MODEL });
      } catch (error) {
        console.error('AI review failed, using rules instead:', error);
      }
    }
  }
  return reviewWithRules(request);
}

async function latestSubmission(userId: string, ticketId: string) {
  return prisma.submission.findFirst({
    where: { userId, ticketId },
    orderBy: { createdAt: 'desc' },
    include: { review: true },
  });
}

function present(submission: Awaited<ReturnType<typeof latestSubmission>>): ReviewResponse {
  const saved = submission?.review;
  if (!submission || !saved) return { review: null };

  const files = submittedFiles.parse(submission.files);
  const comments = reviewContentSchema.shape.comments.parse(saved.comments).map((item) => {
    const source = files[item.path] ?? originalFiles.get(item.path) ?? '';
    return { ...item, code: source.split('\n')[item.line - 1] ?? '' };
  });
  return {
    review: {
      source: saved.source,
      verdict: saved.verdict,
      summary: saved.summary,
      nextSteps: saved.nextSteps,
      createdAt: saved.createdAt.toISOString(),
      comments,
    } satisfies Review,
  };
}

export const reviewRouter = Router();

reviewRouter.get('/:key/review', async (req, res) => {
  const userId = await requireUserId(req);
  const { id } = await findTicket(userId, req.params.key);
  res.json(present(await latestSubmission(userId, id)));
});

reviewRouter.post('/:key/review', async (req, res) => {
  const userId = await requireUserId(req);
  const { id: ticketId, ticket } = await findTicket(userId, req.params.key);
  const submission = await latestSubmission(userId, ticketId);
  if (ticket.status !== 'IN_REVIEW' || !submission) {
    throw new HttpError(409, 'Submit your work first');
  }

  if (!submission.review) {
    const files = Object.entries(submittedFiles.parse(submission.files))
      .map(([path, submitted]) => ({ path, submitted, original: originalFiles.get(path) ?? '' }))
      .filter((file) => file.submitted !== file.original);
    const { comments, ...result } = await review(userId, { ticket, files, context: importedBy(files) });

    // Two requests at once: the unique submissionId lets only the first one save.
    await prisma.review.createMany({
      data: [{ submissionId: submission.id, ...result, comments }],
      skipDuplicates: true,
    });
  }

  const saved = await latestSubmission(userId, ticketId);
  await prisma.ticketProgress.updateMany({
    where: { userId, ticketId, status: 'IN_REVIEW' },
    data: { status: saved?.review?.verdict === 'APPROVED' ? 'DONE' : 'IN_PROGRESS' },
  });
  res.json(present(saved));
});
