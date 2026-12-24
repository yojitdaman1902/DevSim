// Runs the student's code on a separate thread, away from the page.
import { runLesson, runTests } from '@devsim/shared/testing';

export type TestJob = { ticketKey: string; files: Record<string, string> } | { lessonId: string; code: string };

self.onmessage = async (event: MessageEvent<TestJob>) => {
  const job = event.data;
  self.postMessage(
    'lessonId' in job ? await runLesson(job.lessonId, job.code) : await runTests(job.ticketKey, job.files),
  );
};
