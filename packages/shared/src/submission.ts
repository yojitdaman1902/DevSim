import { z } from 'zod';

const testResult = z.object({
  name: z.string().max(200),
  passed: z.boolean(),
  message: z.string().max(300).optional(),
});

/** Results are reported by the browser, so the server cannot verify them. */
export const submitSchema = z.object({
  results: z.array(testResult).min(1).max(30),
  failedRuns: z.number().int().min(0).max(1000).default(0),
});

export type TestResult = z.infer<typeof testResult>;

export interface SubmissionsResponse {
  submissions: { id: string; createdAt: string; tests: number }[];
}
