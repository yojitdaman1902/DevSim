import { LESSONS, type RoadmapResponse, type Ticket, type TicketsResponse, type TrainingResponse } from '@devsim/shared';
import { ArrowRight, CircleCheck } from 'lucide-react';
import { Link, Navigate } from 'react-router';

import { useAuth } from '../auth/auth-context';
import { Loading, TicketCard } from '../components/tickets';
import { Card, ProgressBar } from '../components/ui';
import { useCompany } from '../layout/useCompany';
import { useApi } from '../lib/useApi';
import { FadeIn } from '../motion/Animated';

interface Action {
  eyebrow: string;
  title: string;
  text: string;
  button: string;
  to: string;
}

/** The one thing most worth doing now, in order of urgency. */
function nextAction(tickets: Ticket[], nextKey: string | undefined, training: boolean): Action {
  const ticketAction = (ticket: Ticket, eyebrow: string, text: string, button: string): Action => ({
    eyebrow,
    title: `${ticket.key} · ${ticket.title}`,
    text,
    button,
    to: `/tickets/${ticket.key}`,
  });

  const changes = tickets.find((ticket) => ticket.changesRequested);
  if (changes) {
    return ticketAction(changes, 'Feedback waiting', 'Your reviewer asked for changes.', 'Read the review');
  }
  const review = tickets.find((ticket) => ticket.status === 'IN_REVIEW');
  if (review) {
    return ticketAction(review, 'Waiting for review', 'You handed this in but have no review yet.', 'Get your review');
  }
  const current = tickets.find((ticket) => ticket.status === 'IN_PROGRESS');
  if (current) {
    return ticketAction(current, 'In progress', current.description, 'Continue');
  }
  if (training) {
    return {
      eyebrow: 'Training',
      title: 'Learn the basics first',
      text: 'Short lessons with exercises. Then your first ticket.',
      button: 'Continue Training',
      to: '/training',
    };
  }
  const next = tickets.find((ticket) => ticket.key === nextKey);
  if (next) {
    return ticketAction(next, 'Up next', next.description, 'Start this ticket');
  }
  return {
    eyebrow: 'All caught up',
    title: 'You have nothing waiting',
    text: 'Share your work with a Skill Passport.',
    button: 'Open your passport',
    to: '/passport',
  };
}

export function DashboardPage() {
  const { state } = useAuth();
  const company = useCompany();
  const tickets = useApi<TicketsResponse>('/tickets');
  const roadmap = useApi<RoadmapResponse>('/roadmap');
  const training = useApi<TrainingResponse>('/training');
  const name = state.status === 'authenticated' ? state.user.name : '';

  // A new student answers the starting questions first.
  if (roadmap.data && !roadmap.data.profile) return <Navigate to="/roadmap" replace />;

  if (!tickets.data || !roadmap.data?.roadmap || !training.data) {
    return <Loading error={tickets.error ?? roadmap.error ?? training.error} />;
  }
  const all = tickets.data.tickets;
  const plan = roadmap.data.roadmap;
  const done = all.filter((ticket) => ticket.status === 'DONE');
  const nextKey = plan.steps.find((step) => step.state === 'next')?.key;
  const action = nextAction(all, nextKey, plan.level === 'Training');

  return (
    <>
      <p className="text-muted text-sm">{company.name}</p>
      <h1 className="mb-6 text-3xl font-semibold tracking-tight">Welcome, {name}</h1>

      <FadeIn>
      <section aria-label="Next step" className="border-link bg-surface rounded-2xl border p-6">
        <p className="text-link text-xs font-semibold tracking-wide uppercase">{action.eyebrow}</p>
        <h2 className="mt-2 text-xl font-semibold tracking-tight">{action.title}</h2>
        <p className="text-muted mt-1 max-w-prose text-sm">{action.text}</p>
        <Link
          to={action.to}
          className="bg-accent hover:bg-accent-hover group mt-4 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white"
        >
          {action.button}
          <ArrowRight aria-hidden className="size-4 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5" />
        </Link>
      </section>
      </FadeIn>

      <FadeIn index={2} className="mt-3 grid gap-3 sm:grid-cols-[2fr_1fr]">
        <Card title="Your progress">
          <div className="space-y-4">
            <ProgressBar label="Tickets completed" value={done.length} total={all.length} />
            <ProgressBar
              label="Training lessons"
              value={training.data.lessons.filter((lesson) => lesson.passed).length}
              total={LESSONS.length}
            />
          </div>
        </Card>
        <Card title="Level">
          <p className="text-2xl font-semibold tracking-tight">{plan.level}</p>
          <Link to="/roadmap" className="text-link mt-2 inline-block text-sm hover:underline">
            See your roadmap
          </Link>
        </Card>
      </FadeIn>

      {done.length > 0 && (
        <>
          <h2 className="mt-8 mb-3 flex items-center gap-2 font-semibold">
            <CircleCheck aria-hidden className="text-link size-4" />
            Recently completed
          </h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {done.slice(-4).map((ticket) => (
              <li key={ticket.key}>
                <TicketCard ticket={ticket} />
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
