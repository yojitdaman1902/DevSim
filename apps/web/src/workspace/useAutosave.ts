import { useCallback, useEffect, useRef, useState } from 'react';

export type SaveState = 'saved' | 'saving' | 'failed';

/** Saves a file shortly after typing stops, and on leaving the page. */
/** `persist` must keep the same identity between renders. */
export function useAutosave(persist: (path: string, content: string) => Promise<unknown>) {
  const [state, setState] = useState<SaveState>('saved');
  const waiting = useRef(new Map<string, { timer: number; content: string }>());
  const queue = useRef(Promise.resolve()); // one request at a time keeps saves in order
  const failed = useRef(new Set<string>()); // paths whose last save did not arrive

  const send = useCallback(
    (path: string) => {
      const entry = waiting.current.get(path);
      if (!entry) return;
      clearTimeout(entry.timer);
      waiting.current.delete(path);

      queue.current = queue.current
        .then(() => persist(path, entry.content))
        .then(
          () => {
            failed.current.delete(path);
            if (failed.current.size > 0) setState('failed');
            else if (waiting.current.size === 0) setState('saved');
          },
          () => {
            failed.current.add(path);
            setState('failed');
          },
        );
    },
    [persist],
  );

  const save = useCallback(
    (path: string, content: string) => {
      clearTimeout(waiting.current.get(path)?.timer);
      waiting.current.set(path, { content, timer: window.setTimeout(() => send(path), 800) });
      setState('saving');
    },
    [send],
  );

  useEffect(() => {
    const pending = waiting.current;
    const flush = () => [...pending.keys()].forEach(send);
    const warn = (event: BeforeUnloadEvent) => {
      if (pending.size > 0) event.preventDefault(); // asks before closing the tab
    };
    addEventListener('beforeunload', warn);
    return () => {
      removeEventListener('beforeunload', warn);
      flush();
    };
  }, [send]);

  /** Sends anything still waiting. Fails if a save did not reach the server. */
  const flush = useCallback(async () => {
    [...waiting.current.keys()].forEach(send);
    if (!(await queue.current.then(() => failed.current.size === 0))) {
      throw new Error('Your latest changes are not saved. Edit a file to try again.');
    }
  }, [send]);

  return { state, save, flush };
}
