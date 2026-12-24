import { APP_NAME } from '@devsim/shared';
import { ArrowDown } from 'lucide-react';
import { type MotionValue, useReducedMotion, useScroll, useTransform } from 'motion/react';
import * as m from 'motion/react-m';
import { type PointerEvent, useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router';

import { DemoButton } from '../DemoButton';
import { HeroDemo } from '../HeroDemo';
import { Logo } from '../Logo';

const HEADLINE = 'Practise the job before you get it.';
const WORDMARK = 'text-[20vw] font-extrabold leading-none tracking-tighter lg:text-[13rem]';

/** Progress through one part of the scroll, from 0 to 1, eased. */
function phase(value: number, from: number, to: number) {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
}

function Aurora() {
  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden">
      <span className="blob -top-[20%] -left-[10%] size-[60vmax] bg-indigo-600/30" />
      <span className="blob top-[20%] -right-[20%] size-[55vmax] bg-fuchsia-600/20" />
      <span className="blob -bottom-[30%] left-[20%] size-[50vmax] bg-sky-600/20" />
    </div>
  );
}

function Wordmark() {
  return (
    <>
      {APP_NAME}
      <span className="bg-linear-to-br from-indigo-400 to-fuchsia-400 bg-clip-text text-transparent">.</span>
    </>
  );
}

function Actions() {
  return (
    <>
      <DemoButton />
      <p className="mt-3 text-sm">
        or{' '}
        <Link to="/register" className="text-link font-medium hover:underline">
          create a free account
        </Link>
      </p>
    </>
  );
}

/** A headline word that rises through a mask and comes into focus. */
function Word({ progress, index, children }: { progress: MotionValue<number>; index: number; children: string }) {
  const from = 0.34 + index * 0.035;
  const y = useTransform(progress, (v) => `${(1 - phase(v, from, from + 0.14)) * 110}%`);
  const filter = useTransform(progress, (v) => `blur(${(1 - phase(v, from, from + 0.16)) * 12}px)`);
  // Fully hidden until its turn, or the blur would smudge through.
  const opacity = useTransform(progress, (v) => phase(v, from, from + 0.07));
  const accent = index > 2;

  return (
    <span className="mr-[0.25em] -mb-[0.1em] inline-block overflow-hidden pb-[0.22em] align-bottom">
      <m.span
        style={{ y, filter, opacity }}
        // The padding gives the gradient room to paint the tails of g and y.
        className={`inline-block pb-[0.12em] ${accent ? 'bg-linear-to-r from-indigo-400 to-fuchsia-400 bg-clip-text text-transparent' : ''}`}
      >
        {children}
      </m.span>
    </span>
  );
}

