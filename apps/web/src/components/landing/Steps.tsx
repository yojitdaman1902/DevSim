import { Code2, type LucideIcon, MessagesSquare, Share2, Ticket } from 'lucide-react';

import { Reveal } from '../../motion/Animated';

const steps: [LucideIcon, string, string, string][] = [
  [Ticket, 'text-link', 'Take a ticket', 'Bugs, features and a refactor in a small company codebase, matched to your level.'],
  [Code2, 'text-success', 'Fix it and test it', 'Edit real files in the browser. Never written JavaScript? Ten short lessons come first.'],
  [MessagesSquare, 'text-warning', 'Get it reviewed', 'An AI Tech Lead comments on the exact lines you changed.'],
  [Share2, 'text-danger', 'Show the work', 'Share a passport with your actual code changes. No made-up skill scores.'],
];

/** Each card sticks a little lower than the last, so they pile up as you scroll. */
export function Steps() {
  return (
    <section className="py-20">
      <Reveal>
        <p className="text-muted font-mono text-xs tracking-[0.25em] uppercase">How it works</p>
        <h2 className="mt-3 mb-10 max-w-lg text-3xl font-semibold tracking-tight sm:text-5xl">
          Four steps, <span className="text-link">on repeat.</span>
        </h2>
      </Reveal>
      <ol>
        {steps.map(([Icon, color, title, text], index) => (
          <li key={title} className="sticky pb-6" style={{ top: `${5 + index * 1}rem` }}>
            <div className="border-line bg-surface flex min-h-52 items-center gap-6 rounded-3xl border p-6 shadow-[0_-8px_30px_-12px_rgb(0_0_0/0.25)] sm:gap-10 sm:p-10">
              <span className="text-muted text-5xl font-light tabular-nums italic sm:text-7xl">0{index + 1}</span>
              <div className="min-w-0 flex-1">
                <h3 className="text-xl font-semibold tracking-tight sm:text-3xl">{title}</h3>
                <p className="text-muted mt-2 max-w-md text-sm sm:text-base">{text}</p>
              </div>
              <Icon aria-hidden className={`hidden size-12 sm:block ${color}`} />
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
