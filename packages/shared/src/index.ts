/** Product name, shown by the web app and reported by the API. */
export const APP_NAME = 'DevSim';

/** Response body of `GET /health`. */
export interface HealthResponse {
  status: 'ok';
  app: typeof APP_NAME;
}