/** Tilts a few degrees towards the mouse. */
function Tilt({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  function move(event: PointerEvent) {
    const box = ref.current?.getBoundingClientRect();
    if (!box || event.pointerType !== 'mouse' || !ref.current) return;
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    ref.current.style.transform = `perspective(900px) rotateX(${-y * 6}deg) rotateY(${x * 8}deg)`;
  }

  return (
    <div onPointerMove={move} onPointerLeave={() => ref.current?.style.removeProperty('transform')}>
      <div ref={ref} className="transition-transform duration-200 ease-out">
        {children}
      </div>
    </div>
  );
}

/** One scroll value drives the opening: the name flies to the top bar, then the headline arrives. */
function PinnedIntro() {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const word = useRef<HTMLHeadingElement>(null);
  const logo = useRef<HTMLDivElement>(null);
  /** How far, and how small, the name travels to land on the logo. */
  const flight = useRef({ x: 0, y: 0, scale: 0.1 });
  const { scrollYProgress: p } = useScroll({ target: section, offset: ['start start', 'end end'] });

  useLayoutEffect(() => {
    function measure() {
      if (!word.current || !logo.current || !stage.current) return;
      const target = logo.current.getBoundingClientRect();
      const frame = stage.current.getBoundingClientRect();
      // offsetLeft/Top ignore transforms, so this is where the name rests.
      flight.current = {
        x: target.left + target.width / 2 - frame.left - (word.current.offsetLeft + word.current.offsetWidth / 2),
        y: target.top + target.height / 2 - frame.top - (word.current.offsetTop + word.current.offsetHeight / 2),
        scale: target.width / word.current.offsetWidth,
      };
    }
    measure();
    void document.fonts.ready.then(measure);
    addEventListener('resize', measure);
    return () => removeEventListener('resize', measure);
  }, []);

  const x = useTransform(p, (v) => flight.current.x * phase(v, 0.05, 0.34));
  const y = useTransform(p, (v) => flight.current.y * phase(v, 0.05, 0.34));
  const scale = useTransform(p, (v) => 1 + (flight.current.scale - 1) * phase(v, 0.05, 0.34));
  const wordOpacity = useTransform(p, [0.3, 0.35], [1, 0]);
  const logoOpacity = useTransform(p, [0.3, 0.35], [0, 1]);
  const openingOpacity = useTransform(p, [0.02, 0.16], [1, 0]);
  const openingY = useTransform(p, [0.02, 0.18], [0, 60]);
  const openingEvents = useTransform(p, (v) => (v < 0.12 ? 'auto' : 'none'));
  const storyEvents = useTransform(p, (v) => (v > 0.55 ? 'auto' : 'none'));
  const rest = useTransform(p, [0.55, 0.72], [0, 1]);
  const restY = useTransform(p, [0.55, 0.75], [40, 0]);
  const demoScale = useTransform(p, [0.5, 0.8], [0.9, 1]);
  const ringScale = useTransform(p, [0, 0.6], [0.4, 2.4]);
  const ringOpacity = useTransform(p, [0.02, 0.2, 0.6], [0, 0.4, 0]);

  return (
    <section ref={section} className="relative h-[230svh]">
      <div ref={stage} className="sticky top-0 h-svh overflow-hidden">
        <Aurora />
        <m.div
          aria-hidden
          style={{ scale: ringScale, opacity: ringOpacity }}
          className="absolute top-1/2 left-1/2 -mt-[35vmin] -ml-[35vmin] size-[70vmin] rounded-full border border-white"
        />

        <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <m.div ref={logo} style={{ opacity: logoOpacity }}>
            <Logo />
          </m.div>
          <Link to="/login" className="border-line hover:border-link rounded-lg border px-3 py-1.5 text-sm font-medium">
            Log in
          </Link>
        </header>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <m.h1 ref={word} style={{ x, y, scale, opacity: wordOpacity }} className={`w-max ${WORDMARK}`}>
            <Wordmark />
          </m.h1>
        </div>

        {/* First screen: the demo is one click away before any scrolling. */}
        <m.div
          style={{ opacity: openingOpacity, y: openingY, pointerEvents: openingEvents }}
          className="absolute inset-x-0 bottom-[9svh] px-4 text-center"
        >
          <p className="text-muted font-mono text-xs tracking-[0.25em] uppercase sm:text-sm">
            A virtual software company
          </p>
          <Actions />
          <p aria-hidden className="text-muted mt-6 flex items-center justify-center gap-2 text-xs">
            Scroll <ArrowDown className="size-3 motion-safe:animate-bounce" />
          </p>
        </m.div>

        <m.div
          style={{ pointerEvents: storyEvents }}
          className="absolute inset-0 mx-auto grid max-w-6xl content-center items-center gap-6 px-4 pt-14 lg:grid-cols-2 lg:gap-10"
        >
          <div className="text-center lg:text-left">
            <h2 aria-label={HEADLINE} className="text-3xl font-semibold tracking-tight sm:text-6xl">
              <span aria-hidden>
                {HEADLINE.split(' ').map((text, index) => (
                  <Word key={index} progress={p} index={index}>
                    {text}
                  </Word>
                ))}
              </span>
            </h2>
            <m.p style={{ opacity: rest, y: restY }} className="text-muted mx-auto mt-4 max-w-md sm:text-lg lg:mx-0">
              Fix tickets, get your code reviewed and show recruiters what you can do.
            </m.p>
          </div>
          <m.div style={{ opacity: rest, y: restY, scale: demoScale }} className="min-w-0">
            <Tilt>
              <HeroDemo />
            </Tilt>
          </m.div>
        </m.div>
      </div>
    </section>
  );
}

/** The same content without pinning or movement. */
function StillIntro() {
  return (
    <section className="relative">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Logo />
        <Link to="/login" className="border-line rounded-lg border px-3 py-1.5 text-sm font-medium">
          Log in
        </Link>
      </header>
      <div className="mx-auto max-w-3xl space-y-6 px-4 py-16 text-center">
        <h1 className="text-6xl font-extrabold tracking-tighter">
          <Wordmark />
        </h1>
        <h2 className="text-3xl font-semibold tracking-tight">{HEADLINE}</h2>
        <Actions />
        <HeroDemo />
      </div>
    </section>
  );
}

export function Intro() {
  const still = useReducedMotion();

  return (
    // Always dark: color-scheme switches every color token inside it.
    <div style={{ colorScheme: 'dark' }} className="text-ink bg-[#0b0b12]">
      {still ? <StillIntro /> : <PinnedIntro />}
    </div>
  );
}
