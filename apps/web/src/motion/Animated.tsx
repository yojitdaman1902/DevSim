import { LazyMotion, MotionConfig } from 'motion/react';
import * as m from 'motion/react-m';
import type { ReactNode } from 'react';

const loadFeatures = () => import('./features').then((module) => module.default);

/** Loads the animation features once, and respects "reduce motion" everywhere. */
export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={loadFeatures} strict>
      <MotionConfig reducedMotion="user" transition={{ duration: 0.25, ease: 'easeOut' }}>
        {children}
      </MotionConfig>
    </LazyMotion>
  );
}

const hidden = { opacity: 0, y: 14, filter: 'blur(8px)' };
const shown = { opacity: 1, y: 0, filter: 'blur(0px)' };

/** Fades in, in turn: give each item in a list its position. */
export function FadeIn({ children, index = 0, className }: { children: ReactNode; index?: number; className?: string }) {
  return (
    <m.div
      className={className}
      initial={hidden}
      animate={shown}
      // Capped, so the end of a long list does not keep people waiting.
      transition={{ delay: Math.min(index, 8) * 0.05 }}
    >
      {children}
    </m.div>
  );
}

/** Fades in when scrolled into view. */
export function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <m.div className={className} initial={hidden} whileInView={shown} viewport={{ once: true, margin: '-60px' }}>
      {children}
    </m.div>
  );
}

export function TypingDots({ label }: { label: string }) {
  return (
    <p role="status" className="text-muted flex items-center gap-2 text-sm">
      <span aria-hidden className="flex gap-1">
        {[0, 1, 2].map((dot) => (
          <span key={dot} className="bg-link size-1.5 rounded-full motion-safe:animate-bounce" style={{ animationDelay: `${dot * 0.12}s` }} />
        ))}
      </span>
      {label}
    </p>
  );
}
