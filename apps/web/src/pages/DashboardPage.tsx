import type { TicketsResponse } from '@devsim/shared';

import { Link } from 'react-router';

import { useAuth } from '../auth/auth-context';
import { Loading, statusLabels, TicketCard } from '../components/tickets';
import { PageHeader, ProjectList } from '../components/ui';
import { useCompany } from '../layout/useCompany';
import { useApi } from '../lib/useApi';

export function DashboardPage() {
  const { state } = useAuth();
  const company = useCompany();
  const { data, error } = useApi<TicketsResponse>('/tickets');
  const name = state.status === 'authenticated' ? state.user.name : '';
  const current =
    data?.tickets.find((ticket) => ticket.status === 'IN_PROGRESS') ??
    data?.tickets.find((ticket) => ticket.status === 'TODO');

  return (
    <>
      <PageHeader title={`Welcome, ${name}`}>
        You are an engineer at {company.name}. {company.description}
      </PageHeader>

      <p className="border-line bg-surface mb-8 rounded-xl border p-4 text-sm">
        New to JavaScript?{' '}
        <Link to="/training" className="text-link font-medium hover:underline">
          Start with Training
        </Link>
      </p>

      <h2 className="mb-3 font-semibold">
        {current?.status === 'IN_PROGRESS' ? 'Your current ticket' : 'Next ticket'}
      </h2>
      {!data && <Loading error={error} />}
      {current && <TicketCard ticket={current} />}
      {data && !current && (
        <p className="text-muted text-sm">
          Nothing waiting in “{statusLabels.TODO}” or “{statusLabels.IN_PROGRESS}”.
        </p>
      )}

      <h2 className="mt-8 mb-3 font-semibold">Projects</h2>
      <ProjectList projects={company.projects} />
    </>
  );
}
