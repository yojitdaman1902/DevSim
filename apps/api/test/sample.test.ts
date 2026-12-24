// The untouched sample project must fail every ticket, or there would be nothing to fix.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { HELPDESK_FILES } from '@devsim/shared';
import { runTests } from '@devsim/shared/testing';

const root = new URL('../../../samples/helpdesk/', import.meta.url);
const files = Object.fromEntries(
  HELPDESK_FILES.map((path) => [path, readFileSync(new URL(path, root), 'utf8')]),
);

for (const key of ['HD-1', 'HD-2', 'HD-3', 'HD-4', 'HD-5', 'HD-6']) {
  test(`${key} has at least one failing test to begin with`, () => {
    const results = runTests(key, files);
    assert.ok(results.length > 0);
    assert.ok(results.some((result) => !result.passed));
  });
}
