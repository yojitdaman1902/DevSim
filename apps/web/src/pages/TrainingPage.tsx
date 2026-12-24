import { LESSONS, type TrainingResponse } from '@devsim/shared';
import { Link } from 'react-router';

import { Loading } from '../components/tickets';
import { PageHeader } from '../components/ui';
import { useApi } from '../lib/useApi';

export function TrainingPage() {
  const { data, error } = useApi<TrainingResponse>('/training');
  if (!data) return <Loading error={error} />;

  const passed = data.lessons.filter((lesson) => lesson.passed).length;

  return (
    <>
      <PageHeader title="Training">
        JavaScript basics for new joiners. {passed} of {LESSONS.length} lessons passed.
      </PageHeader>
      <ol className="space-y-2">
        {LESSONS.map((lesson, index) => {
          const done = data.lessons[index]?.passed;
          const open = index === 0 || data.lessons[index - 1]?.passed;
          const label = `${index + 1}. ${lesson.title}`;
          return (
            <li key={lesson.id} className="border-line bg-surface flex items-center justify-between rounded-xl border p-4 text-sm">
              {open ? (
                <Link to={`/training/${lesson.id}`} className="text-link font-medium hover:underline">
                  {label}
                </Link>
              ) : (
                <span className="text-muted">{label}</span>
              )}
              <span className="text-muted">{done ? 'Passed' : open ? 'Open' : 'Locked'}</span>
            </li>
          );
        })}
      </ol>
      {passed === LESSONS.length && (
        <p className="mt-6 text-sm">
          Training complete.{' '}
          <Link to="/tickets" className="text-link font-medium hover:underline">
            Take your first ticket
          </Link>
        </p>
      )}
    </>
  );
}
