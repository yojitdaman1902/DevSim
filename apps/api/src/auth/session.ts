import type { CookieOptions, Request, Response } from 'express';
import { jwtVerify, SignJWT } from 'jose';

import { env } from '../env.js';
import { HttpError } from '../http/errors.js';

const COOKIE_NAME = 'devsim_session';
const LIFETIME_SECONDS = 7 * 24 * 60 * 60;
const secret = new TextEncoder().encode(env.JWT_SECRET);

const cookieOptions: CookieOptions = {
  httpOnly: true, // page scripts cannot read it
  sameSite: 'lax', // other sites cannot send it with their POST requests
  secure: env.NODE_ENV === 'production', // HTTPS only
  path: '/',
};

export async function startSession(res: Response, userId: string): Promise<void> {
  const token = await new SignJWT()
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime(`${LIFETIME_SECONDS}s`)
    .sign(secret);

  res.cookie(COOKIE_NAME, token, { ...cookieOptions, maxAge: LIFETIME_SECONDS * 1000 });
}

export function endSession(res: Response): void {
  res.clearCookie(COOKIE_NAME, cookieOptions);
}

/** Returns the logged-in user's id, or throws 401. */
export async function requireUserId(req: Request): Promise<string> {
  const cookies: Record<string, unknown> = req.cookies;
  const token = cookies[COOKIE_NAME];

  if (typeof token === 'string') {
    try {
      const { payload } = await jwtVerify(token, secret, { algorithms: ['HS256'] });
      if (payload.sub) {
        return payload.sub;
      }
    } catch {
      // Expired or tampered with: treated the same as no cookie.
    }
  }
  throw new HttpError(401, 'You are not logged in');
}
