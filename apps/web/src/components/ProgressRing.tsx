import * as m from 'motion/react-m';

export function ProgressRing({ value, total, label }: { value: number; total: number; label: string }) {
  const share = total ? value / total : 0;

  return (
    <div role="img" aria-label={`${value} of ${total} ${label}`} className="relative size-32 shrink-0">
      <svg viewBox="0 0 120 120" aria-hidden className="size-full -rotate-90">
        <circle cx="60" cy="60" r="52" fill="none" strokeWidth="10" className="stroke-line" />
        <m.circle
          cx="60"
          cy="60"
          r="52"
          fill="none"
          strokeWidth="10"
          strokeLinecap="round"
          className="stroke-accent"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: share, opacity: share ? 1 : 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        />
      </svg>
      <div aria-hidden className="absolute inset-0 grid place-content-center text-center">
        <p className="text-3xl font-semibold tabular-nums">{value}</p>
        <p className="text-muted text-xs">of {total}</p>
      </div>
    </div>
  );
}
