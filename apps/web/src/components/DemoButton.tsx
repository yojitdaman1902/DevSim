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
        className="bg-accent hover:bg-accent-hover rounded-lg px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 motion-safe:transition motion-safe:hover:-translate-y-0.5 disabled:opacity-60"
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
