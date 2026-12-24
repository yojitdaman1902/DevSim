import { z } from 'zod';

const schema = z.object({
  DATABASE_URL: z.url(),
  JWT_SECRET: z.string().min(32, 'must be at least 32 characters'),
  // Optional: without it, reviews use the built-in rule checks.
  GROQ_API_KEY: z.string().optional().transform((value) => value || undefined),
  GROQ_MODEL: z.string().default('openai/gpt-oss-120b'),
  PORT: z.coerce.number().int().positive().default(3000),
  // How many proxies sit in front of the API, so rate limits see the visitor's address.
  TRUST_PROXY_HOPS: z.coerce.number().int().min(0).default(0),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
});

const result = schema.safeParse(process.env);

if (!result.success) {
  // prettifyError names the variables but never prints their values.
  throw new Error(`Invalid environment variables:\n${z.prettifyError(result.error)}`);
}

export const env = result.data;
