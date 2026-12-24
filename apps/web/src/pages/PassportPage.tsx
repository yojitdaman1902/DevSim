import type { OwnPassportResponse } from '@devsim/shared';
import { useState } from 'react';

import { PassportView } from '../components/PassportView';
import { Loading } from '../components/tickets';
import { Card, PageHeader } from '../components/ui';
import { api } from '../lib/api';
import { useApi } from '../lib/useApi';

export function PassportPage() {
  const { data, error, setData } = useApi<OwnPassportResponse>('/passport');
  const [message, setMessage] = useState('');
  const [pending, setPending] = useState(false);

  if (!data) return <Loading error={error} />;
  const link = data.slug ? `${location.origin}/p/${data.slug}` : '';

  async function share(on: boolean) {
    setPending(true);
    setMessage('');
    try {
      setData(await api<OwnPassportResponse>('/passport/share', { method: on ? 'POST' : 'DELETE' }));
    } catch (reason) {
      setMessage(reason instanceof Error ? reason.message : 'Could not change sharing');
    }
    setPending(false);
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      setMessage('Link copied');
    } catch {
      setMessage('Select the link and copy it');
    }
  }

  const button = 'border-line hover:border-link rounded-lg border px-3 py-1.5 text-sm font-medium disabled:opacity-60';

  return (
    <>
      <PageHeader
        path="northwind / passport"
        title="Skill Passport"
        stats={[
          { label: 'Tickets', value: data.passport.tickets.length },
          { label: 'Skills shown', value: data.passport.skills.length },
          { label: 'Lessons', value: data.passport.lessons.length },
        ]}
      >
        Evidence from your completed work.
      </PageHeader>
      <div className="mb-3">
        <Card title="Sharing">
          <p className="text-sm">
            {data.slug
              ? 'Anyone with this link can see your name, code changes, test results and reviews. Not your email.'
              : 'Private. Only you can see it.'}
          </p>
          {link && <p className="mt-2 font-mono text-xs break-all">{link}</p>}
          <div className="mt-3 flex flex-wrap gap-2">
            {data.slug ? (
              <>
                <button type="button" className={button} onClick={() => void copy()}>
                  Copy link
                </button>
                <button type="button" className={button} disabled={pending} onClick={() => void share(false)}>
                  Stop sharing
                </button>
              </>
            ) : (
              <button type="button" className={button} disabled={pending} onClick={() => void share(true)}>
                Create a public link
              </button>
            )}
          </div>
          <p role="status" className="text-muted mt-2 text-sm">
            {message}
          </p>
        </Card>
      </div>
      <PassportView passport={data.passport} />
    </>
  );
}
