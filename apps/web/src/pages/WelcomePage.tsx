import { useScroll } from 'motion/react';
import * as m from 'motion/react-m';
import { Navigate } from 'react-router';

import editorDark from '../assets/editor-dark.png';
import editorLight from '../assets/editor-light.png';
import passportDark from '../assets/passport-dark.png';
import passportLight from '../assets/passport-light.png';
import { useAuth } from '../auth/auth-context';
import { DemoButton } from '../components/DemoButton';
import { Intro } from '../components/landing/Intro';
import { Steps } from '../components/landing/Steps';
import { Reveal } from '../motion/Animated';
import { ThemeSwitch } from '../theme/ThemeSwitch';
import { useIsDark } from '../workspace/useIsDark';

/** A thin line showing how far down the page you are. */
function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  return (
    <m.div aria-hidden style={{ scaleX: scrollYProgress }} className="bg-accent fixed inset-x-0 top-0 z-50 h-1 origin-left" />
  );
}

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
      <ScrollProgress />
      <Intro />

      <main className="mx-auto max-w-5xl px-4">
        <Steps />

        <section className="pb-20">
          <Reveal>
            <h2 className="mb-6 text-center text-3xl font-semibold tracking-tight">Work in the browser</h2>
            <Screenshot src={dark ? editorDark : editorLight} alt="The code editor" />
          </Reveal>
        </section>
        <section className="pb-20">
          <Reveal>
            <h2 className="mb-2 text-center text-3xl font-semibold tracking-tight">Evidence, not certificates</h2>
            <p className="text-muted mx-auto mb-6 max-w-lg text-center text-sm">
              A recruiter sees the change you made and the review it received.
            </p>
            <Screenshot src={dark ? passportDark : passportLight} alt="A Skill Passport showing a code change" />
          </Reveal>
        </section>

        <section className="py-24 text-center">
          <Reveal>
            <h2 className="text-4xl font-semibold tracking-tight sm:text-6xl">
              Your first ticket is{' '}
              <span className="relative inline-block">
                waiting.
                {/* A hand-drawn stroke that draws itself when it scrolls into view. */}
                <svg aria-hidden viewBox="0 0 200 14" preserveAspectRatio="none" className="text-link absolute -bottom-3 left-0 h-3 w-full">
                  <m.path
                    d="M3 10C44 4 104 2 197 6M38 12c34-4 72-5 112-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    whileInView={{ pathLength: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.9, delay: 0.3 }}
                  />
                </svg>
              </span>
            </h2>
            <div className="mt-6">
              <DemoButton />
            </div>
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
