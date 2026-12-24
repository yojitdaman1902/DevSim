// The untouched sample project must fail every ticket, or there would be nothing to fix.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { HELPDESK_FILES, LESSONS } from '@devsim/shared';
import { runLesson, runTests } from '@devsim/shared/testing';

const root = new URL('../../../samples/helpdesk/', import.meta.url);
const files = Object.fromEntries(
  HELPDESK_FILES.map((path) => [path, readFileSync(new URL(path, root), 'utf8')]),
);

for (const key of ['HD-1', 'HD-2', 'HD-3', 'HD-4', 'HD-5', 'HD-6']) {
  test(`${key} has at least one failing test to begin with`, async () => {
    const results = await runTests(key, files);
    assert.ok(results.length > 0);
    assert.ok(results.some((result) => !result.passed));
  });
}

for (const lesson of LESSONS) {
  test(`lesson "${lesson.id}" has tests, and its starter code does not pass them`, async () => {
    const results = await runLesson(lesson.id, lesson.starter);
    assert.ok(results.length > 0);
    assert.ok(results.some((result) => !result.passed));
  });
}
