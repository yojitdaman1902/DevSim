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

export function TicketCard({ ticket }: { ticket: Ticket }) {
  return (
    <Link
      to={`/tickets/${ticket.key}`}
      className="border-line bg-surface hover:border-link block rounded-xl border p-4 motion-safe:transition-colors"
    >
      <p className="text-muted text-xs">
        {ticket.key} · {typeLabels[ticket.type]}
      </p>
      <p className="mt-1 text-sm font-medium">{ticket.title}</p>
    </Link>
  );
}

export function Loading({ error }: { error: string | undefined }) {
  return error ? (
    <p role="alert" className="text-danger text-sm">
      {error}
    </p>
  ) : (
    <p role="status" className="text-muted text-sm">
      Loading…
    </p>
  );
}
