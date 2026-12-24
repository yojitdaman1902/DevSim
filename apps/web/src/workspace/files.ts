import { HELPDESK_FILES } from '@devsim/shared';

// The sample project's real files, bundled into the app as text.
const sources = import.meta.glob<string>('../../../../samples/helpdesk/{README.md,src/*.ts}', {
  query: '?raw',
  import: 'default',
  eager: true,
});

export const originalFiles: Record<string, string> = Object.fromEntries(
  HELPDESK_FILES.map((path) => [path, sources[`../../../../samples/helpdesk/${path}`] ?? '']),
);
