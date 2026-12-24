import { Check, X } from 'lucide-react';
import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import { useState } from 'react';

import { Reveal } from '../../motion/Animated';
import { DemoButton } from '../DemoButton';
import { Doodle, Underline } from './Doodles';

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
    <section id="try" className="bg-butter relative scroll-mt-20 overflow-hidden px-4 py-24">
      <Doodle name="bug" className="absolute top-10 right-[10%] w-20 rotate-12" />
      <Doodle name="arrow" className="absolute top-44 left-[6%] hidden w-20 lg:block" />
      <div className="mx-auto max-w-3xl">
        <Reveal>
          <p className="font-mono text-xs font-semibold">HD-4 · Bug · try it now</p>
          <h2 className="mt-3 text-4xl font-medium sm:text-6xl">
            Closing a closed report <em>changes the date.</em> <Underline>Fix it.</Underline>
          </h2>
        </Reveal>

        <Reveal className="bg-surface mt-10 overflow-hidden rounded-3xl shadow-2xl">
          <pre className="overflow-x-auto p-5 font-mono text-xs leading-7 sm:text-sm">
            {'function closeReport(report, now) {\n'}
            <span className={`block rounded px-2 ${choice ? (solved ? 'bg-mint' : 'bg-blush') : 'bg-line'}`}>
              {choice?.line ?? '// pick the missing line below'}
            </span>
            {"  return { ...report, status: 'Closed', closedAt: now };\n}"}
          </pre>
          <div className="border-line space-y-2 border-t p-4">
            {CHOICES.map((item, index) => (
              <m.button
                key={item.line}
                type="button"
                aria-pressed={picked === index}
                onClick={() => setPicked(index)}
                whileHover={{ x: 6 }}
                whileTap={{ scale: 0.98 }}
                className="border-line aria-pressed:border-accent aria-pressed:bg-canvas block w-full rounded-xl border-2 px-4 py-3 text-left font-mono text-xs sm:text-sm"
              >
                {item.line}
              </m.button>
            ))}
          </div>
          <AnimatePresence mode="wait">
            {choice && (
              <m.div
                key={picked}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
                role="status"
              >
                <ul className="border-line space-y-2 border-t p-5 text-sm">
                  {TESTS.map((name, index) => (
                    <m.li
                      key={name}
                      initial={{ opacity: 0, x: -16 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.25 + index * 0.35 }}
                      className={`flex items-center gap-2 ${choice.passes[index] ? 'text-success' : 'text-danger'}`}
                    >
                      {choice.passes[index] ? <Check aria-hidden className="size-4" /> : <X aria-hidden className="size-4" />}
                      <span>
                        {choice.passes[index] ? 'Pass' : 'Fail'}: {name}
                      </span>
                    </m.li>
                  ))}
                </ul>
              </m.div>
            )}
          </AnimatePresence>
        </Reveal>

        {solved && (
          <m.div
            initial={{ scale: 0, rotate: -30 }}
            animate={{ scale: 1, rotate: -4 }}
            transition={{ type: 'spring', stiffness: 220, damping: 12, delay: 0.9 }}
            className="mt-8 flex flex-col items-center gap-4 text-center"
          >
            <p className="text-success border-success rounded-xl border-4 px-6 py-1 font-serif text-4xl font-black uppercase">
              Shipped!
            </p>
            <p className="font-semibold">That was one ticket. The real ones have a whole codebase around them.</p>
            <DemoButton />
          </m.div>
        )}
      </div>
    </section>
  );
}
