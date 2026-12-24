/** Loads a file of the student's project, for example `load('src/dates')`. */
export type Load = (path: string) => Record<string, (...args: never[]) => unknown>;

export interface TestCase {
  name: string;
  run: (load: Load) => void | Promise<void>;
}

export function equal(actual: unknown, expected: unknown): void {
  const [a, b] = [JSON.stringify(actual), JSON.stringify(expected)];
  if (a !== b) {
    throw new Error(`Expected ${b}, got ${a}`);
  }
}

/** Calls a function the student's file should export. */
export function call(load: Load, path: string, name: string, ...args: unknown[]): unknown {
  const fn = load(path)[name];
  if (typeof fn !== 'function') {
    throw new Error(`${path}.ts should export a function called ${name}`);
  }
  return fn(...(args as never[]));
}

interface Item {
  id: number;
  title: string;
  priority: string;
  status: string;
  createdAt: string;
  closedAt?: string;
}

function report(id: number, extra: Partial<Item> = {}): Item {
  const createdAt = '2026-03-05T09:30:00.000Z';
  return { id, title: `Report ${id}`, priority: 'Low', status: 'Open', createdAt, ...extra };
}

const ids = (value: unknown) => (value as Item[]).map((item) => item.id);

const create = (load: Load, title: string) =>
  call(load, 'src/createReport', 'createReport', 1, title, 'Low') as Item;

function refuses(load: Load, title: string): void {
  try {
    create(load, title);
  } catch (error) {
    if (error instanceof Error && error.message) return;
  }
  throw new Error(`Expected an Error with a message for the title ${JSON.stringify(title)}`);
}

const search = (load: Load, query: string) => {
  const all = [report(1, { title: 'Printer jammed' }), report(2, { title: 'Wi-Fi down' })];
  return ids(call(load, 'src/findReports', 'searchByTitle', all, query));
};

const filter = (load: Load, ...args: string[]) => {
  const all = [report(1), report(2, { status: 'Closed' })];
  return ids(call(load, 'src/findReports', 'filterByStatus', all, ...args));
};

const page = (load: Load, number: number) => {
  const all = [1, 2, 3, 4, 5].map((id) => report(id));
  return ids(call(load, 'src/pages', 'pageOf', all, number, 2));
};

