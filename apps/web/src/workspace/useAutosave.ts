import { useCallback, useEffect, useRef, useState } from 'react';

import { api } from '../lib/api';

export type SaveState = 'saved' | 'saving' | 'failed';

/** Saves a file shortly after typing stops, and on leaving the page. */
export function useAutosave(ticketKey: string) {
  const [state, setState] = useState<SaveState>('saved');
  const waiting = useRef(new Map<string, { timer: number; content: string }>());
  const queue = useRef(Promise.resolve()); // one request at a time keeps saves in order

  const send = useCallback(
    (path: string) => {
      const entry = waiting.current.get(path);
      if (!entry) return;
      clearTimeout(entry.timer);
      waiting.current.delete(path);

      const options = { method: 'PUT', body: { path, content: entry.content } } as const;
      queue.current = queue.current
        .then(() => api<void>(`/tickets/${ticketKey}/files`, options))
        .then(
          () => {
            if (waiting.current.size === 0) setState('saved');
          },
          () => setState('failed'),
        );
    },
    [ticketKey],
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

  return { state, save };
}
