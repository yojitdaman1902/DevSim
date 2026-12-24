import type { TestResult } from '@devsim/shared';
import { useCallback, useEffect, useRef, useState } from 'react';

import TestWorker from './test.worker?worker';

const TIME_LIMIT_MS = 5000;

export function useTestRun(ticketKey: string) {
  const [results, setResults] = useState<TestResult[]>();
  const [error, setError] = useState('');
  const [running, setRunning] = useState(false);
  const current = useRef<{ worker: Worker; timer: number }>(null);

  const stop = useCallback(() => {
    current.current?.worker.terminate();
    clearTimeout(current.current?.timer);
    current.current = null;
    setRunning(false);
  }, []);

  useEffect(() => stop, [stop]);

  const clear = useCallback(() => {
    stop();
    setResults(undefined);
    setError('');
  }, [stop]);

  function run(files: Record<string, string>) {
    clear();
    setRunning(true);
    const worker = new TestWorker();
    const fail = (message: string) => {
      stop();
      setError(message);
    };
    // Ending the thread is the only way to stop an endless loop.
    const timer = window.setTimeout(() => fail('The tests took too long. Is there an endless loop?'), TIME_LIMIT_MS);
    current.current = { worker, timer };

    worker.onmessage = (event: MessageEvent<TestResult[]>) => {
      stop();
      setResults(event.data);
    };
    worker.onerror = () => fail('The tests could not run.');
    worker.postMessage({ ticketKey, files });
  }

  const passed = results !== undefined && results.length > 0 && results.every((result) => result.passed);
  return { results, error, running, passed, run, clear };
}
