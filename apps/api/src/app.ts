import { APP_NAME, type HealthResponse } from '@devsim/shared';
import cookieParser from 'cookie-parser';
import express from 'express';

import { authRouter } from './auth/routes.js';
import { companiesRouter } from './companies/routes.js';
import { env } from './env.js';
import { errorHandler, notFound } from './http/errors.js';
import { passportRouter } from './passport/routes.js';
import { reviewRouter } from './review/routes.js';
import { roadmapRouter } from './roadmap/routes.js';
import { ticketsRouter } from './tickets/routes.js';
import { trainingRouter } from './training/routes.js';

export const app = express();

app.disable('x-powered-by');
app.set('trust proxy', env.TRUST_PROXY_HOPS);
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());

app.get('/api/health', (_req, res) => {
  const body: HealthResponse = { status: 'ok', app: APP_NAME };
  res.json(body);
});

app.use('/api/auth', authRouter);
app.use('/api/companies', companiesRouter);
app.use('/api/passport', passportRouter);
app.use('/api/roadmap', roadmapRouter);
app.use('/api/tickets', ticketsRouter);
app.use('/api/tickets', reviewRouter);
app.use('/api/training', trainingRouter);

app.use(notFound);
app.use(errorHandler);
