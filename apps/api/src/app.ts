import { APP_NAME, type HealthResponse } from '@devsim/shared';
import express from 'express';

export const app = express();

app.disable('x-powered-by');
app.use(express.json());

app.get('/health', (_req, res) => {
  const body: HealthResponse = { status: 'ok', app: APP_NAME };
  res.json(body);
});
