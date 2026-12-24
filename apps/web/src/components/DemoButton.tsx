import { useState } from 'react';

import { useAuth } from '../auth/auth-context';

export function DemoButton({ inverted = false }: { inverted?: boolean }) {
  const colors = inverted
    ? 'bg-[#fffaf1] text-[#1b2140] hover:bg-white'
    : 'bg-accent hover:bg-accent-hover text-white';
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
        className={`rounded-full px-6 py-3 text-sm font-semibold shadow-lg shadow-black/10 motion-safe:transition motion-safe:hover:-translate-y-0.5 motion-safe:hover:rotate-[-1deg] disabled:opacity-60 ${colors}`}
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
