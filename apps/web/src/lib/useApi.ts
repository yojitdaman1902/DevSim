import { useEffect, useState } from 'react';

import { useAuth } from '../auth/auth-context';
import { api, ApiError } from './api';

/** Loads `path` from the API, and returns to the login page if the session ended. */
export function useApi<T>(path: string) {
  const { expire } = useAuth();
  const [result, setResult] = useState<{ path: string; data?: T; error?: string }>();

  useEffect(() => {
    let ignore = false; // a late answer must not overwrite a newer one

    api<T>(path).then(
      (data) => {
        if (!ignore) setResult({ path, data });
      },
      (reason: unknown) => {
        if (ignore) return;
        if (reason instanceof ApiError && reason.status === 401) {
          expire();
        } else {
          setResult({ path, error: reason instanceof Error ? reason.message : 'Could not load' });
        }
      },
    );

    return () => {
      ignore = true;
    };
  }, [path, expire]);

  // An answer for a previous path counts as still loading.
  const current = result?.path === path ? result : undefined;

  return {
    data: current?.data,
    error: current?.error,
    setData: (data: T) => setResult({ path, data }),
  };
}
