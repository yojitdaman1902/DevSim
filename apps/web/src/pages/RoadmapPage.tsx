import {
  LESSONS,
  type Profile,
  profileSchema,
  type RoadmapResponse,
  TICKET_GUIDE,
  type TicketsResponse,
} from '@devsim/shared';
import { Check } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { Link } from 'react-router';

import { Loading } from '../components/tickets';
import { PageHeader, ProgressBar } from '../components/ui';
import { api } from '../lib/api';
import { useApi } from '../lib/useApi';
import { FadeIn } from '../motion/Animated';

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
      <PageHeader title="Your roadmap">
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

      <div className="mb-6">
        <ProgressBar
          label="Tickets completed"
          value={plan.steps.filter((step) => step.state === 'done').length}
          total={plan.steps.length}
        />
      </div>

      {!tickets.data && <Loading error={tickets.error} />}
      <ol>
        {tickets.data &&
          plan.steps.map((step, index) => {
            const ticket = tickets.data?.tickets.find((item) => item.key === step.key);
            const guide = TICKET_GUIDE[step.key];
            if (!ticket || !guide) return null;
            const marker = {
              done: 'bg-success border-success text-canvas',
              next: 'bg-surface border-link text-link border-2',
              later: 'bg-surface border-line text-muted',
              optional: 'bg-surface border-line text-muted border-dashed',
            }[step.state];
            return (
              <li key={step.key}>
                <FadeIn index={index} className="flex gap-3">
                {/* The marker and the line below it draw the path. */}
                <div className="flex flex-col items-center">
                  <span className={`grid size-8 shrink-0 place-items-center rounded-full border text-xs font-semibold ${marker}`}>
                    {step.state === 'done' ? <Check aria-hidden className="size-4" /> : index + 1}
                  </span>
                  {index < plan.steps.length - 1 && <span aria-hidden className="bg-line w-px flex-1" />}
                </div>
                <div
                  className={`bg-surface mb-3 flex-1 rounded-xl border p-4 text-sm ${step.state === 'next' ? 'border-link shadow-sm' : 'border-line'}`}
                >
                  <div className="flex justify-between gap-3">
                    <Link to={`/tickets/${step.key}`} className="font-medium hover:underline">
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
                </FadeIn>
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
      <PageHeader title="Where are you starting from?">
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
