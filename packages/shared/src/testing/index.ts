import { transform } from 'sucrase';

import type { TestResult } from '../submission.js';
import { type Load, TEST_CASES } from './cases.js';

/** Turns `./report` imported from `src/a.ts` into `src/report`. */
function resolve(from: string, request: string): string {
  const parts = from.split('/').slice(0, -1);
  for (const part of request.split('/')) {
    if (part === '..') parts.pop();
    else if (part !== '.') parts.push(part);
  }
  return parts.join('/');
}

/**
 * Runs a ticket's tests against the student's files. This EXECUTES those files, so it
 * must only run in the student's own browser (or a test), never on the server.
 */
export function runTests(ticketKey: string, files: Record<string, string>): TestResult[] {
  const loaded = new Map<string, { exports: ReturnType<Load> }>();

  const load: Load = (path) => {
    const cached = loaded.get(path);
    if (cached) return cached.exports;

    const source = files[`${path}.ts`];
    if (source === undefined) {
      throw new Error(`Cannot find ${path}.ts`);
    }
    const { code } = transform(source, { transforms: ['typescript', 'imports'] });
    const module = { exports: {} };
    loaded.set(path, module);
    new Function('exports', 'require', 'module', code)(
      module.exports,
      (request: string) => load(resolve(path, request)),
      module,
    );
    return module.exports;
  };

  return (TEST_CASES[ticketKey] ?? []).map(({ name, run }) => {
    loaded.clear(); // each test starts fresh
    try {
      run(load);
      return { name, passed: true };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      return { name, passed: false, message: message.slice(0, 300) };
    }
  });
}
