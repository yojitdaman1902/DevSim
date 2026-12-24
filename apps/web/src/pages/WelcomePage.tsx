import { APP_NAME } from '@devsim/shared';
import { useScroll, useTransform } from 'motion/react';
import * as m from 'motion/react-m';
import { useRef } from 'react';
import { Navigate } from 'react-router';

import editorDark from '../assets/editor-dark.png';
import editorLight from '../assets/editor-light.png';
import passportDark from '../assets/passport-dark.png';
import passportLight from '../assets/passport-light.png';
import { useAuth } from '../auth/auth-context';
import { DemoButton } from '../components/DemoButton';
import { Doodle } from '../components/landing/Doodles';
import { Hero } from '../components/landing/Hero';
import { Nav } from '../components/landing/Nav';
import { Statement } from '../components/landing/Statement';
import { Steps } from '../components/landing/Steps';
import { TryTicket } from '../components/landing/TryTicket';
import { Reveal, ScrollProgress } from '../motion/Animated';
import { ThemeSwitch } from '../theme/ThemeSwitch';
import { useIsDark } from '../workspace/useIsDark';

const TICKETS = [
  'Empty ticket titles are accepted',
  'Urgent reports are listed below minor ones',
  'The first page of reports is missing',
  'Load reports faster and survive failures',
  'Renaming a report changes the original',
];

/** The backlog sliding past. The list is repeated so the loop has no gap. */
function Backlog() {
  return (
    <div aria-hidden className="bg-accent overflow-hidden py-4 text-[#fffaf1]">
      <div className="marquee">
        {[...TICKETS, ...TICKETS].map((title, index) => (
          <span key={index} className="flex shrink-0 items-center gap-8 pr-8 font-serif text-2xl italic">
            {title}
            <span className="not-italic">✳</span>
          </span>
        ))}
      </div>
    </div>
  );
}

/** Two screenshots that drift and straighten as they scroll into view. */
function Evidence({ dark }: { dark: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'center center'] });
  const rotateLeft = useTransform(scrollYProgress, [0, 1], [-7, -2]);
  const rotateRight = useTransform(scrollYProgress, [0, 1], [8, 2]);
  const left = useTransform(scrollYProgress, [0, 1], [-80, 0]);
  const right = useTransform(scrollYProgress, [0, 1], [80, 0]);
  const image = 'w-full rounded-2xl shadow-2xl';

  return (
    <section ref={ref} id="passport" className="bg-mint scroll-mt-10 overflow-hidden px-4 py-24">
      <div className="mx-auto max-w-5xl">
        <Reveal className="mb-12 text-center">
          <h2 className="text-4xl font-medium sm:text-7xl">
            Evidence, <em>not certificates.</em>
          </h2>
          <p className="mx-auto mt-4 max-w-lg">A recruiter sees the change you made and the review it received.</p>
        </Reveal>
        <m.img style={{ rotate: rotateLeft, x: left }} src={dark ? editorDark : editorLight} alt="The code editor" width={1200} height={750} loading="lazy" className={`${image} lg:w-3/4`} />
        <m.img style={{ rotate: rotateRight, x: right }} src={dark ? passportDark : passportLight} alt="A Skill Passport showing a code change" width={1200} height={750} loading="lazy" className={`${image} relative -mt-6 ml-auto lg:-mt-40 lg:w-3/4`} />
      </div>
    </section>
  );
}

export function WelcomePage() {
  const { state } = useAuth();
  const dark = useIsDark();

  if (state.status === 'authenticated') return <Navigate to="/" replace />;

  return (
    <>
      <ScrollProgress />
      <Nav />
      <main>
        <Hero />
        <Backlog />
        <Statement />
        <TryTicket />
        <Steps />
        <Evidence dark={dark} />

        <section className="bg-accent relative overflow-hidden px-4 py-32 text-center text-[#fffaf1]">
          <Doodle name="plane" className="absolute top-12 left-[12%] w-20" />
          <Doodle name="spark" className="absolute right-[14%] bottom-14 w-14" />
          <Reveal>
            <h2 className="mb-8 text-5xl font-medium sm:text-8xl">
              Your first ticket <br />
              <em>is waiting.</em>
            </h2>
            <DemoButton inverted />
          </Reveal>
        </section>
      </main>

      <footer className="overflow-hidden px-4 pt-10 text-center">
        <div className="text-muted relative z-10 mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 text-sm">
          <span>Built by a student, for students.</span>
          <ThemeSwitch />
        </div>
        <p aria-hidden className="text-accent pointer-events-none mt-4 -mb-[0.22em] font-serif text-[24vw] leading-none font-black tracking-tighter select-none">
          {APP_NAME}.
        </p>
      </footer>
    </>
  );
}
