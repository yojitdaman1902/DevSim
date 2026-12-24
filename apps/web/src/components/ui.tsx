import * as m from 'motion/react-m';
import type { ReactNode } from 'react';

import { CountUp, Decode } from '../motion/effects';
import { BranchGraph } from './BranchGraph';

export interface Stat {
  label: string;
  value: number;
  total?: number;
}

/** The dark panel at the top of every page: where you are, and the numbers that matter. */
export function PageHeader({
  path,
  title,
  children,
  stats,
  extra,
}: {
  path: string;
  title: string;
  children?: ReactNode;
  stats?: Stat[];
  /** Controls or progress shown under the title. */
  extra?: ReactNode;
}) {
  return (
    // color-scheme dark: every color token inside the panel switches to its dark value.
    <m.header
      style={{ colorScheme: 'dark' }}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="text-ink relative isolate mb-5 overflow-hidden rounded-3xl bg-[#2a1130] p-6 shadow-xl shadow-black/15 sm:p-8"
    >
      <BranchGraph className="text-link/20 absolute top-0 right-0 -z-10 h-3/5 w-1/2 mask-[linear-gradient(to_left,black_30%,transparent)]" />
      <p className="text-link font-mono text-xs">{path}</p>
      <div className="mt-2 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <h1 className="text-3xl font-semibold text-balance sm:text-4xl">
            <Decode key={title} text={title} />
          </h1>
          {children && <div className="text-muted mt-2 max-w-prose text-sm">{children}</div>}
        </div>
        {stats && (
          <dl className="flex shrink-0 flex-wrap gap-x-6 gap-y-3 sm:gap-x-8">
            {stats.map((stat) => (
              <div key={stat.label} className="lg:text-right">
                <dt className="text-muted text-[10px] font-semibold tracking-wider uppercase">{stat.label}</dt>
                <dd className="mt-1 font-serif text-3xl font-semibold">
                  <CountUp value={stat.value} />
                  {stat.total !== undefined && <span className="text-muted text-base">/{stat.total}</span>}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>
      {extra && <div className="mt-6">{extra}</div>}
    </m.header>
  );
}

export function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="spot border-line bg-surface h-full rounded-3xl border p-6">
      <h2 className="text-muted mb-3 font-sans text-xs font-semibold tracking-wider uppercase">{title}</h2>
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
          className="h-full origin-left rounded-full bg-[#c56bbd]"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: total ? value / total : 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        />
      </div>
    </div>
  );
}
