import { APP_NAME } from '@devsim/shared';
import { useState } from 'react';

import { useAuth } from '../auth/auth-context';

export function HomePage() {
  const { state, logout } = useAuth();
  const [error, setError] = useState('');

  if (state.status !== 'authenticated') {
    return null;
  }
  const { user } = state;

  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <header className="border-line flex items-center justify-between border-b pb-4">
        <p className="font-semibold">{APP_NAME}</p>
        <button
          type="button"
          onClick={() => logout().catch(() => setError('Could not log out. Try again.'))}
          className="border-line bg-surface rounded-lg border px-3 py-1.5 text-sm font-medium"
        >
          Log out
        </button>
      </header>

      <main className="mt-8">
        {error && (
          <p role="alert" className="text-danger mb-4 text-sm">
            {error}
          </p>
        )}
        <h1 className="text-2xl font-semibold tracking-tight">Welcome, {user.name}</h1>
        <p className="text-muted mt-1 text-sm">{user.email}</p>

        <ul className="mt-6 space-y-3">
          {user.memberships.map(({ role, company }) => (
            <li key={company.slug} className="border-line bg-surface rounded-xl border p-5">
              <p className="font-medium">{company.name}</p>
              <p className="text-muted mt-1 text-sm">
                Your role: {role === 'ADMIN' ? 'Admin' : 'Member'}
              </p>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
