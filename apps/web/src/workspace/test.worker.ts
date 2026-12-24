// Runs the student's code on a separate thread, away from the page.
import { runTests } from '@devsim/shared/testing';

self.onmessage = (event: MessageEvent<{ ticketKey: string; files: Record<string, string> }>) => {
  self.postMessage(runTests(event.data.ticketKey, event.data.files));
};
