import { Code2, GraduationCap, type LucideIcon, Map as MapIcon, MessagesSquare } from 'lucide-react';
import { Link, Navigate } from 'react-router';

import editorDark from '../assets/editor-dark.png';
import editorLight from '../assets/editor-light.png';
import passportDark from '../assets/passport-dark.png';
import passportLight from '../assets/passport-light.png';
import { useAuth } from '../auth/auth-context';
import { DemoButton } from '../components/DemoButton';
import { HeroDemo } from '../components/HeroDemo';
import { Logo } from '../components/Logo';
import { FadeIn, Reveal } from '../motion/Animated';
import { ThemeSwitch } from '../theme/ThemeSwitch';
import { useIsDark } from '../workspace/useIsDark';

const features: [LucideIcon, string, string, string][] = [
  [MapIcon, 'text-link', 'A path that fits you', 'Three questions place you. Your results move you up or down.'],
  [GraduationCap, 'text-warning', 'Start from zero', 'Ten short JavaScript lessons with exercises, if you need them.'],
  [Code2, 'text-success', 'Real tickets', 'Bugs, features and a refactor in one small company codebase.'],
  [MessagesSquare, 'text-danger', 'Code review', 'Comments on the exact lines you changed, from an AI Tech Lead.'],
];

function Screenshot({ src, alt }: { src: string; alt: string }) {
  return (
    <img src={src} alt={alt} width={1200} height={750} loading="lazy" className="border-line w-full rounded-2xl border shadow-xl" />
  );
}

export function WelcomePage() {
  const { state } = useAuth();
  const dark = useIsDark();

  if (state.status === 'authenticated') return <Navigate to="/" replace />;

  return (
    <>
      {/* Always dark: color-scheme switches every color token inside it. */}
      <div style={{ colorScheme: 'dark' }} className="hero-backdrop text-ink bg-[#0b0b12]">
        <div className="mx-auto max-w-6xl px-4">
          <header className="flex items-center justify-between py-4">
            <Logo />
            <Link to="/login" className="border-line hover:border-link rounded-lg border px-3 py-1.5 text-sm font-medium">
              Log in
            </Link>
          </header>

          <section className="grid items-center gap-10 py-14 lg:grid-cols-[1fr_1fr] lg:py-24">
            <FadeIn className="text-center lg:text-left">
              <p className="text-link mb-4 font-mono text-xs tracking-wider uppercase">A virtual software company</p>
              <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-6xl">
                Practise the job{' '}
                <span className="bg-linear-to-r from-indigo-400 to-fuchsia-400 bg-clip-text text-transparent">
                  before you get it.
                </span>
              </h1>
              <p className="text-muted mx-auto mt-5 max-w-md text-lg lg:mx-0">
                Fix tickets, get your code reviewed and show recruiters what you can do.
              </p>
              <div className="lg:[&>div]:text-left">
                <DemoButton />
              </div>
              <p className="mt-4 text-sm">
                or{' '}
                <Link to="/register" className="text-link font-medium hover:underline">
                  create a free account
                </Link>
              </p>
            </FadeIn>
            <FadeIn index={3} className="min-w-0">
              <HeroDemo />
            </FadeIn>
          </section>
        </div>
      </div>

      <main className="mx-auto max-w-5xl px-4">
        <ul className="grid gap-3 py-16 sm:grid-cols-2 lg:grid-cols-4">
          {features.map(([Icon, color, title, text]) => (
            <li key={title}>
              <Reveal className="border-line bg-surface h-full rounded-xl border p-5">
                <Icon aria-hidden className={`size-6 ${color}`} />
                <h2 className="mt-3 font-semibold">{title}</h2>
                <p className="text-muted mt-1 text-sm">{text}</p>
              </Reveal>
            </li>
          ))}
        </ul>

        <section className="pb-16">
          <h2 className="mb-6 text-center text-2xl font-semibold tracking-tight">Work in the browser</h2>
          <Reveal>
            <Screenshot src={dark ? editorDark : editorLight} alt="The code editor" />
          </Reveal>
        </section>
        <section className="pb-20">
          <h2 className="mb-2 text-center text-2xl font-semibold tracking-tight">Evidence, not certificates</h2>
          <p className="text-muted mx-auto mb-6 max-w-lg text-center text-sm">
            A recruiter sees the change you made and the review it received. No made-up skill percentages.
          </p>
          <Reveal>
            <Screenshot src={dark ? passportDark : passportLight} alt="A Skill Passport showing a code change" />
          </Reveal>
        </section>

        <footer className="border-line text-muted flex flex-wrap items-center justify-between gap-3 border-t py-6 text-sm">
          <span>Built by a student, for students.</span>
          <ThemeSwitch />
        </footer>
      </main>
    </>
  );
}
