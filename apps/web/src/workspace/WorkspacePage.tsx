import { HELPDESK_FILES, type TicketResponse, type WorkspaceResponse } from '@devsim/shared';
import { ArrowLeft } from 'lucide-react';
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';

import { Loading, statusLabels } from '../components/tickets';
import { api } from '../lib/api';
import { useApi } from '../lib/useApi';
import { TypingDots } from '../motion/Animated';
import { DesktopOnly } from './DesktopOnly';
import { originalFiles } from './files';
import { TestPanel } from './TestPanel';
import { useAutosave } from './useAutosave';
import { useTestRun } from './useTestRun';

// The editor is large, so it is only downloaded when someone opens it.
const CodeEditor = lazy(() => import('./CodeEditor'));

const saveLabels = { saved: 'Saved', saving: 'Saving…', failed: 'Not saved. Check your connection.' };

export function WorkspacePage() {
  const { key = '' } = useParams();

  return (
    <DesktopOnly back={`/tickets/${key}`}>
      {/* The key gives each ticket a fresh editor. */}
      <Workspace key={key} ticketKey={key} />
    </DesktopOnly>
  );
}

function Workspace({ ticketKey }: { ticketKey: string }) {
  const base = `/tickets/${encodeURIComponent(ticketKey)}`;
  const ticket = useApi<TicketResponse>(base);
  const workspace = useApi<WorkspaceResponse>(`${base}/files`);
  const persist = useCallback(
    (file: string, content: string) =>
      api<void>(`${base}/files`, { method: 'PUT', body: { path: file, content } }),
    [base],
  );
  const { state, save, flush } = useAutosave(persist);
  const tests = useTestRun();
  const navigate = useNavigate();
  // Failed runs help the roadmap choose what comes next.
  const failedKey = `devsim-failed-${ticketKey}`;
  useEffect(() => {
    if (tests.results && !tests.passed) {
      localStorage.setItem(failedKey, String(Number(localStorage.getItem(failedKey)) + 1));
    }
  }, [tests.results, tests.passed, failedKey]);
  const edits = useRef<Record<string, string>>({}); // what is in the editor right now
  const [submitting, setSubmitting] = useState(false);
  // Set by "Reset file": the editor is rebuilt from these contents.
  const [reset, setReset] = useState<{ version: number; files: Record<string, string> }>();
  const [path, setPath] = useState<string>('README.md');
  const [error, setError] = useState('');

  if (!ticket.data || !workspace.data) {
    return (
      <main className="p-6">
        <Loading error={ticket.error ?? workspace.error} />
      </main>
    );
  }
  const { status, title, criteria } = ticket.data.ticket;
  const files = { ...originalFiles, ...workspace.data.files };

  const change = (file: string, content: string) => {
    edits.current[file] = content;
    tests.clear(); // old results no longer describe the code
    save(file, content);
  };

  function resetFile() {
    const original = originalFiles[path] ?? '';
    if (!window.confirm(`Undo all your changes to ${path}?`)) return;
    setReset({ version: (reset?.version ?? 0) + 1, files: { ...files, ...edits.current, [path]: original } });
    change(path, original);
  }

  async function submit() {
    if (!tests.results) return;
    setSubmitting(true);
    setError('');
    try {
      await flush();
      const failedRuns = Number(localStorage.getItem(failedKey));
      const options = { method: 'POST', body: { results: tests.results, failedRuns } } as const;
      ticket.setData(await api<TicketResponse>(`${base}/submissions`, options));
      localStorage.removeItem(failedKey);
      // If the review fails here, the ticket page offers it again.
      await api(`${base}/review`, { method: 'POST' }).catch(() => undefined);
      await navigate(base);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not submit');
    }
    setSubmitting(false);
  }

  async function start() {
    setError('');
    try {
      ticket.setData(await api<TicketResponse>(`${base}/status`, { method: 'PATCH', body: { status: 'IN_PROGRESS' } }));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not start the ticket');
    }
  }

  return (
    <div className="flex h-dvh flex-col">
      <header style={{ colorScheme: 'dark' }} className="text-ink flex items-center gap-4 bg-[#2a1130] px-4 py-2 text-sm">
        <Link to={base} aria-label="Back to ticket" title="Back to ticket" className="text-muted hover:text-ink">
          <ArrowLeft aria-hidden className="size-4" />
        </Link>
        <h1 className="truncate font-medium">
          {ticketKey} · {title}
        </h1>
        <p role="status" className={`ml-auto shrink-0 ${state === 'failed' ? 'text-danger' : 'text-muted'}`}>
          {status === 'IN_PROGRESS' ? saveLabels[state] : `Read only · ${statusLabels[status]}`}
        </p>
        <button
          type="button"
          disabled={tests.running}
          onClick={() => tests.run({ ticketKey, files: { ...files, ...edits.current } })}
          className="border-line hover:border-link shrink-0 rounded-lg border px-3 py-1.5 font-medium disabled:opacity-60"
        >
          {tests.running ? 'Running…' : 'Run tests'}
        </button>
        {status === 'IN_PROGRESS' && (
          <button
            type="button"
            disabled={submitting || !tests.passed}
            title={tests.passed ? undefined : 'Run the tests and pass all of them first'}
            onClick={() => void submit()}
            className="bg-accent hover:bg-accent-hover shrink-0 rounded-lg px-3 py-1.5 font-medium text-white disabled:opacity-50"
          >
            {submitting ? 'Reviewing…' : 'Submit'}
          </button>
        )}
        {status === 'TODO' && (
          <button
            type="button"
            onClick={() => void start()}
            className="bg-accent hover:bg-accent-hover shrink-0 rounded-lg px-3 py-1.5 font-medium text-white"
          >
            Start working
          </button>
        )}
      </header>
      {submitting && (
        <div className="border-line bg-surface border-b px-4 py-2">
          <TypingDots label="Your reviewer is reading the code" />
        </div>
      )}
      {error && (
        <p role="alert" className="text-danger px-4 py-2 text-sm">
          {error}
        </p>
      )}

      <div className="grid min-h-0 flex-1 grid-cols-[17rem_1fr]">
        <aside className="border-line bg-surface overflow-y-auto border-r p-3">
          <h2 className="text-muted mb-2 text-xs font-medium uppercase">Your task</h2>
          <ul className="list-disc space-y-1 pl-4 text-xs">
            {criteria.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          {status === 'IN_PROGRESS' && (
            <p className="text-muted mt-2 text-xs">
              {tests.passed ? 'All tests pass. You can submit.' : 'When every test passes, you can submit.'}
            </p>
          )}

          <div className="mt-5 mb-2 flex items-baseline justify-between">
            <h2 className="text-muted text-xs font-medium uppercase">Files</h2>
            {status === 'IN_PROGRESS' && (
              <button type="button" onClick={resetFile} className="text-muted hover:text-ink text-xs">
                Reset file
              </button>
            )}
          </div>
          <nav aria-label="Files">
            {HELPDESK_FILES.map((file) => (
              <button
                key={file}
                type="button"
                aria-current={file === path}
                onClick={() => setPath(file)}
                className="text-muted hover:text-ink aria-[current=true]:bg-line aria-[current=true]:text-ink block w-full rounded-md px-2 py-1 text-left font-mono text-xs motion-safe:transition-colors"
              >
                {file}
              </button>
            ))}
          </nav>
        </aside>
        <div className="flex min-h-0 min-w-0 flex-col">
          <div className="min-h-0 flex-1">
            <Suspense fallback={<p className="text-muted p-4 text-sm">Loading the editor…</p>}>
              <CodeEditor key={reset?.version ?? 0} files={reset?.files ?? files} path={path} readOnly={status !== 'IN_PROGRESS'} onChange={change} />
            </Suspense>
          </div>
          <TestPanel results={tests.results} error={tests.error} />
        </div>
      </div>
    </div>
  );
}
