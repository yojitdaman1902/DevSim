import { TICKET_STATUSES, type TicketsResponse } from '@devsim/shared';

import { Loading, statusLabels, TicketCard } from '../components/tickets';
import { PageHeader } from '../components/ui';
import { FadeIn } from '../motion/Animated';
import { useApi } from '../lib/useApi';

export function TicketsPage() {
  const { data, error } = useApi<TicketsResponse>('/tickets');

  return (
    <>
      <PageHeader title="Tickets">Your own copy of the backlog. Nobody else sees your progress.</PageHeader>
      {data ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {TICKET_STATUSES.map((status) => {
            const tickets = data.tickets.filter((ticket) => ticket.status === status);
            return (
              <section key={status}>
                <h2 className="mb-2 text-sm font-semibold">
                  {statusLabels[status]} <span className="text-muted font-normal">{tickets.length}</span>
                </h2>
                <ul className="space-y-2">
                  {tickets.map((ticket, index) => (
                    <li key={ticket.key}>
                      <FadeIn index={index}>
                        <TicketCard ticket={ticket} />
                      </FadeIn>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      ) : (
        <Loading error={error} />
      )}
    </>
  );
}
