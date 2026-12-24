import {
  type ActivityResponse,
  LESSONS,
  type RoadmapResponse,
  type Ticket,
  type TicketsResponse,
  type TrainingResponse,
} from '@devsim/shared';
import { ArrowRight, CircleAlert, CircleCheck, Clock } from 'lucide-react';
import { Link, Navigate } from 'react-router';

import { useAuth } from '../auth/auth-context';
import { ProgressRing } from '../components/ProgressRing';
import { TechLead } from '../components/TechLead';
import { Loading, TicketLabel } from '../components/tickets';
import { Card } from '../components/ui';
import { useCompany } from '../layout/useCompany';
import { useApi } from '../lib/useApi';
import { CountUp, Decode, Rise, Stagger } from '../motion/effects';

interface Action {
  message: string;
  button: string;
  to: string;
  ticket?: Ticket;
}

/** The one thing most worth doing now, in order of urgency. */
function nextAction(tickets: Ticket[], nextKey: string | undefined, training: boolean): Action {
  const about = (ticket: Ticket, message: string, button: string): Action => ({
    message,
    button,
    ticket,
    to: `/tickets/${ticket.key}`,
  });

  const changes = tickets.find((ticket) => ticket.changesRequested);
  if (changes) return about(changes, 'Your review is back with a few changes. Take a look when you can.', 'Read the review');
  const review = tickets.find((ticket) => ticket.status === 'IN_REVIEW');
  if (review) return about(review, 'You handed this in, but it has not been reviewed yet.', 'Get your review');
  const current = tickets.find((ticket) => ticket.status === 'IN_PROGRESS');
  if (current) return about(current, 'You are part way through this one. Ready to carry on?', 'Continue');
  if (training) {
    return {
      message: 'Welcome aboard. Let us cover the basics first, then you get a ticket.',
      button: 'Continue Training',
      to: '/training',
    };
  }
  const next = tickets.find((ticket) => ticket.key === nextKey);
  if (next) return about(next, 'I have picked your next ticket. Read it through before you touch the code.', 'Start this ticket');
  return { message: 'Your queue is clear. A good time to share your passport.', button: 'Open your passport', to: '/passport' };
}

export function DashboardPage() {
  const { state } = useAuth();
  const company = useCompany();
  const tickets = useApi<TicketsResponse>('/tickets');
  const roadmap = useApi<RoadmapResponse>('/roadmap');
  const training = useApi<TrainingResponse>('/training');
  const history = useApi<ActivityResponse>('/tickets/activity');
  const name = state.status === 'authenticated' ? state.user.name : '';

  // A new student answers the starting questions first.
  if (roadmap.data && !roadmap.data.profile) return <Navigate to="/roadmap" replace />;

  if (!tickets.data || !roadmap.data?.roadmap || !training.data) {
    return <Loading error={tickets.error ?? roadmap.error ?? training.error} />;
  }
  const all = tickets.data.tickets;
  const plan = roadmap.data.roadmap;
  const done = all.filter((ticket) => ticket.status === 'DONE').length;
  const nextKey = plan.steps.find((step) => step.state === 'next')?.key;
  const action = nextAction(all, nextKey, plan.level === 'Training');

  return (
    <>
      <Stagger>
      <Rise>
        <p className="text-muted font-mono text-xs uppercase">
          <Decode text={company.name} />
        </p>
        <h1 className="mb-6 text-4xl font-semibold tracking-tight">Welcome, {name}</h1>
      </Rise>

      <Rise>
        <section
          aria-label="Next step"
          className="spot border-link/40 bg-surface overflow-hidden rounded-2xl border p-6"
        >
          {/* Slow colour drifting behind Maya's message. */}
          <span aria-hidden className="blob -top-24 -left-16 -z-10 size-72 bg-butter" />
          <span aria-hidden className="blob -right-16 -bottom-28 -z-10 size-72 bg-blush" />
          <TechLead role="Tech Lead">
            <p className="mt-1 text-sm">{action.message}</p>
            {action.ticket && (
              <div className="border-line bg-surface mt-4 rounded-xl border p-4">
                <TicketLabel ticket={action.ticket} />
                <p className="mt-2 font-semibold">{action.ticket.title}</p>
                <p className="text-muted mt-1 text-sm">{action.ticket.description}</p>
              </div>
            )}
            <Link
              to={action.to}
              className="bg-accent hover:bg-accent-hover group mt-4 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white"
            >
              {action.button}
              <ArrowRight aria-hidden className="size-4 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5" />
            </Link>
          </TechLead>
        </section>
      </Rise>

      <Rise className="mt-3 grid grid-cols-3 gap-3">
        {(
          [
            ['In progress', all.filter((ticket) => ticket.status === 'IN_PROGRESS').length, null],
            ['Lessons passed', training.data.lessons.filter((lesson) => lesson.passed).length, LESSONS.length],
            ['Approved reviews', history.data?.activity.filter((item) => item.verdict === 'APPROVED').length ?? 0, null],
          ] as const
        ).map(([label, value, total]) => (
          <div key={label} className="spot border-line bg-surface rounded-2xl border p-4">
            <p className="font-serif text-4xl font-semibold">
              <CountUp value={value} />
              {total !== null && <span className="text-muted text-lg">/{total}</span>}
            </p>
            <p className="text-muted mt-1 text-xs">{label}</p>
          </div>
        ))}
      </Rise>

      <Rise className="mt-3 grid gap-3 md:grid-cols-2">
        <Card title="Your progress">
          <div className="flex items-center gap-5">
            <ProgressRing value={done} total={all.length} label="tickets completed" />
            <div className="min-w-0 flex-1 space-y-3">
              <p className="text-sm">
                Level <span className="text-link block text-2xl font-semibold">{plan.level}</span>
              </p>
              <Link to="/roadmap" className="text-link inline-block text-sm hover:underline">
                See your roadmap
              </Link>
            </div>
          </div>
        </Card>

        <Card title="Your activity">
          {!history.data?.activity.length && (
            <p className="text-muted text-sm">{history.error ?? 'Nothing submitted yet. Your work will show up here.'}</p>
          )}
          <ul className="space-y-3">
            {history.data?.activity.map((item) => {
              const [Icon, color, label] =
                item.verdict === 'APPROVED'
                  ? [CircleCheck, 'text-success', 'Approved']
                  : item.verdict
                    ? [CircleAlert, 'text-danger', 'Changes requested']
                    : [Clock, 'text-muted', 'Submitted'];
              return (
                <li key={item.id} className="flex gap-2 text-sm">
                  <Icon aria-hidden className={`mt-0.5 size-4 shrink-0 ${color}`} />
                  <div className="min-w-0">
                    <Link to={`/tickets/${item.key}`} className="block truncate font-medium hover:underline">
                      {item.title}
                    </Link>
                    <p className="text-muted text-xs">
                      {label} · {new Date(item.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>
      </Rise>
      </Stagger>
    </>
  );
}
