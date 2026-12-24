import { HELPDESK_FILES, type TicketResponse, type WorkspaceResponse } from '@devsim/shared';
import { lazy, Suspense, useState } from 'react';
import { Link, useParams } from 'react-router';

import { Loading, statusLabels } from '../components/tickets';
import { api } from '../lib/api';
import { useApi } from '../lib/useApi';
import { originalFiles } from './files';
import { useAutosave } from './useAutosave';

// The editor is large, so it is only downloaded when someone opens it.
const CodeEditor = lazy(() => import('./CodeEditor'));

const saveLabels = { saved: 'Saved', saving: 'Saving…', failed: 'Not saved. Check your connection.' };

export function WorkspacePage() {
  const { key = '' } = useParams();
  const [wide] = useState(() => matchMedia('(min-width: 768px)').matches);

  if (!wide) {
    return (
      <main className="grid min-h-dvh place-content-center gap-3 px-6 text-center">
        <p className="text-sm">The code editor needs a computer screen.</p>
        <Link to={`/tickets/${key}`} className="text-link text-sm hover:underline">
          Back to the ticket
        </Link>
      </main>
    );
  }
  // The key gives each ticket a fresh editor.
  return <Workspace key={key} ticketKey={key} />;
}

function Workspace({ ticketKey }: { ticketKey: string }) {
  const base = `/tickets/${encodeURIComponent(ticketKey)}`;
  const ticket = useApi<TicketResponse>(base);
  const workspace = useApi<WorkspaceResponse>(`${base}/files`);
  const { state, save } = useAutosave(ticketKey);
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
      <header className="border-line bg-surface flex items-center gap-4 border-b px-4 py-2 text-sm">
        <Link to={base} className="text-link hover:underline">
          Back to ticket
        </Link>
        <h1 className="truncate font-medium">
          {ticketKey} · {title}
        </h1>
        <p role="status" className={`ml-auto shrink-0 ${state === 'failed' ? 'text-danger' : 'text-muted'}`}>
          {status === 'IN_PROGRESS' ? saveLabels[state] : `Read only · ${statusLabels[status]}`}
        </p>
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
      {error && (
        <p role="alert" className="text-danger px-4 py-2 text-sm">
          {error}
        </p>
      )}

      <div className="grid min-h-0 flex-1 grid-cols-[15rem_1fr]">
        <aside className="border-line bg-surface overflow-y-auto border-r p-3">
          <nav aria-label="Files">
            {HELPDESK_FILES.map((file) => (
              <button
                key={file}
                type="button"
                aria-current={file === path}
                onClick={() => setPath(file)}
                className="text-muted hover:text-ink aria-[current=true]:bg-line aria-[current=true]:text-ink block w-full rounded-md px-2 py-1 text-left font-mono text-xs"
              >
                {file}
              </button>
            ))}
          </nav>
          <h2 className="text-muted mt-5 mb-2 text-xs font-medium uppercase">Done when</h2>
          <ul className="list-disc space-y-1 pl-4 text-xs">
            {criteria.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </aside>
        <Suspense fallback={<p className="text-muted p-4 text-sm">Loading the editor…</p>}>
          <CodeEditor files={files} path={path} readOnly={status !== 'IN_PROGRESS'} onChange={save} />
        </Suspense>
      </div>
    </div>
  );
}
