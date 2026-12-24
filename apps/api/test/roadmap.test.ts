import assert from 'node:assert/strict';
import { test } from 'node:test';

import { buildRoadmap, type Profile, startingLevel } from '@devsim/shared';

const profile = (javascript: Profile['javascript'], projects: Profile['projects']): Profile => ({
  javascript,
  projects,
  git: 'never',
});
const next = (p: Profile, done: { key: string; failedRuns: number }[] = []) =>
  buildRoadmap(p, done).steps.find((step) => step.state === 'next')?.key;

test('answers decide the starting level', () => {
  assert.equal(startingLevel(profile('none', 'several')), 'Training');
  assert.equal(startingLevel(profile('basics', 'several')), 'Starter');
  assert.equal(startingLevel(profile('comfortable', 'none')), 'Starter');
  assert.equal(startingLevel(profile('comfortable', 'some')), 'Junior');
  assert.equal(startingLevel(profile('typescript', 'some')), 'Confident');
});

test('each level starts on a different ticket', () => {
  assert.equal(next(profile('basics', 'none')), 'HD-1');
  assert.equal(next(profile('comfortable', 'some')), 'HD-3');
  assert.equal(next(profile('typescript', 'some')), 'HD-2');
});

test('a first-try pass moves up, repeated failures move down', () => {
  const starter = profile('basics', 'none');
  assert.equal(next(starter, [{ key: 'HD-1', failedRuns: 0 }]), 'HD-3');
  assert.equal(next(starter, [{ key: 'HD-1', failedRuns: 1 }]), 'HD-4');
  const junior = profile('comfortable', 'some');
  assert.equal(next(junior, [{ key: 'HD-3', failedRuns: 5 }]), 'HD-1');
});

test('finishing everything leaves no next ticket', () => {
  const all = ['HD-1', 'HD-2', 'HD-3', 'HD-4', 'HD-5', 'HD-6'].map((key) => ({ key, failedRuns: 1 }));
  assert.equal(next(profile('basics', 'none'), all), undefined);
});
