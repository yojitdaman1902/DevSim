import { readFileSync } from 'node:fs';

import { HELPDESK_FILES } from '@devsim/shared';

// The untouched project, to show the reviewer what the student changed.
const root = new URL('../../../../samples/helpdesk/', import.meta.url);

export const originalFiles = new Map<string, string>(
  HELPDESK_FILES.map((path) => [path, readFileSync(new URL(path, root), 'utf8')]),
);
