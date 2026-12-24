import { z } from 'zod';

/** What a reviewer (AI or rules) must produce. */
export const reviewContentSchema = z.object({
  verdict: z.enum(['APPROVED', 'CHANGES_REQUESTED']),
  summary: z.string(),
  comments: z.array(z.object({ path: z.string(), line: z.number().int(), comment: z.string() })),
  nextSteps: z.array(z.string()),
});

export type ReviewContent = z.infer<typeof reviewContentSchema>;

export interface Review extends Omit<ReviewContent, 'comments'> {
  /** RULES reviews are automatic checks and do not count as skill evidence. */
  source: 'AI' | 'RULES';
  createdAt: string;
  /** `code` is the line the comment is about, as it was submitted. */
  comments: (ReviewContent['comments'][number] & { code: string })[];
}

export interface ReviewResponse {
  review: Review | null;
}
