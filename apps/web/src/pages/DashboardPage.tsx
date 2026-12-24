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
import { Card, PageHeader } from '../components/ui';
import { useCompany } from '../layout/useCompany';
import { useApi } from '../lib/useApi';
import { Rise, Stagger } from '../motion/effects';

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

  const lessons = training.data.lessons.filter((lesson) => lesson.passed).length;
  const approved = history.data?.activity.filter((item) => item.verdict === 'APPROVED').length ?? 0;

  return (
    <>
      <PageHeader
        path={`${company.slug} / dashboard`}
        title={`Welcome, ${name}`}
        stats={[
          { label: 'Tickets done', value: done, total: all.length },
          { label: 'Lessons passed', value: lessons, total: LESSONS.length },
          { label: 'Approved reviews', value: approved },
        ]}
      >
        You are an engineer at {company.name}. Level: {plan.level}.
      </PageHeader>

      <Stagger className="grid gap-4 lg:grid-cols-12">
        <Rise className="lg:col-span-8">
          <section aria-label="Next step" className="spot border-line bg-surface h-full rounded-3xl border p-6">
            <TechLead role="Tech Lead">
              <p className="mt-1 text-sm">{action.message}</p>
              {action.ticket && (
                <div className="border-line bg-canvas mt-4 rounded-2xl border p-4">
                  <TicketLabel ticket={action.ticket} />
                  <p className="mt-2 font-semibold">{action.ticket.title}</p>
                  <p className="text-muted mt-1 text-sm">{action.ticket.description}</p>
                </div>
              )}
              <Link
                to={action.to}
                className="bg-accent hover:bg-accent-hover group mt-4 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white"
              >
                {action.button}
                <ArrowRight aria-hidden className="size-4 motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />
              </Link>
            </TechLead>
          </section>
        </Rise>

        <Rise className="lg:col-span-4">
          <Card title="Your progress">
            <div className="flex flex-col items-center gap-3 text-center">
              <ProgressRing value={done} total={all.length} label="tickets completed" />
              <Link to="/roadmap" className="text-link text-sm font-semibold hover:underline">
                See your roadmap
              </Link>
            </div>
          </Card>
        </Rise>

        <Rise className="lg:col-span-12">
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
