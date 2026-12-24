import { type AuthResponse, loginSchema, registerSchema } from '@devsim/shared';
import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { type Options, rateLimit } from 'express-rate-limit';

import { prisma } from '../db.js';
import { Prisma } from '../generated/prisma/client.js';
import { HttpError, parseBody } from '../http/errors.js';
import { createDemoUser } from './demo.js';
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
  isDemo: true,
  memberships: {
    select: { role: true, company: { select: { slug: true, name: true } } },
  },
} satisfies Prisma.UserSelect;

const WINDOW_MS = 15 * 60 * 1000;

function limiter(limit: number, options: Partial<Options> = {}) {
  return rateLimit({
    windowMs: WINDOW_MS,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    // Behind the hosting proxies many visitors share an address, and we do not trust the header.
    validate: { xForwardedForHeader: false },
    handler: () => {
      throw new HttpError(429, 'Too many attempts. Try again in a few minutes.');
    },
    ...options,
  });
}

// Password guessing: a few failures per account, so one visitor cannot block everyone.
const perAccount = limiter(10, {
  skipSuccessfulRequests: true,
  keyGenerator: (req) => String((req.body as { email?: unknown } | undefined)?.email ?? '').trim().toLowerCase(),
});
// A generous ceiling on everything else, since an address may be shared.
const perAddress = limiter(300);

export const authRouter = Router();

authRouter.post('/register', perAddress, async (req, res) => {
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

authRouter.post('/login', perAddress, perAccount, async (req, res) => {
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

authRouter.post('/demo', perAddress, async (_req, res) => {
  const userId = await createDemoUser();
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId }, select: publicUser });
  await startSession(res, userId);
  res.status(201).json({ user } satisfies AuthResponse);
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
