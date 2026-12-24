import { useEffect, useState } from 'react';

export function LoadingScreen() {
  const [slow, setSlow] = useState(false);

  // Free hosting sleeps when idle, so the first request can take about a minute.
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), 3000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <main role="status" className="text-muted grid min-h-dvh place-content-center px-6 text-center text-sm">
      <p>{slow ? 'Waking up the server. This can take a minute…' : 'Loading…'}</p>
    </main>
  );
}

export function ErrorScreen({ message }: { message: string }) {
  return (
    <main role="alert" className="grid min-h-dvh place-content-center justify-items-center gap-4 px-6 text-center">
      <p className="text-muted text-sm">{message}</p>
      <button
        type="button"
        onClick={() => location.reload()}
        className="border-line bg-surface rounded-lg border px-4 py-2 text-sm font-medium"
      >
        Try again
      </button>
    </main>
  );
}