export const TEST_CASES: Record<string, TestCase[]> = {
  'HD-1': [
    { name: 'refuses an empty title', run: (load) => refuses(load, '') },
    { name: 'refuses a title of only spaces', run: (load) => refuses(load, '   ') },
    { name: 'removes spaces around a title', run: (load) => equal(create(load, '  VPN ').title, 'VPN') },
    { name: 'accepts a valid title', run: (load) => equal(create(load, 'VPN').status, 'Open') },
  ],
  'HD-2': [
    {
      name: 'orders Urgent, High, Medium, Low',
      run: (load) => {
        const all = ['Low', 'Urgent', 'Medium', 'High'].map((priority, i) => report(i, { priority }));
        equal(ids(call(load, 'src/sortReports', 'sortReports', all)), [1, 3, 2, 0]);
      },
    },
    {
      name: 'shows the newest first when priority is equal',
      run: (load) => {
        const all = [report(1), report(2, { createdAt: '2026-04-01T00:00:00.000Z' })];
        equal(ids(call(load, 'src/sortReports', 'sortReports', all)), [2, 1]);
      },
    },
  ],
  'HD-3': [
    { name: 'All returns every report', run: (load) => equal(filter(load, 'All'), [1, 2]) },
    { name: 'All is the default', run: (load) => equal(filter(load), [1, 2]) },
    { name: 'Open returns only open reports', run: (load) => equal(filter(load, 'Open'), [1]) },
    { name: 'Closed returns only closed reports', run: (load) => equal(filter(load, 'Closed'), [2]) },
  ],
  'HD-4': [
    {
      name: 'closes an open report with the date',
      run: (load) => {
        const now = new Date('2026-05-01T00:00:00.000Z');
        const closed = call(load, 'src/closeReport', 'closeReport', report(1), now) as Item;
        equal([closed.status, closed.closedAt], ['Closed', now.toISOString()]);
      },
    },
    {
      name: 'keeps the first closing date',
      run: (load) => {
        const done = report(1, { status: 'Closed', closedAt: '2026-04-01T00:00:00.000Z' });
        const again = call(load, 'src/closeReport', 'closeReport', done, new Date()) as Item;
        equal(again.closedAt, done.closedAt);
      },
    },
  ],
  'HD-5': [
    { name: 'matches any part of the title', run: (load) => equal(search(load, 'jam'), [1]) },
    { name: 'ignores upper and lower case', run: (load) => equal(search(load, 'WI-FI'), [2]) },
    { name: 'an empty search returns everything', run: (load) => equal(search(load, ''), [1, 2]) },
  ],
  'HD-6': [
    {
      name: 'formatDate writes dates like 5 Mar 2026',
      run: (load) => equal(call(load, 'src/dates', 'formatDate', '2026-03-05T09:30:00.000Z'), '5 Mar 2026'),
    },
    {
      name: 'the list uses the same format',
      run: (load) => equal(call(load, 'src/reportList', 'listLine', report(1)), '#1 Report 1 (5 Mar 2026)'),
    },
    {
      name: 'the details use the same format',
      run: (load) =>
        equal(
          call(load, 'src/reportDetails', 'details', report(1)),
          'Report 1\nPriority: Low\nOpened: 5 Mar 2026',
        ),
    },
    {
      name: 'the closed summary uses the same format',
      run: (load) => {
        const done = report(1, { closedAt: '2026-03-05T09:30:00.000Z' });
        equal(call(load, 'src/closedSummary', 'closedSummary', [done]), ['Report 1: closed 5 Mar 2026']);
      },
    },
  ],
  'HD-7': [
    {
      name: 'counts only open reports',
      run: (load) => {
        const all = [report(1), report(2, { status: 'Closed' }), report(3)];
        equal(call(load, 'src/countReports', 'countOpen', all), 2);
      },
    },
    { name: 'an empty list counts 0', run: (load) => equal(call(load, 'src/countReports', 'countOpen', []), 0) },
  ],
  'HD-8': ['Urgent', 'High', 'Medium', 'Low'].map((priority, i) => ({
    name: `${priority} is P${i + 1}`,
    run: (load: Load) => equal(call(load, 'src/priorityCode', 'priorityCode', priority), `P${i + 1}`),
  })),
  'HD-9': [
    {
      name: 'returns a report with the new title',
      run: (load) => {
        const renamed = call(load, 'src/renameReport', 'renameReport', report(1), 'VPN') as Item;
        equal(renamed, report(1, { title: 'VPN' }));
      },
    },
    {
      name: 'does not change the original report',
      run: (load) => {
        const original = report(1);
        call(load, 'src/renameReport', 'renameReport', original, 'VPN');
        equal(original.title, 'Report 1');
      },
    },
  ],
  'HD-10': [
    {
      name: 'counts each priority',
      run: (load) => {
        const all = [report(1, { priority: 'High' }), report(2, { priority: 'High' }), report(3)];
        const counts = call(load, 'src/countByPriority', 'countByPriority', all) as Record<string, number>;
        equal([counts.Urgent, counts.High, counts.Medium, counts.Low], [0, 2, 0, 1]);
      },
    },
    {
      name: 'an empty list gives four zeros',
      run: (load) => {
        const counts = call(load, 'src/countByPriority', 'countByPriority', []) as Record<string, number>;
        equal([counts.Urgent, counts.High, counts.Medium, counts.Low], [0, 0, 0, 0]);
      },
    },
  ],
  'HD-11': [
    { name: 'page 1 starts at the beginning', run: (load) => equal(page(load, 1), [1, 2]) },
    { name: 'the last page holds what is left', run: (load) => equal(page(load, 3), [5]) },
    { name: 'the page count rounds up', run: (load) => equal(call(load, 'src/pages', 'pageCount', 5, 2), 3) },
    { name: 'no reports means no pages', run: (load) => equal(call(load, 'src/pages', 'pageCount', 0, 2), 0) },
  ],
  'HD-12': [
    {
      name: 'keeps the order of the ids',
      run: async (load) => {
        const loadOne = async (id: number) => report(id);
        equal(ids(await call(load, 'src/loadReports', 'loadReports', [3, 1, 2], loadOne)), [3, 1, 2]);
      },
    },
    {
      name: 'skips a report that fails to load',
      run: async (load) => {
        const loadOne = async (id: number) => {
          if (id === 2) throw new Error('Report 2 is missing');
          return report(id);
        };
        equal(ids(await call(load, 'src/loadReports', 'loadReports', [1, 2, 3], loadOne)), [1, 3]);
      },
    },
    {
      name: 'starts every request without waiting for the others',
      run: async (load) => {
        let started = 0;
        const loadOne = async (id: number) => {
          started += 1;
          return report(id);
        };
        const result = call(load, 'src/loadReports', 'loadReports', [1, 2, 3], loadOne);
        const startedAtOnce = started;
        await result;
        equal(startedAtOnce, 3);
      },
    },
  ],
};
