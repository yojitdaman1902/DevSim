export * from './auth.js';
export * from './company.js';
export * from './passport.js';
export * from './review.js';
export * from './roadmap.js';
export * from './submission.js';
export * from './ticket.js';
export * from './ticket-status.js';
export * from './training.js';
export * from './workspace.js';

/** Product name, shown by the web app and reported by the API. */
export const APP_NAME = 'DevSim';

/** Response body of `GET /api/health`. */
export interface HealthResponse {
  status: 'ok';
  app: typeof APP_NAME;
}

/** Response body of every failed request. */
export interface ErrorResponse {
  error: {
    message: string;
    /** Messages for individual form fields, keyed by field name. */
    fields?: Record<string, string>;
  };
}
