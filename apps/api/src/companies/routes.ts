import type { CompanyResponse } from '@devsim/shared';
import { Router } from 'express';

import { requireUserId } from '../auth/session.js';
import { prisma } from '../db.js';
import { HttpError } from '../http/errors.js';

export const companiesRouter = Router();

companiesRouter.get('/:slug', async (req, res) => {
  const userId = await requireUserId(req);

  // Looking the company up through the membership means non-members find nothing.
  const membership = await prisma.membership.findFirst({
    where: { userId, company: { slug: req.params.slug } },
    select: {
      role: true,
      createdAt: true,
      company: {
        select: {
          slug: true,
          name: true,
          description: true,
          _count: { select: { memberships: true } },
          projects: {
            select: { slug: true, name: true, description: true },
            orderBy: { createdAt: 'asc' },
          },
        },
      },
    },
  });

  if (!membership) {
    throw new HttpError(404, 'Company not found');
  }
  const { _count, ...company } = membership.company;

  res.json({
    company: {
      ...company,
      memberCount: _count.memberships,
      membership: { role: membership.role, joinedAt: membership.createdAt.toISOString() },
    },
  } satisfies CompanyResponse);
});
