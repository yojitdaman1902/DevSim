import { APP_NAME } from '@devsim/shared';
import { useScroll, useTransform } from 'motion/react';
import * as m from 'motion/react-m';
import { type ReactNode, type RefObject, useRef } from 'react';
import { Link } from 'react-router';

import { FadeIn, WordReveal } from '../../motion/Animated';
import { DemoButton } from '../DemoButton';
import { Doodle, Underline } from './Doodles';

/** A sticky note you can pick up and move around. */
function Note({ area, className, rotate, delay, children }: {
  area: RefObject<HTMLElement | null>;
  className: string;
  rotate: number;
  delay: number;
  children: ReactNode;
}) {
  return (
    <m.div
      drag
      dragConstraints={area}
      dragElastic={0.2}
      initial={{ opacity: 0, scale: 0.6, rotate: rotate * 3 }}
      animate={{ opacity: 1, scale: 1, rotate }}
      transition={{ type: 'spring', stiffness: 180, damping: 14, delay }}
      whileHover={{ scale: 1.04, rotate: 0 }}
      whileDrag={{ scale: 1.1, rotate: -rotate, zIndex: 30 }}
      className={`text-ink absolute z-10 hidden w-52 cursor-grab touch-none rounded-2xl p-4 text-left text-sm shadow-xl select-none active:cursor-grabbing lg:block ${className}`}
    >
      {children}
    </m.div>
  );
}

export function Hero() {
  const section = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end start'] });
  const wordY = useTransform(scrollYProgress, [0, 1], [0, 140]);
  const wordScale = useTransform(scrollYProgress, [0, 1], [1, 0.7]);
  const notesY = useTransform(scrollYProgress, [0, 1], [0, -90]);

  return (
    <section ref={section} className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden px-4 pt-24 pb-12 text-center">
      <Doodle name="terminal" className="text-muted absolute top-28 left-[6%] hidden w-20 -rotate-6 md:block" />
      <Doodle name="mug" className="text-muted absolute top-32 right-[8%] hidden w-16 rotate-6 md:block" />
      <Doodle name="spark" className="text-accent absolute top-[24%] left-[18%] hidden w-9 md:block" />
      <Doodle name="bug" className="text-muted absolute bottom-8 left-[28%] hidden w-14 -rotate-12 md:block" />

      <m.div style={{ y: notesY }} className="pointer-events-none absolute inset-0 [&>*]:pointer-events-auto">
        <Note area={section} rotate={-6} delay={0.7} className="bg-blush bottom-24 left-[5%]">
          <p className="font-mono text-xs">HD-2 · Bug</p>
          <p className="mt-1 font-serif text-lg leading-tight font-semibold">Urgent reports are listed last</p>
        </Note>
        <Note area={section} rotate={5} delay={0.85} className="bg-mint right-[5%] bottom-32">
          <p className="font-semibold">Maya · Tech Lead</p>
          <p className="mt-1">Nice fix. One small thing on line 4 before we ship it.</p>
        </Note>
        <Note area={section} rotate={4} delay={1} className="bg-butter right-[14%] bottom-4 w-44">
          <p className="font-mono text-xs">Drag me around</p>
          <p className="mt-1 font-serif text-lg leading-tight font-semibold">2 of 2 tests passed ✓</p>
        </Note>
      </m.div>

      <p className="text-muted text-xs font-semibold tracking-[0.3em] uppercase">A virtual software company for students</p>
      <h1 className="mt-4 max-w-4xl text-5xl leading-[1.02] font-medium text-balance sm:text-7xl">
        <WordReveal text="Practise the job" />{' '}
        <FadeIn index={5} className="inline-block">
          <em className="text-link">
            <Underline>before</Underline>
          </em>{' '}
          you get it.
        </FadeIn>
      </h1>

      <m.p
        aria-hidden
        style={{ y: wordY, scale: wordScale }}
        className="text-accent my-2 font-serif text-[25vw] leading-[0.95] font-black tracking-tighter select-none lg:text-[17rem]"
      >
        {APP_NAME}.
      </m.p>

      <FadeIn index={8} className="relative z-20">
        <DemoButton />
        <p className="mt-3 text-sm">
          or{' '}
          <Link to="/register" className="text-link font-semibold underline underline-offset-4">
            create a free account
          </Link>
        </p>
      </FadeIn>
    </section>
  );
}
