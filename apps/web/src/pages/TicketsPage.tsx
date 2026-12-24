import { TICKET_STATUSES, type TicketsResponse } from '@devsim/shared';

import { Loading, statusLabels, TicketCard } from '../components/tickets';
import { PageHeader } from '../components/ui';
import { CountUp, Rise, Stagger } from '../motion/effects';
import { useApi } from '../lib/useApi';

export function TicketsPage() {
  const { data, error } = useApi<TicketsResponse>('/tickets');

  return (
    <>
      <PageHeader
        path="helpdesk / tickets"
        title="Tickets"
        stats={TICKET_STATUSES.map((status) => ({
          label: statusLabels[status],
          value: data?.tickets.filter((ticket) => ticket.status === status).length ?? 0,
        }))}
      >
        Your own copy of the backlog. Nobody else sees your progress.
      </PageHeader>
      {data ? (
        <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TICKET_STATUSES.map((status) => {
            const tickets = data.tickets.filter((ticket) => ticket.status === status);
            return (
              <section key={status} className="border-line bg-line/25 rounded-2xl border p-2">
                <h2 className="flex justify-between px-2 pt-1 pb-3 font-sans text-sm font-semibold">
                  {statusLabels[status]}
                  <span className="text-muted font-normal">
                    <CountUp value={tickets.length} />
                  </span>
                </h2>
                <ul className="space-y-2">
                  {tickets.map((ticket) => (
                    <li key={ticket.key}>
                      <Rise>
                        <TicketCard ticket={ticket} />
                      </Rise>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </Stagger>
      ) : (
        <Loading error={error} />
      )}
    </>
  );
}
