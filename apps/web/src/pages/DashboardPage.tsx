import type { RoadmapResponse, TicketsResponse } from '@devsim/shared';

import { Link, Navigate } from 'react-router';

import { useAuth } from '../auth/auth-context';
import { Loading, TicketCard } from '../components/tickets';
import { PageHeader, ProjectList } from '../components/ui';
import { useCompany } from '../layout/useCompany';
import { useApi } from '../lib/useApi';

export function DashboardPage() {
  const { state } = useAuth();
  const company = useCompany();
  const { data, error } = useApi<TicketsResponse>('/tickets');
  const roadmap = useApi<RoadmapResponse>('/roadmap');
  const name = state.status === 'authenticated' ? state.user.name : '';
  // A new student answers the starting questions first.
  if (roadmap.data && !roadmap.data.profile) return <Navigate to="/roadmap" replace />;

  const nextKey = roadmap.data?.roadmap?.steps.find((step) => step.state === 'next')?.key;
  const training = roadmap.data?.roadmap?.level === 'Training';
  const current =
    data?.tickets.find((ticket) => ticket.status === 'IN_PROGRESS') ??
    data?.tickets.find((ticket) => ticket.key === nextKey);

  return (
    <>
      <PageHeader title={`Welcome, ${name}`}>
        You are an engineer at {company.name}. {company.description}
      </PageHeader>

      {roadmap.data?.roadmap && (
        <p className="border-line bg-surface mb-8 rounded-xl border p-4 text-sm">
          Your level: {roadmap.data.roadmap.level}.{' '}
          <Link to="/roadmap" className="text-link font-medium hover:underline">
            See your roadmap
          </Link>
        </p>
      )}

      <h2 className="mb-3 font-semibold">
        {current?.status === 'IN_PROGRESS' ? 'Your current ticket' : training ? 'Next step' : 'Next ticket'}
      </h2>
      {training && !current && (
        <p className="text-sm">
          <Link to="/training" className="text-link font-medium hover:underline">
            Continue Training
          </Link>{' '}
          to unlock your first ticket suggestion.
        </p>
      )}
      {!data && <Loading error={error} />}
      {current && <TicketCard ticket={current} />}
      {data && !current && !training && <p className="text-muted text-sm">No ticket is waiting for you.</p>}

      <h2 className="mt-8 mb-3 font-semibold">Projects</h2>
      <ProjectList projects={company.projects} />
    </>
  );
}
