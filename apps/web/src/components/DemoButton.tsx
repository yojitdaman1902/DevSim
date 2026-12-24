import { useState } from 'react';

import { useAuth } from '../auth/auth-context';

export function DemoButton() {
  const { tryDemo } = useAuth();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  async function start() {
    setPending(true);
    setError('');
    try {
      await tryDemo();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not start the demo');
      setPending(false);
    }
  }

  return (
    <div className="mt-4 text-center">
      <button
        type="button"
        disabled={pending}
        onClick={() => void start()}
        className="border-link text-link hover:bg-surface rounded-lg border px-4 py-2 text-sm font-medium disabled:opacity-60"
      >
        {pending ? 'Preparing the demo…' : 'Try the demo, no sign-up'}
      </button>
      {error && (
        <p role="alert" className="text-danger mt-2 text-sm">
          {error}
        </p>
      )}
    </div>
  );
}
