import { animate, useReducedMotion } from 'motion/react';
import * as m from 'motion/react-m';
import { type ReactNode, useEffect, useRef, useState } from 'react';

const ease = [0.22, 1, 0.36, 1] as const;

/** Children wrapped in <Rise> appear one after another. */
export function Stagger({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <m.div className={className} initial="hidden" animate="shown" variants={{ shown: { transition: { staggerChildren: 0.07 } } }}>
      {children}
    </m.div>
  );
}

export function Rise({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <m.div
      className={className}
      variants={{
        hidden: { opacity: 0, y: 18, filter: 'blur(6px)' },
        shown: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.5, ease } },
      }}
    >
      {children}
    </m.div>
  );
}

/** A number that counts up to its value. */
export function CountUp({ value }: { value: number }) {
  const still = useReducedMotion();
  const node = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (still) return;
    const controls = animate(0, value, {
      duration: 1,
      ease,
      onUpdate: (latest) => {
        if (node.current) node.current.textContent = String(Math.round(latest));
      },
    });
    return () => controls.stop();
  }, [value, still]);

  return (
    <span className="tabular-nums">
      <span className="sr-only">{value}</span>
      <span ref={node} aria-hidden>
        {value}
      </span>
    </span>
  );
}

/** A tick that draws itself. */
export function CheckDraw({ className = 'size-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className={className}>
      <m.path
        d="M4.5 12.5l5 5L19.5 6.5"
        stroke="currentColor"
        strokeWidth={2.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.35, ease }}
      />
    </svg>
  );
}

const GLYPHS = 'abcdefghijklmnopqrstuvwxyz0123456789#%&/<>_';

/** Text that settles out of random characters, like a terminal. */
export function Decode({ text }: { text: string }) {
  const still = useReducedMotion();
  const [shown, setShown] = useState(text.length);
  const [, setTick] = useState(0);

  useEffect(() => {
    if (still) return;
    let step = 0;
    const timer = setInterval(() => {
      step += 1;
      setShown(Math.floor(step / 2));
      setTick(step);
      if (step / 2 >= text.length) clearInterval(timer);
    }, 24);
    return () => clearInterval(timer);
  }, [text, still]);

  const scrambled = text
    .split('')
    // A different character on each render, until this position has settled.
    .map((char, index) => (char === ' ' || index < shown ? char : GLYPHS[(index * 7 + shown * 13) % GLYPHS.length]))
    .join('');

  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden>{scrambled}</span>
    </>
  );
}
