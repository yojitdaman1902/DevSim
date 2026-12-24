import { Check, X } from 'lucide-react';
import { useEffect, useState } from 'react';

const FIX = "if (report.status === 'Closed') return report;";
// Frames: show the failing test, type the fix, show the pass, start over.
const TYPING_STARTS = 12;
const PASSES = TYPING_STARTS + FIX.length + 6;
const LAST = PASSES + 40;

/** A looping preview of fixing a ticket. It is an illustration, not a live editor. */
export function HeroDemo() {
  const [still] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    if (still) return;
    const timer = setInterval(() => setFrame((n) => (n >= LAST ? 0 : n + 1)), 70);
    return () => clearInterval(timer);
  }, [still]);

  const typed = still ? FIX : FIX.slice(0, Math.max(0, frame - TYPING_STARTS));
  const passed = still || frame >= PASSES;

  return (
    <figure className="border-line bg-surface text-ink overflow-hidden rounded-2xl border text-left shadow-2xl shadow-indigo-950/50">
      <figcaption className="sr-only">
        Example: a test fails, one line of code is added, and the test passes.
      </figcaption>
      <div aria-hidden>
        <div className="border-line flex items-center gap-2 border-b px-4 py-3">
          <span className="bg-danger size-2.5 rounded-full" />
          <span className="bg-warning size-2.5 rounded-full" />
          <span className="bg-success size-2.5 rounded-full" />
          <span className="text-muted ml-2 font-mono text-xs">HD-4 · closeReport.ts</span>
        </div>
        <pre className="overflow-x-auto p-4 font-mono text-[10px] leading-6 sm:text-sm sm:leading-7">
          <span className="text-link">export function</span> closeReport(report) {'{'}
          {'\n'}
          <span className="bg-success/10 text-success block min-h-6 sm:min-h-7">
            {'  '}
            {typed}
            {!passed && <span className="animate-pulse">▍</span>}
          </span>
          {'  '}
          <span className="text-link">return</span> {"{ ...report, status: 'Closed' };"}
          {'\n'}
          {'}'}
        </pre>
        <div className={`border-line flex items-center gap-2 border-t px-4 py-3 text-sm ${passed ? 'text-success' : 'text-danger'}`}>
          {passed ? <Check className="pop size-4" /> : <X className="size-4" />}
          {passed ? '2 of 2 tests passed' : '1 test failing: keeps the first closing date'}
        </div>
      </div>
    </figure>
  );
}
