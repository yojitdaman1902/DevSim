import assert from 'node:assert/strict';
import { test } from 'node:test';

import { type ReviewRequest, reviewWithAI, reviewWithRules } from '../src/review/reviewer.js';
import { importedBy } from '../src/review/sample.js';

const request = (submitted: string): ReviewRequest => ({
  ticket: { title: 't', description: 'd', criteria: [] },
  files: [{ path: 'src/a.ts', original: 'const a = 1;', submitted }],
});

const answer = (content: unknown, status = 200) =>
  (async () =>
    new Response(JSON.stringify({ choices: [{ message: { content: JSON.stringify(content) } }] }), {
      status,
    })) as typeof fetch;

const ai = (send: typeof fetch) => reviewWithAI(request('const a = 2;'), { apiKey: 'k', model: 'm', send });

test('rules approve clean code and flag new problems by line', () => {
  assert.equal(reviewWithRules(request('const a = 2;')).verdict, 'APPROVED');
  const flagged = reviewWithRules(request('const a = 1;\nconsole.log(a);'));
  assert.equal(flagged.verdict, 'CHANGES_REQUESTED');
  assert.deepEqual(flagged.comments.map((c) => c.line), [2]);
});

test('an AI answer is validated and impossible comments are dropped', async () => {
  const comment = { path: 'src/a.ts', line: 1, comment: 'Name it better' };
  const result = await ai(
    answer({ verdict: 'APPROVED', summary: 's', nextSteps: [], comments: [comment, { ...comment, line: 99 }] }),
  );
  assert.equal(result.source, 'AI');
  assert.deepEqual(result.comments, [comment]);
});

test('a refused or malformed AI answer is an error, so rules can take over', async () => {
  await assert.rejects(ai(answer({}, 429)));
  await assert.rejects(ai(answer({ verdict: 'MAYBE' })));
});

test('the reviewer is given the types a changed file imports', () => {
  const submitted = "import type { Report } from './report';";
  assert.deepEqual(importedBy([{ path: 'src/closeReport.ts', submitted }]).map((f) => f.path), ['src/report.ts']);
});
