import type { ErrorResponse } from '@devsim/shared';
import type { ErrorRequestHandler, RequestHandler } from 'express';
import { z } from 'zod';

/** An error whose message is safe to show to the user. */
export class HttpError extends Error {
  readonly status: number;
  readonly fields: Record<string, string> | undefined;

  constructor(status: number, message: string, fields?: Record<string, string>) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

export function parseBody<T extends z.ZodType>(schema: T, body: unknown): z.infer<T> {
  const result = schema.safeParse(body);
  if (result.success) {
    return result.data;
  }
  const fields: Record<string, string> = {};
  for (const issue of result.error.issues) {
    fields[String(issue.path[0] ?? 'form')] ??= issue.message;
  }
  throw new HttpError(400, 'Check the highlighted fields', fields);
}

export const notFound: RequestHandler = () => {
  throw new HttpError(404, 'Not found');
};

export const errorHandler: ErrorRequestHandler = (error: unknown, _req, res, _next) => {
  let body: ErrorResponse = { error: { message: 'Something went wrong' } };
  let status = 500;

  if (error instanceof HttpError) {
    status = error.status;
    body = { error: { message: error.message, ...(error.fields && { fields: error.fields }) } };
  } else if (error instanceof Error && 'status' in error && typeof error.status === 'number' && error.status < 500) {
    // Errors raised by Express itself, such as malformed JSON.
    status = error.status;
    body = { error: { message: 'Invalid request' } };
  } else {
    console.error(error);
  }

  res.status(status).json(body);
};
