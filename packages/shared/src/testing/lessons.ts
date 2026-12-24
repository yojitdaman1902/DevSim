import { call, equal, type TestCase } from './cases.js';

const file = 'lesson';
const run = (load: Parameters<TestCase['run']>[0], name: string, ...args: unknown[]) =>
  call(load, file, name, ...args);

const test = (name: string, fn: string, args: unknown[], expected: unknown): TestCase => ({
  name,
  run: (load) => equal(run(load, fn, ...args), expected),
});

const value = (name: string, expected: unknown): TestCase => ({
  name: `${name} is ${JSON.stringify(expected)}`,
  run: (load) => {
    const actual = (load(file) as Record<string, unknown>)[name];
    if (actual === undefined) {
      throw new Error(`Nothing called ${name} is exported. Start the line with: export const ${name}`);
    }
    equal(actual, expected);
  },
});

const report = { id: 7, title: 'Printer', status: 'Open', priority: 'High' };

export const LESSON_CASES: Record<string, TestCase[]> = {
  values: [
    value('teamName', 'Helpdesk'),
    value('openReports', 3),
    value('summary', 'Helpdesk has 3 open reports'),
  ],
  functions: [
    test("greet('Asha')", 'greet', ['Asha'], 'Welcome, Asha'),
    test("greet('Ravi')", 'greet', ['Ravi'], 'Welcome, Ravi'),
    test('double(4)', 'double', [4], 8),
  ],
  decisions: [
    test('Urgent', 'label', ['Urgent'], 'Act now'),
    test('High', 'label', ['High'], 'Today'),
    test('anything else', 'label', ['Low'], 'This week'),
  ],
  arrays: [
    test('first and last', 'ends', [[1, 2, 3]], [1, 3]),
    test('adds an item', 'addItem', [['a'], 'b'], ['a', 'b']),
    {
      name: 'does not change the original',
      run: (load) => {
        const list = ['a'];
        run(load, 'addItem', list, 'b');
        equal(list, ['a']);
      },
    },
  ],
  loops: [
    test('counts urgent items', 'countUrgent', [['Urgent', 'Low', 'Urgent']], 2),
    test('empty list', 'countUrgent', [[]], 0),
  ],
  objects: [
    test('describes a report', 'describe', [report], '#7 Printer'),
    test('closes a copy', 'close', [report], { ...report, status: 'Closed' }),
    {
      name: 'does not change the original',
      run: (load) => {
        const original = { ...report };
        run(load, 'close', original);
        equal(original.status, 'Open');
      },
    },
  ],
  'array-methods': [
    test(
      'keeps open titles',
      'openTitles',
      [[report, { ...report, title: 'VPN', status: 'Closed' }]],
      ['Printer'],
    ),
    test('empty list', 'openTitles', [[]], []),
  ],
  errors: [
    test('removes spaces', 'cleanTitle', ['  VPN '], 'VPN'),
    {
      name: 'throws for only spaces',
      run: (load) => {
        load(file);
        try {
          run(load, 'cleanTitle', '   ');
        } catch (error) {
          if (error instanceof Error && error.message) return;
        }
        throw new Error('Expected an Error with a message');
      },
    },
  ],
  async: [
    {
      name: 'waits for the report',
      run: async (load) => {
        const loadReport = async (id: number) => ({ ...report, id, title: `Report ${id}` });
        equal(await run(load, 'titleOf', loadReport, 3), 'Report 3');
      },
    },
  ],
  types: [test('summarises a report', 'summary', [report], 'Printer (High)')],
};
