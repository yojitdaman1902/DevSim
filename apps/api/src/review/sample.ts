import { readFileSync } from 'node:fs';

import { HELPDESK_FILES } from '@devsim/shared';

// The untouched project, to show the reviewer what the student changed.
const root = new URL('../../../../samples/helpdesk/', import.meta.url);

export const originalFiles = new Map<string, string>(
  HELPDESK_FILES.map((path) => [path, readFileSync(new URL(path, root), 'utf8')]),
);

/** The untouched files that the given files import with a relative path. */
export function importedBy(files: { path: string; submitted: string }[]) {
  const changed = new Set(files.map((file) => file.path));
  const wanted = new Set(
    files.flatMap((file) =>
      [...file.submitted.matchAll(/from\s+['"]\.\/([\w-]+)['"]/g)].map((match) => `src/${match[1]}.ts`),
    ),
  );
  return [...wanted].flatMap((path) => {
    const code = originalFiles.get(path);
    return code === undefined || changed.has(path) ? [] : [{ path, code }];
  });
}
