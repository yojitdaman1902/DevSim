import {
  canMoveTicket,
  type ReviewResponse,
  type SubmissionsResponse,
  TICKET_STATUSES,
  type TicketResponse,
  type TicketStatus,
} from '@devsim/shared';
import { useState } from 'react';
import { Link, useParams } from 'react-router';

import { ReviewCard } from '../components/ReviewCard';
import { Loading, statusLabels, typeLabels } from '../components/tickets';
import { Card, PageHeader } from '../components/ui';
import { api } from '../lib/api';
import { useApi } from '../lib/useApi';

export function TicketPage() {
  const { key = '' } = useParams();
  const { data, error, setData } = useApi<TicketResponse>(`/tickets/${encodeURIComponent(key)}`);
  const history = useApi<SubmissionsResponse>(`/tickets/${encodeURIComponent(key)}/submissions`);
  const review = useApi<ReviewResponse>(`/tickets/${encodeURIComponent(key)}/review`);
  const [moveError, setMoveError] = useState('');
  const [pending, setPending] = useState(false);

  if (!data) {
    return <Loading error={error} />;
  }
  const { ticket } = data;
  const moves = TICKET_STATUSES.filter((status) => canMoveTicket(ticket.status, status));

  async function move(status: TicketStatus) {
    setPending(true);
    setMoveError('');
    try {
      const options = { method: 'PATCH', body: { status } } as const;
      setData(await api<TicketResponse>(`/tickets/${ticket.key}/status`, options));
    } catch (reason) {
      setMoveError(reason instanceof Error ? reason.message : 'Could not move the ticket');
    }
    setPending(false);
  }

  async function requestReview() {
    setPending(true);
    setMoveError('');
    try {
      const path = `/tickets/${ticket.key}`;
      review.setData(await api<ReviewResponse>(`${path}/review`, { method: 'POST' }));
      setData(await api<TicketResponse>(path));
    } catch (reason) {
      setMoveError(reason instanceof Error ? reason.message : 'Could not get a review');
    }
    setPending(false);
  }

  return (
    <>
      <Link to="/tickets" className="text-link text-sm hover:underline">
        Back to the board
      </Link>
      <div className="mt-3">
        <PageHeader title={ticket.title}>
          {ticket.key} · {typeLabels[ticket.type]} · {ticket.project.name}
        </PageHeader>
      </div>

      <div className="space-y-3">
        <Card title="Status">
          <p className="font-medium">{statusLabels[ticket.status]}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {moves.map((status) => (
              <button
                key={status}
                type="button"
                disabled={pending}
                onClick={() => void move(status)}
                className="border-line hover:border-link rounded-lg border px-3 py-1.5 text-sm font-medium disabled:opacity-60"
              >
                Move to {statusLabels[status]}
              </button>
            ))}
            {ticket.status === 'IN_REVIEW' && (
              <button
                type="button"
                disabled={pending}
                onClick={() => void requestReview()}
                className="bg-accent hover:bg-accent-hover rounded-lg px-3 py-1.5 text-sm font-medium text-white disabled:opacity-60"
              >
                {pending ? 'Reviewing…' : 'Get review'}
              </button>
            )}
          </div>
          {moveError && (
            <p role="alert" className="text-danger mt-2 text-sm">
              {moveError}
            </p>
          )}
        </Card>
        <Link
          to={`/tickets/${ticket.key}/code`}
          className="bg-accent hover:bg-accent-hover inline-block rounded-lg px-4 py-2 text-sm font-medium text-white"
        >
          Open the code
        </Link>
        {review.data?.review && <ReviewCard review={review.data.review} />}
        {history.data && history.data.submissions.length > 0 && (
          <Card title="Submissions">
            <ul className="space-y-1 text-sm">
              {history.data.submissions.map((item) => (
                <li key={item.id}>
                  {new Date(item.createdAt).toLocaleString()} · {item.tests} tests passed (run in your
                  browser, unverified)
                </li>
              ))}
            </ul>
          </Card>
        )}
        <Card title="Problem">
          <p className="text-sm">{ticket.description}</p>
        </Card>
        <Card title="Done when">
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {ticket.criteria.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}
