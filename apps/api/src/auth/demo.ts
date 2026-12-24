import { randomUUID } from 'node:crypto';

import { HttpError } from '../http/errors.js';
import { prisma } from '../db.js';
import { originalFiles } from '../review/sample.js';

const DAY_MS = 86_400_000;
const MAX_DEMOS_PER_DAY = 200;

/** A throwaway student with one finished ticket and one to try. */
export async function createDemoUser(): Promise<string> {
  await prisma.user.deleteMany({ where: { isDemo: true, createdAt: { lt: new Date(Date.now() - DAY_MS) } } });
  if ((await prisma.user.count({ where: { isDemo: true } })) >= MAX_DEMOS_PER_DAY) {
    throw new HttpError(429, 'The demo is busy. Please create a free account instead.');
  }

  const fixed = (originalFiles.get('src/closeReport.ts') ?? '').replace(
    '  return {',
    "  if (report.status === 'Closed') return report;\n  return {",
  );
  const id = randomUUID();

  const user = await prisma.user.create({
    data: {
      name: 'Demo Student',
      email: `demo-${id}@demo.invalid`,
      passwordHash: 'demo accounts cannot log in with a password',
      isDemo: true,
      profile: { javascript: 'basics', projects: 'some', git: 'basics' },
      memberships: { create: { company: { connect: { slug: 'northwind-labs' } } } },
      tickets: {
        create: [
          { status: 'DONE', ticket: { connect: { key: 'HD-4' } } },
          { status: 'IN_PROGRESS', ticket: { connect: { key: 'HD-2' } } },
        ],
      },
      submissions: {
        create: {
          ticket: { connect: { key: 'HD-4' } },
          files: { 'src/closeReport.ts': fixed },
          results: [
            { name: 'closes an open report with the date', passed: true },
            { name: 'keeps the first closing date', passed: true },
          ],
          failedRuns: 1,
          review: {
            create: {
              source: 'AI',
              verdict: 'APPROVED',
              // A real reply from the reviewer to this exact change, kept as sample data.
              summary:
                "Sample data. The added guard correctly prevents overwriting a closed report's status and closedAt timestamp, fulfilling the bug criteria.",
              comments: [
                {
                  path: 'src/closeReport.ts',
                  line: 4,
                  comment: 'A closed report is returned unchanged, keeping the original closing date.',
                },
              ],
              nextSteps: ['Add a unit test for calling closeReport on an already closed report.'],
            },
          },
        },
      },
    },
    select: { id: true },
  });
  return user.id;
}
