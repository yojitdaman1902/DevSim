import * as m from 'motion/react-m';
import type { ReactNode } from 'react';

import { WordReveal } from '../motion/Animated';

export function PageHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <header className="mb-6">
      <h1 className="text-3xl font-semibold tracking-tight">
        {/* The key replays the animation when the title changes. */}
        <WordReveal key={title} text={title} />
      </h1>
      {children && <p className="text-muted mt-1 max-w-prose text-sm">{children}</p>}
    </header>
  );
}

export function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="spot border-line bg-surface h-full rounded-2xl border p-5">
      <h2 className="text-muted mb-2 font-sans text-xs font-semibold tracking-wider uppercase">{title}</h2>
      {children}
    </section>
  );
}

export function ProgressBar({ label, value, total }: { label: string; value: number; total: number }) {
  return (
    <div>
      <div className="mb-1.5 flex justify-between text-sm">
        <span>{label}</span>
        <span className="text-muted tabular-nums">
          {value} of {total}
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={total}
        className="bg-line h-2 overflow-hidden rounded-full"
      >
        <m.div
          className="bg-accent h-full origin-left rounded-full"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: total ? value / total : 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
        />
      </div>
    </div>
  );
}
