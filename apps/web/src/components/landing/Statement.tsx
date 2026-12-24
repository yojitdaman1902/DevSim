import { type MotionValue, useReducedMotion, useScroll, useTransform } from 'motion/react';
import * as m from 'motion/react-m';
import { useRef } from 'react';

const WORDS = 'Tutorials teach you the syntax. A job asks you to read strange code, fix what is broken and take feedback.';

function Word({ progress, at, children }: { progress: MotionValue<number>; at: number; children: string }) {
  const amount = useTransform(progress, [at, at + 0.08], [0, 1]);
  const opacity = useTransform(amount, [0, 1], [0.12, 1]);
  const filter = useTransform(amount, (v) => `blur(${(1 - v) * 6}px)`);
  return (
    <m.span style={{ opacity, filter }} className="mr-[0.25em] inline-block">
      {children}
    </m.span>
  );
}

/** The sentence comes into focus word by word as you scroll through it. */
export function Statement() {
  const ref = useRef<HTMLElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const words = WORDS.split(' ');

  return (
    <section ref={ref} className={`bg-ink text-canvas relative ${still ? 'py-24' : 'h-[200svh]'}`}>
      <div className={still ? '' : 'sticky top-0 flex h-svh items-center'}>
        <p aria-label={WORDS} className="mx-auto max-w-5xl px-5 text-3xl leading-snug font-bold tracking-tight sm:text-5xl">
          {still ? (
            WORDS
          ) : (
            <span aria-hidden>
              {words.map((word, index) => (
                <Word key={index} progress={scrollYProgress} at={(index / words.length) * 0.85}>
                  {word}
                </Word>
              ))}
            </span>
          )}
        </p>
      </div>
    </section>
  );
}
