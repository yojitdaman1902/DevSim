import { APP_NAME, type PublicPassportResponse } from '@devsim/shared';
import { Link, useParams } from 'react-router';

import { PassportView } from '../components/PassportView';
import { Loading } from '../components/tickets';
import { PageHeader } from '../components/ui';
import { useApi } from '../lib/useApi';

export function PublicPassportPage() {
  const { slug = '' } = useParams();
  const { data, error } = useApi<PublicPassportResponse>(`/passport/public/${encodeURIComponent(slug)}`);

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      {/* A student's work should not turn up in search results. */}
      <meta name="robots" content="noindex" />
      <Link to="/" className="text-link text-sm font-semibold">
        {APP_NAME}
      </Link>
      <div className="mt-4">
        {data ? (
          <>
            <PageHeader title={data.passport.name}>
              Skill Passport from a simulated software company, where students fix real-style tickets.
            </PageHeader>
            <PassportView passport={data.passport} />
          </>
        ) : (
          <Loading error={error} />
        )}
      </div>
    </main>
  );
}
