import { type AuthResponse, loginSchema, registerSchema } from '@devsim/shared';
import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';

import { prisma } from '../db.js';
import { Prisma } from '../generated/prisma/client.js';
import { HttpError, parseBody } from '../http/errors.js';
import { endSession, requireUserId, startSession } from './session.js';

const HASH_COST = 12;
const STARTER_COMPANY_SLUG = 'northwind-labs'; // created by the first migration

// Compared against when no account exists, so both failures take about as long.
const DUMMY_HASH = bcrypt.hashSync('no-such-account', HASH_COST);

// Selecting fields explicitly means passwordHash can never leak into a response.
const publicUser = {
  id: true,
  name: true,
  email: true,
  memberships: {
    select: { role: true, company: { select: { slug: true, name: true } } },
  },
} satisfies Prisma.UserSelect;

// Slows down password guessing.
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: () => {
    throw new HttpError(429, 'Too many attempts. Try again in a few minutes.');
  },
});

export const authRouter = Router();

authRouter.post('/register', limiter, async (req, res) => {
  const { name, email, password } = parseBody(registerSchema, req.body);
  if (bcrypt.truncates(password)) {
    throw new HttpError(400, 'Check the highlighted fields', { password: 'Use a shorter password' });
  }
  const passwordHash = await bcrypt.hash(password, HASH_COST);

  try {
    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        memberships: { create: { company: { connect: { slug: STARTER_COMPANY_SLUG } } } },
      },
      select: publicUser,
    });
    await startSession(res, user.id);
    res.status(201).json({ user } satisfies AuthResponse);
  } catch (error) {
    // P2002: a unique constraint failed, and email is the only one that can here.
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      throw new HttpError(409, 'Check the highlighted fields', {
        email: 'An account with this email already exists',
      });
    }
    throw error;
  }
});

authRouter.post('/login', limiter, async (req, res) => {
  const { email, password } = parseBody(loginSchema, req.body);
  const found = await prisma.user.findUnique({
    where: { email },
    select: { ...publicUser, passwordHash: true },
  });
  const matches = await bcrypt.compare(password, found?.passwordHash ?? DUMMY_HASH);

  if (!found || !matches) {
    // One message for both cases, so it does not reveal which emails are registered.
    throw new HttpError(401, 'Wrong email or password');
  }
  const { passwordHash: _, ...user } = found;
  await startSession(res, user.id);
  res.json({ user } satisfies AuthResponse);
});

authRouter.post('/logout', (_req, res) => {
  endSession(res);
  res.status(204).end();
});

authRouter.get('/me', async (req, res) => {
  const id = await requireUserId(req);
  const user = await prisma.user.findUnique({ where: { id }, select: publicUser });
  if (!user) {
    endSession(res);
    throw new HttpError(401, 'You are not logged in');
  }
  res.json({ user } satisfies AuthResponse);
});
