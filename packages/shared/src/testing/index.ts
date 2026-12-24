import { transform } from 'sucrase';

import type { TestResult } from '../submission.js';
import { type Load, type TestCase, TEST_CASES } from './cases.js';
import { LESSON_CASES } from './lessons.js';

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
 * Runs tests against a student's files. This EXECUTES those files, so it must only
 * run in the student's own browser (or a test), never on the server.
 */
async function runCases(cases: TestCase[], files: Record<string, string>): Promise<TestResult[]> {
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

  const results: TestResult[] = [];
  for (const { name, run } of cases) {
    loaded.clear(); // each test starts fresh
    try {
      await run(load);
      results.push({ name, passed: true });
    } catch (error) {
      let message = error instanceof Error ? error.message : String(error);
      if (error instanceof SyntaxError) {
        message = `Syntax error: ${message}. Look for the red underline in the editor.`;
      }
      results.push({ name, passed: false, message: message.slice(0, 300) });
    }
  }
  return results;
}

export const runTests = (ticketKey: string, files: Record<string, string>) =>
  runCases(TEST_CASES[ticketKey] ?? [], files);

export const runLesson = (lessonId: string, code: string) =>
  runCases(LESSON_CASES[lessonId] ?? [], { 'lesson.ts': code });
