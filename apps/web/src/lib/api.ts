import type { ErrorResponse } from '@devsim/shared';

export class ApiError extends Error {
  readonly status: number;
  readonly fields: Record<string, string>;

  constructor(status: number, message: string, fields: Record<string, string> = {}) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

const UNREACHABLE = 'Cannot reach the server. Check your connection and try again.';

export async function api<T>(path: string, options: { method?: 'POST' | 'PATCH' | 'PUT' | 'DELETE'; body?: unknown } = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`/api${path}`, {
      method: options.method ?? 'GET',
      ...(options.body !== undefined && {
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(options.body),
      }),
    });
  } catch {
    throw new ApiError(0, UNREACHABLE);
  }

  if (response.status === 204) {
    return undefined as T;
  }
  // A proxy or sleeping host can answer with a page that is not JSON.
  const data: unknown = await response.json().catch(() => null);

  if (!response.ok || data === null) {
    const error = (data as ErrorResponse | null)?.error;
    throw new ApiError(response.status, error?.message ?? UNREACHABLE, error?.fields);
  }
  // The API and this app share these types, so the shape is trusted here.
  return data as T;
}
