import { APP_NAME } from '@devsim/shared';
import { Link, Navigate } from 'react-router';

import { useAuth } from '../auth/auth-context';
import { DemoButton } from '../components/DemoButton';
import { FadeIn, Reveal } from '../motion/Animated';
import { ThemeSwitch } from '../theme/ThemeSwitch';
import { useIsDark } from '../workspace/useIsDark';
import editorDark from '../assets/editor-dark.png';
import editorLight from '../assets/editor-light.png';
import passportDark from '../assets/passport-dark.png';
import passportLight from '../assets/passport-light.png';

const steps = [
  ['Take a ticket', 'Bugs and features in a small company codebase, matched to your level.'],
  ['Fix and test', 'Edit real files in the browser and run the tests.'],
  ['Get reviewed', 'An AI Tech Lead comments on the lines you changed.'],
  ['Show the work', 'Share a passport with your actual code changes.'],
];

function Screenshot({ src, alt }: { src: string; alt: string }) {
  return (
    <img
      src={src}
      alt={alt}
      width={1200}
      height={750}
      className="border-line w-full rounded-2xl border shadow-xl"
    />
  );
}

export function WelcomePage() {
  const { state } = useAuth();
  const dark = useIsDark();

  if (state.status === 'authenticated') return <Navigate to="/" replace />;

  return (
    <div className="mx-auto max-w-5xl px-4">
      <header className="flex items-center justify-between py-4">
        <p className="font-semibold tracking-tight">{APP_NAME}</p>
        <div className="flex items-center gap-3">
          <ThemeSwitch />
          <Link to="/login" className="text-sm font-medium hover:underline">
            Log in
          </Link>
        </div>
      </header>

      <main>
        <section className="py-12 text-center sm:py-20">
          <FadeIn>
          <h1 className="mx-auto max-w-3xl text-4xl font-semibold tracking-tight text-balance sm:text-6xl">
            Practise the job before you get the job.
          </h1>
          </FadeIn>
          <FadeIn index={2}>
          <p className="text-muted mx-auto mt-5 max-w-xl text-lg text-balance">
            {APP_NAME} is a virtual software company for students. Fix tickets, get your code reviewed and show
            recruiters what you can do.
          </p>
          <DemoButton />
          <p className="mt-4 text-sm">
            or{' '}
            <Link to="/register" className="text-link font-medium hover:underline">
              create a free account
            </Link>
          </p>
          </FadeIn>
        </section>

        <Reveal>
          <Screenshot src={dark ? editorDark : editorLight} alt="The code editor with test results" />
        </Reveal>

        <ol className="grid gap-3 py-16 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(([title, text], index) => (
            <li key={title}>
              <Reveal className="border-line bg-surface h-full rounded-xl border p-5">
              <span className="text-link text-sm font-semibold">{index + 1}</span>
              <h2 className="mt-2 font-semibold">{title}</h2>
              <p className="text-muted mt-1 text-sm">{text}</p>
              </Reveal>
            </li>
          ))}
        </ol>

        <section className="pb-20">
          <h2 className="mb-2 text-center text-2xl font-semibold tracking-tight">Evidence, not certificates</h2>
          <p className="text-muted mx-auto mb-8 max-w-lg text-center text-sm">
            A recruiter sees the change you made and the review it received. No made-up skill percentages.
          </p>
          <Reveal>
            <Screenshot src={dark ? passportDark : passportLight} alt="A Skill Passport showing a code change" />
          </Reveal>
        </section>
      </main>
    </div>
  );
}
