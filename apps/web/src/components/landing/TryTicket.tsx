import { Check, X } from 'lucide-react';
import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import { useState } from 'react';

const TESTS = ['closes an open report with the date', 'keeps the first closing date'];

// What the two real tests of HD-4 do with each line.
const CHOICES = [
  { line: "if (report.status === 'Open') return report;", passes: [false, false] },
  { line: "if (report.status === 'Closed') return report;", passes: [true, true] },
  { line: 'report.closedAt = now.toISOString();', passes: [true, false] },
];

/** A real ticket, fixable on the spot. */
export function TryTicket() {
  const [picked, setPicked] = useState<number>();
  const choice = picked === undefined ? undefined : CHOICES[picked];
  const solved = choice?.passes.every(Boolean);

  return (
    <div className="bg-surface border-line overflow-hidden rounded-2xl border text-left shadow-2xl">
      <div className="border-line border-b p-4">
        <p className="text-muted font-mono text-xs">HD-4 · Bug · try it now</p>
        <p className="mt-1 font-semibold">Closing a closed report changes its date. Which line fixes it?</p>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[11px] leading-6 sm:text-xs sm:leading-7">
        {'function closeReport(report, now) {\n'}
        <span className={`block rounded px-2 ${choice ? (solved ? 'bg-mint' : 'bg-blush') : 'bg-line'}`}>
          {choice?.line ?? '// pick the missing line below'}
        </span>
        {"  return { ...report, status: 'Closed', closedAt: now };\n}"}
      </pre>
      <div className="border-line space-y-2 border-t p-3">
        {CHOICES.map((item, index) => (
          <m.button
            key={item.line}
            type="button"
            aria-pressed={picked === index}
            onClick={() => setPicked(index)}
            whileHover={{ x: 4 }}
            whileTap={{ scale: 0.98 }}
            className="border-line aria-pressed:border-accent aria-pressed:bg-canvas block w-full rounded-lg border px-3 py-2 text-left font-mono text-[11px] sm:text-xs"
          >
            {item.line}
          </m.button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        {choice && (
          <m.ul
            key={picked}
            role="status"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="border-line space-y-1.5 overflow-hidden border-t px-4 text-sm"
          >
            {TESTS.map((name, index) => (
              <m.li
                key={name}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + index * 0.3 }}
                className={`flex items-center gap-2 first:pt-3 last:pb-3 ${choice.passes[index] ? 'text-success' : 'text-danger'}`}
              >
                {choice.passes[index] ? <Check aria-hidden className="size-4" /> : <X aria-hidden className="size-4" />}
                {choice.passes[index] ? 'Pass' : 'Fail'}: {name}
              </m.li>
            ))}
          </m.ul>
        )}
      </AnimatePresence>
      {solved && (
        <m.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="bg-success text-canvas px-4 py-2.5 text-center text-sm font-semibold"
        >
          Shipped. The real tickets have a whole codebase around them.
        </m.p>
      )}
    </div>
  );
}
