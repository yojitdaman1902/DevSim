import { z } from 'zod';

const email = z.string().trim().toLowerCase().pipe(z.email('Enter a valid email address'));

export const registerSchema = z.object({
  name: z.string().trim().min(1, 'Enter your name').max(80, 'Name is too long'),
  email,
  // bcrypt ignores everything after 72 bytes, so longer passwords are refused.
  password: z.string().min(8, 'Use at least 8 characters').max(72, 'Use at most 72 characters'),
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Enter your password').max(72, 'Use at most 72 characters'),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  /** A throwaway account from "Try the demo". */
  isDemo: boolean;
  memberships: {
    role: 'MEMBER' | 'ADMIN';
    company: { slug: string; name: string };
  }[];
}

/** Response body of register, log in and `GET /api/auth/me`. */
export interface AuthResponse {
  user: AuthUser;
}
