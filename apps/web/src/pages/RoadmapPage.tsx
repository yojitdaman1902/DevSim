import {
  LESSONS,
  type Profile,
  profileSchema,
  type RoadmapResponse,
  TICKET_GUIDE,
  type TicketsResponse,
} from '@devsim/shared';
import { type FormEvent, useState } from 'react';
import { Link } from 'react-router';

import { Loading } from '../components/tickets';
import { PageHeader, ProgressBar } from '../components/ui';
import { api } from '../lib/api';
import { useApi } from '../lib/useApi';
import { Reveal } from '../motion/Animated';
import { CheckDraw } from '../motion/effects';

const questions: { name: keyof Profile; label: string; options: [string, string][] }[] = [
  {
    name: 'javascript',
    label: 'How well do you know JavaScript?',
    options: [
      ['none', 'I have not written it yet'],
      ['basics', 'I know variables, functions and loops'],
      ['comfortable', 'I am comfortable with arrays, objects and async'],
      ['typescript', 'I also write TypeScript'],
    ],
  },
  {
    name: 'projects',
    label: 'What have you built?',
    options: [
      ['none', 'Nothing yet, apart from exercises'],
      ['some', 'One or two small projects'],
      ['several', 'Several projects'],
    ],
  },
  {
    name: 'git',
    label: 'Have you used Git?',
    options: [
      ['never', 'No'],
      ['basics', 'Commit and push'],
      ['comfortable', 'Branches and pull requests too'],
    ],
  },
];

const stateLabels = { done: 'Done', next: 'Next', later: 'Later', optional: 'Optional' };

export function RoadmapPage() {
  const roadmap = useApi<RoadmapResponse>('/roadmap');
  const tickets = useApi<TicketsResponse>('/tickets');
  const [editing, setEditing] = useState(false);

  if (!roadmap.data) return <Loading error={roadmap.error} />;
  const { profile, roadmap: plan } = roadmap.data;

  if (!plan || editing) {
    return (
      <Questions
        current={profile}
        onSaved={(data) => {
          roadmap.setData(data);
          setEditing(false);
        }}
      />
    );
  }

  return (
    <>
      <PageHeader
        path="northwind / roadmap"
        title="Your roadmap"
        extra={
          <ProgressBar
            label="Tickets completed"
            value={plan.steps.filter((step) => step.state === 'done').length}
            total={plan.steps.length}
          />
        }
      >
        Level: {plan.level}. {plan.note}
      </PageHeader>

      {plan.level === 'Training' && (
        <p className="border-line bg-surface mb-4 rounded-xl border p-4 text-sm">
          Start with{' '}
          <Link to="/training" className="text-link font-medium hover:underline">
            Training
          </Link>
          , then work through the tickets below.
        </p>
      )}
      {profile?.git === 'never' && (
        <p className="text-muted mb-4 text-sm">
          New to Git?{' '}
          <a href="https://git-scm.com/book/en/v2" target="_blank" rel="noreferrer" className="text-link hover:underline">
            Read the first two chapters (free)
          </a>
          .
        </p>
      )}

      {!tickets.data && <Loading error={tickets.error} />}
      {/* Each card sticks a little lower than the one before, so they pile up as you scroll. */}
      <ol>
        {tickets.data &&
          plan.steps.map((step, index) => {
            const ticket = tickets.data?.tickets.find((item) => item.key === step.key);
            const guide = TICKET_GUIDE[step.key];
            if (!ticket || !guide) return null;
            const marker = {
              done: 'bg-success border-success text-canvas',
              next: 'border-link text-link border-2',
              later: 'border-line text-muted',
              optional: 'border-line text-muted border-dashed',
            }[step.state];
            return (
              <li key={step.key} className="sticky pb-4" style={{ top: `${1 + index * 0.35}rem` }}>
                <Reveal
                  className={`spot bg-surface flex min-h-28 items-center gap-4 rounded-2xl border p-5 text-sm shadow-[0_-8px_24px_-14px_rgb(0_0_0/0.3)] ${step.state === 'next' ? 'border-link' : 'border-line'}`}
                >
                  <span className={`grid size-10 shrink-0 place-items-center rounded-full border font-semibold ${marker}`}>
                    {step.state === 'done' ? <CheckDraw className="size-5" /> : index + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between gap-3">
                      <Link to={`/tickets/${step.key}`} className="text-base font-semibold hover:underline">
                        {ticket.title}
                      </Link>
                      <span className={`shrink-0 ${step.state === 'next' ? 'text-link font-medium' : 'text-muted'}`}>
                        {stateLabels[step.state]}
                      </span>
                    </div>
                    <p className="text-muted mt-1">
                      {guide.skill}: {guide.tip}{' '}
                      <a
                        href={LESSONS.find((lesson) => lesson.id === guide.lesson)?.reading}
                        target="_blank"
                        rel="noreferrer"
                        className="text-link hover:underline"
                      >
                        Read first
                      </a>
                    </p>
                  </div>
                </Reveal>
              </li>
            );
          })}
      </ol>
      <button type="button" onClick={() => setEditing(true)} className="text-link mt-6 text-sm hover:underline">
        Change my answers
      </button>
    </>
  );
}

function Questions({ current, onSaved }: { current: Profile | null; onSaved: (data: RoadmapResponse) => void }) {
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const answers = profileSchema.safeParse(Object.fromEntries(new FormData(event.currentTarget)));
    if (!answers.success) {
      setError('Answer all three questions');
      return;
    }
    setPending(true);
    setError('');
    try {
      onSaved(await api<RoadmapResponse>('/roadmap', { method: 'PUT', body: answers.data }));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not save your answers');
      setPending(false);
    }
  }

  return (
    <>
      <PageHeader path="northwind / welcome-aboard" title="Where are you starting from?">
        Three questions. Your answers choose your first step and are never shown on your Skill Passport.
      </PageHeader>
      <form onSubmit={submit} className="space-y-4">
        {questions.map(({ name, label, options }) => (
          <fieldset key={name} className="border-line bg-surface rounded-xl border p-4">
            <legend className="sr-only">{label}</legend>
            <p aria-hidden className="mb-2 text-sm font-medium">
              {label}
            </p>
            {options.map(([value, text]) => (
              <label key={value} className="flex items-center gap-2 py-1 text-sm">
                <input type="radio" name={name} value={value} defaultChecked={current?.[name] === value} />
                {text}
              </label>
            ))}
          </fieldset>
        ))}
        {error && (
          <p role="alert" className="text-danger text-sm">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={pending}
          className="bg-accent hover:bg-accent-hover rounded-lg px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
        >
          Show my roadmap
        </button>
      </form>
    </>
  );
}
