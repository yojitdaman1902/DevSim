import { LESSONS, type TrainingResponse } from '@devsim/shared';
import { Link } from 'react-router';

import { Loading } from '../components/tickets';
import { PageHeader, ProgressBar } from '../components/ui';
import { useApi } from '../lib/useApi';
import { CheckDraw, Rise, Stagger } from '../motion/effects';

export function TrainingPage() {
  const { data, error } = useApi<TrainingResponse>('/training');
  if (!data) return <Loading error={error} />;

  const passed = data.lessons.filter((lesson) => lesson.passed).length;

  return (
    <>
      <PageHeader
        path="northwind / training"
        title="Training"
        stats={[{ label: 'Lessons done', value: passed, total: LESSONS.length }]}
        extra={<ProgressBar label="Lessons passed" value={passed} total={LESSONS.length} />}
      >
        JavaScript basics for new joiners.
      </PageHeader>
      <Stagger>
        <ol className="grid gap-3 md:grid-cols-2">
          {LESSONS.map((lesson, index) => {
            const done = data.lessons[index]?.passed;
            const open = index === 0 || data.lessons[index - 1]?.passed;
            const row = (
              <>
                <span
                  className={`grid size-9 shrink-0 place-items-center rounded-full border text-sm font-semibold ${done ? 'border-success bg-success text-canvas' : open ? 'border-link text-link' : 'border-line text-muted'}`}
                >
                  {done ? <CheckDraw /> : index + 1}
                </span>
                <span className={`flex-1 font-medium ${open ? '' : 'text-muted'}`}>{lesson.title}</span>
                <span className="text-muted text-sm">{done ? 'Passed' : open ? 'Open' : 'Locked'}</span>
              </>
            );
            const box = 'border-line bg-surface flex items-center gap-4 rounded-2xl border p-3.5 pr-5';
            return (
              <li key={lesson.id}>
                <Rise>
                  {open ? (
                    <Link to={`/training/${lesson.id}`} className={`spot ${box}`}>
                      {row}
                    </Link>
                  ) : (
                    <div className={box}>{row}</div>
                  )}
                </Rise>
              </li>
            );
          })}
        </ol>
      </Stagger>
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
