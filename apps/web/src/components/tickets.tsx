import type { Ticket, TicketStatus } from '@devsim/shared';
import { Link } from 'react-router';

export const statusLabels: Record<TicketStatus, string> = {
  TODO: 'To do',
  IN_PROGRESS: 'In progress',
  IN_REVIEW: 'In review',
  DONE: 'Done',
};

export const typeLabels: Record<Ticket['type'], string> = {
  BUG: 'Bug',
  FEATURE: 'Feature',
  REFACTOR: 'Refactor',
};

const typeColors: Record<Ticket['type'], string> = {
  BUG: 'text-danger',
  FEATURE: 'text-success',
  REFACTOR: 'text-warning',
};

/** The ticket number and kind, colored so bugs stand out from features. */
export function TicketLabel({ ticket }: { ticket: Pick<Ticket, 'key' | 'type'> }) {
  return (
    <span className="flex items-center gap-2 font-mono text-xs">
      <span className="text-muted">{ticket.key}</span>
      <span className={`rounded-full border border-current/30 bg-current/10 px-2 py-0.5 ${typeColors[ticket.type]}`}>
        {typeLabels[ticket.type]}
      </span>
    </span>
  );
}

export function TicketCard({ ticket }: { ticket: Ticket }) {
  return (
    <Link
      to={`/tickets/${ticket.key}`}
      className="border-line bg-surface hover:border-link block rounded-xl border p-4 motion-safe:transition motion-safe:hover:-translate-y-0.5 hover:shadow-md"
    >
      <TicketLabel ticket={ticket} />
      <p className="mt-2 text-sm font-medium">{ticket.title}</p>
    </Link>
  );
}

export function Loading({ error }: { error: string | undefined }) {
  return error ? (
    <p role="alert" className="text-danger text-sm">
      {error}
    </p>
  ) : (
    // Grey shapes where the content will appear.
    <div role="status" className="space-y-3 motion-safe:animate-pulse">
      <span className="sr-only">Loading…</span>
      <div className="bg-line h-7 w-48 rounded-lg" />
      <div className="bg-line h-28 rounded-xl" />
      <div className="bg-line h-20 rounded-xl" />
    </div>
  );
}
