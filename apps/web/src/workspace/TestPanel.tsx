import type { TestResult } from '@devsim/shared';
import { CircleCheck } from 'lucide-react';

import { FadeIn } from '../motion/Animated';

export function TestPanel({ results, error }: { results: TestResult[] | undefined; error: string }) {
  if (!results && !error) return null;

  return (
    <section aria-label="Test results" aria-live="polite" className="border-line bg-surface max-h-56 overflow-y-auto border-t p-3 text-xs">
      {error && <p className="text-danger">{error}</p>}
      {results && (
        <>
          <p className="mb-2 flex items-center gap-2 font-medium">
            {results.every((result) => result.passed) && <CircleCheck aria-hidden className="pop text-success size-5" />}
            {results.filter((result) => result.passed).length} of {results.length} tests passed
          </p>
          <ul className="space-y-1">
            {results.map((result, index) => (
              <li key={result.name}>
                <FadeIn index={index}>
                <span className={result.passed ? 'text-success' : 'text-danger'}>{result.passed ? 'Pass' : 'Fail'}</span>{' '}
                {result.name}
                {result.message && <p className="text-muted pl-9 font-mono">{result.message}</p>}
                </FadeIn>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
