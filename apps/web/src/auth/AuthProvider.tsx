import type { AuthResponse } from '@devsim/shared';
import { type ReactNode, useCallback, useEffect, useState } from 'react';

import { api, ApiError } from '../lib/api';
import { type Auth, AuthContext, type AuthState } from './auth-context';
import { rememberLogin } from './session-hint';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ status: 'loading' });

  // The cookie is invisible to scripts, so ask the server who is logged in.
  useEffect(() => {
    // React runs effects twice in development. Without this flag, the discarded
    // request could answer late and undo a logout.
    let ignore = false;

    api<AuthResponse>('/auth/me').then(
      ({ user }) => {
        if (!ignore) setState({ status: 'authenticated', user });
      },
      (error: unknown) => {
        if (ignore) return;
        if (error instanceof ApiError && error.status === 401) {
          setState({ status: 'anonymous' });
        } else {
          setState({ status: 'error', message: error instanceof Error ? error.message : 'Unknown error' });
        }
      },
    );

    return () => {
      ignore = true;
    };
  }, []);

  async function authenticate(path: string, body: unknown) {
    const { user } = await api<AuthResponse>(path, { method: 'POST', body });
    setState({ status: 'authenticated', user });
  }

  useEffect(() => {
    if (state.status === 'authenticated') rememberLogin(true);
    if (state.status === 'anonymous') rememberLogin(false);
  }, [state.status]);

  const expire = useCallback(() => setState({ status: 'anonymous' }), []);

  const auth: Auth = {
    state,
    expire,
    login: (input) => authenticate('/auth/login', input),
    register: (input) => authenticate('/auth/register', input),
    tryDemo: () => authenticate('/auth/demo', {}),
    logout: async () => {
      await api('/auth/logout', { method: 'POST' });
      setState({ status: 'anonymous' });
    },
  };

  return <AuthContext value={auth}>{children}</AuthContext>;
}
