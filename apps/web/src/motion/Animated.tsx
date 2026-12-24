import { LazyMotion, MotionConfig, useScroll, useTransform } from 'motion/react';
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

/** A heading whose words rise and come into focus one after another. */
export function WordReveal({ text }: { text: string }) {
  return (
    <>
      {/* Screen readers get the sentence in one piece. */}
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {text.split(' ').map((word, index) => (
          <m.span
            key={index}
            className="mr-[0.25em] inline-block"
            initial={{ opacity: 0, y: '0.5em', filter: 'blur(10px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 0.45, delay: Math.min(index, 10) * 0.06 }}
          >
            {word}
          </m.span>
        ))}
      </span>
    </>
  );
}

/** A thin line showing how far down the page you are. */
export function ScrollProgress() {
  const { scrollY, scrollYProgress } = useScroll();
  // Hidden until scrolled: a page that does not scroll would otherwise show a full line.
  const opacity = useTransform(scrollY, [0, 20], [0, 1]);
  return (
    <m.div
      aria-hidden
      style={{ scaleX: scrollYProgress, opacity }}
      className="bg-accent fixed inset-x-0 top-0 z-50 h-1 origin-left"
    />
  );
}
