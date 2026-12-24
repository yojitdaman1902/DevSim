import * as m from 'motion/react-m';

// Original line sketches. Each one draws itself when it scrolls into view.
const shapes = {
  bug: 'M20 22c0-9 24-9 24 0v14c0 16-24 16-24 0zM32 20v32M24 14l-6-8M40 14l6-8M20 28H6M44 28h14M20 40L8 48M44 40l12 8',
  mug: 'M12 22h32v24c0 12-32 12-32 0zM44 28c14 0 14 18 0 18M20 14c-4-4 4-6 0-10M32 14c-4-4 4-6 0-10',
  terminal: 'M6 10h52v44H6zM6 20h52M14 30l9 7-9 7M28 46h16',
  plane: 'M4 30L60 6 46 56 30 40zM30 40L60 6M30 40l-2 16 10-9',
  spark: 'M32 4v16M32 44v16M4 32h16M44 32h16M13 13l10 10M41 41l10 10M51 13L41 23M23 41L13 51',
  arrow: 'M6 10c30-6 52 12 44 44M38 46l12 10 6-16',
};

export function Doodle({ name, className = '' }: { name: keyof typeof shapes; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 64 64" className={`pointer-events-none ${className}`}>
      <m.path
        d={shapes[name]}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0, opacity: 0 }}
        whileInView={{ pathLength: 1, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.4, delay: 0.3, ease: 'easeInOut' }}
      />
    </svg>
  );
}

/** A hand-drawn double stroke under one word. */
export function Underline({ children }: { children: string }) {
  return (
    <span className="relative inline-block">
      {children}
      <svg aria-hidden viewBox="0 0 200 14" preserveAspectRatio="none" className="text-accent absolute -bottom-[0.08em] left-0 h-[0.2em] w-full">
        <m.path
          d="M3 10C44 4 104 2 197 6M38 12c34-4 72-5 112-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, delay: 0.6 }}
        />
      </svg>
    </span>
  );
}
