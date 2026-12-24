import {
  type ReviewResponse,
  type SubmissionsResponse,
  TICKET_STATUSES,
  type TicketResponse,
  type TicketStatus,
} from '@devsim/shared';
import * as m from 'motion/react-m';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';

import { ReviewCard } from '../components/ReviewCard';
import { Loading, statusLabels, TicketLabel } from '../components/tickets';
import { Card } from '../components/ui';
import { api } from '../lib/api';
import { useApi } from '../lib/useApi';
import { FadeIn, TypingDots, WordReveal } from '../motion/Animated';
import { CheckDraw } from '../motion/effects';

const primary = 'bg-accent hover:bg-accent-hover block w-full rounded-lg px-4 py-2 text-center text-sm font-medium text-white disabled:opacity-60';
const secondary = 'text-muted hover:text-ink block w-full text-center text-sm disabled:opacity-60';

function Steps({ status }: { status: TicketStatus }) {
  const current = TICKET_STATUSES.indexOf(status);

  return (
    <ol aria-label="Ticket progress" className="mt-5 flex gap-2">
      {TICKET_STATUSES.map((step, index) => {
        const reached = index < current || status === 'DONE';
        return (
          <li key={step} aria-current={index === current ? 'step' : undefined} className="flex-1">
            {/* The bars fill from left to right, one after another. */}
            <div className="bg-line h-1.5 overflow-hidden rounded-full">
              {(reached || index === current) && (
                <m.div
                  className={`h-full origin-left rounded-full ${status === 'DONE' ? 'bg-success' : 'bg-accent'}`}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.35, delay: 0.15 + index * 0.22 }}
                />
              )}
            </div>
            <p className={`mt-1.5 flex items-center gap-1 text-xs ${index === current ? 'font-semibold' : 'text-muted'}`}>
              {reached && <CheckDraw className="size-3" />}
              {statusLabels[step]}
            </p>
          </li>
        );
      })}
    </ol>
  );
}

export function TicketPage() {
  const { key = '' } = useParams();
  const path = `/tickets/${encodeURIComponent(key)}`;
  const { data, error, setData } = useApi<TicketResponse>(path);
  const history = useApi<SubmissionsResponse>(`${path}/submissions`);
  const review = useApi<ReviewResponse>(`${path}/review`);
  const navigate = useNavigate();
  const [problem, setProblem] = useState('');
  const [busy, setBusy] = useState<'moving' | 'reviewing'>();

  if (!data) return <Loading error={error} />;
  const { ticket } = data;
  const code = `/tickets/${ticket.key}/code`;

  async function run(kind: 'moving' | 'reviewing', work: () => Promise<void>) {
    setBusy(kind);
    setProblem('');
    try {
      await work();
    } catch (reason) {
      setProblem(reason instanceof Error ? reason.message : 'Something went wrong');
    }
    setBusy(undefined);
  }

  const move = async (status: TicketStatus) =>
    setData(await api<TicketResponse>(`${path}/status`, { method: 'PATCH', body: { status } }));

  const requestReview = async () => {
    review.setData(await api<ReviewResponse>(`${path}/review`, { method: 'POST' }));
    setData(await api<TicketResponse>(path));
  };

  return (
    <>
      <Link to="/tickets" className="text-link text-sm hover:underline">
        Back to the board
      </Link>
      <div className="text-muted mt-4 mb-1 flex items-center gap-2 text-sm">
        <TicketLabel ticket={ticket} />
        <span>{ticket.project.name}</span>
      </div>
      <h1 className="text-3xl font-semibold tracking-tight">
        <WordReveal key={ticket.key} text={ticket.title} />
      </h1>
      <Steps status={ticket.status} />

      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-[minmax(0,1fr)_16rem]">
        {/* The action comes first on small screens, and sits beside the text on large ones. */}
        <aside className="spot border-line bg-surface space-y-3 rounded-2xl border p-4 lg:sticky lg:top-6 lg:order-last">
          {busy === 'reviewing' && <TypingDots label="Your reviewer is reading the code" />}

          {ticket.status === 'TODO' && (
            <button
              type="button"
              disabled={Boolean(busy)}
              className={primary}
              onClick={() => void run('moving', async () => {
                await move('IN_PROGRESS');
                await navigate(code);
              })}
            >
              Start working
            </button>
          )}
          {ticket.status === 'IN_PROGRESS' && (
            <>
              <Link to={code} className={primary}>
                Open the code
              </Link>
              <button type="button" disabled={Boolean(busy)} className={secondary} onClick={() => void run('moving', () => move('TODO'))}>
                Put back to To do
              </button>
            </>
          )}
          {ticket.status === 'IN_REVIEW' && (
            <>
              <button type="button" disabled={Boolean(busy)} className={primary} onClick={() => void run('reviewing', requestReview)}>
                Get review
              </button>
              <button type="button" disabled={Boolean(busy)} className={secondary} onClick={() => void run('moving', () => move('IN_PROGRESS'))}>
                Make changes first
              </button>
            </>
          )}
          {(ticket.status === 'TODO' || ticket.status === 'DONE') && (
            <Link to={code} className={ticket.status === 'DONE' ? primary : secondary}>
              {ticket.status === 'DONE' ? 'View your code' : 'Look at the code first'}
            </Link>
          )}
          {problem && (
            <p role="alert" className="text-danger text-sm">
              {problem}
            </p>
          )}
        </aside>

        <div className="space-y-3">
          {review.data?.review && (
            <FadeIn>
              <ReviewCard review={review.data.review} />
            </FadeIn>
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
          {history.data && history.data.submissions.length > 0 && (
            <Card title="Submissions">
              <ul className="space-y-1 text-sm">
                {history.data.submissions.map((item) => (
                  <li key={item.id}>
                    {new Date(item.createdAt).toLocaleString()} · {item.tests} tests passed (run in your browser,
                    unverified)
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
