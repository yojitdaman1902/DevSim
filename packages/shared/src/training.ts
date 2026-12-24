import { z } from 'zod';

export interface Lesson {
  id: string;
  title: string;
  /** Paragraphs of explanation. */
  note: string[];
  example: string;
  /** What the student has to do. */
  task: string;
  /** `lesson.js`, or `lesson.ts` for the TypeScript lesson. */
  file: 'lesson.js' | 'lesson.ts';
  starter: string;
  reading: string;
}

const MDN = 'https://developer.mozilla.org/en-US/docs/Web/JavaScript';

export const LESSONS: Lesson[] = [
  {
    id: 'values',
    title: 'Values and variables',
    note: [
      'A program works with values such as text ("strings") and numbers. A variable is a name for a value.',
      'Use const for a name that never changes and let for one that does. Text inside backticks can include values with ${...}.',
      'The word export makes a name visible to the tests.',
    ],
    example: "const city = 'Mysuru';\nlet visits = 1;\nvisits = 2;\nconst message = `${city}: ${visits} visits`;",
    task: "Export teamName as 'Helpdesk', openReports as 3, and summary as 'Helpdesk has 3 open reports', built from the other two.",
    file: 'lesson.js',
    starter: "export const teamName = '';\nexport const openReports = 0;\nexport const summary = '';\n",
    reading: `${MDN}/Guide/Grammar_and_types`,
  },
  {
    id: 'functions',
    title: 'Functions',
    note: [
      'A function is a named set of steps you can reuse. The names in brackets are its inputs.',
      'return hands a result back to whoever called the function.',
    ],
    example: 'function square(n) {\n  return n * n;\n}\nsquare(4); // 16',
    task: "Make greet('Asha') return 'Welcome, Asha', and double(4) return 8.",
    file: 'lesson.js',
    starter: 'export function greet(name) {\n}\n\nexport function double(n) {\n}\n',
    reading: `${MDN}/Guide/Functions`,
  },
  {
    id: 'decisions',
    title: 'Making decisions',
    note: [
      'if runs code only when a condition is true. Use === to ask whether two values are equal.',
      'A function stops at the first return it reaches, so you can check one case at a time.',
    ],
    example: "function size(n) {\n  if (n > 100) {\n    return 'big';\n  }\n  return 'small';\n}",
    task: "label(priority) returns 'Act now' for 'Urgent', 'Today' for 'High', and 'This week' for anything else.",
    file: 'lesson.js',
    starter: 'export function label(priority) {\n}\n',
    reading: `${MDN}/Guide/Control_flow_and_error_handling`,
  },
  {
    id: 'arrays',
    title: 'Arrays',
    note: [
      'An array is an ordered list. Positions start at 0, and length tells you how many items there are.',
      '[...list, item] makes a new array with one more item and leaves the old one unchanged.',
    ],
    example: "const tags = ['wifi', 'vpn'];\ntags[0]; // 'wifi'\ntags.length; // 2\nconst more = [...tags, 'email'];",
    task: 'ends(list) returns an array of the first and last items. addItem(list, item) returns a new array and does not change list.',
    file: 'lesson.js',
    starter: 'export function ends(list) {\n}\n\nexport function addItem(list, item) {\n}\n',
    reading: `${MDN}/Guide/Indexed_collections`,
  },
  {
    id: 'loops',
    title: 'Loops',
    note: ['A loop repeats code. for (const item of list) runs once for each item in the array.'],
    example: 'let total = 0;\nfor (const price of [10, 20]) {\n  total = total + price;\n}',
    task: "countUrgent(priorities) returns how many items are 'Urgent'. Use a loop.",
    file: 'lesson.js',
    starter: 'export function countUrgent(priorities) {\n}\n',
    reading: `${MDN}/Guide/Loops_and_iteration`,
  },
  {
    id: 'objects',
    title: 'Objects',
    note: [
      'An object groups related values under names. Read one with a dot: report.title.',
      '{ ...report, status: "Closed" } makes a copy with one value changed.',
    ],
    example: "const user = { name: 'Asha', role: 'Member' };\nuser.name; // 'Asha'\nconst admin = { ...user, role: 'Admin' };",
    task: "describe({ id: 7, title: 'Printer', status: 'Open' }) returns '#7 Printer'. close(report) returns a copy with status 'Closed'.",
    file: 'lesson.js',
    starter: 'export function describe(report) {\n}\n\nexport function close(report) {\n}\n',
    reading: `${MDN}/Guide/Working_with_objects`,
  },
  {
    id: 'array-methods',
    title: 'filter and map',
    note: [
      'filter keeps the items that pass a test. map turns each item into something else. Both return a new array.',
      '(n) => n * 2 is a short way to write a small function.',
    ],
    example: 'const big = [1, 5, 9].filter((n) => n > 3); // [5, 9]\nconst doubled = big.map((n) => n * 2); // [10, 18]',
    task: "openTitles(reports) returns the titles of the reports whose status is 'Open'.",
    file: 'lesson.js',
    starter: 'export function openTitles(reports) {\n}\n',
    reading: `${MDN}/Reference/Global_Objects/Array/filter`,
  },
  {
    id: 'errors',
    title: 'Errors',
    note: [
      'When a function gets input it cannot use, it can throw an Error with a message that explains why.',
      'text.trim() removes spaces from both ends.',
    ],
    example: "function half(n) {\n  if (n < 0) {\n    throw new Error('Use a positive number');\n  }\n  return n / 2;\n}",
    task: 'cleanTitle(title) returns the title without surrounding spaces. If nothing is left, it throws an Error.',
    file: 'lesson.js',
    starter: 'export function cleanTitle(title) {\n}\n',
    reading: `${MDN}/Reference/Statements/throw`,
  },
  {
    id: 'async',
    title: 'Waiting for data',
    note: [
      'Fetching data takes time, so such functions return a promise: a result that arrives later.',
      'Inside an async function, await pauses until the result is there.',
    ],
    example: 'async function getName(loadUser) {\n  const user = await loadUser(1);\n  return user.name;\n}',
    task: 'titleOf(loadReport, id) calls loadReport(id), waits, and returns the title of the report.',
    file: 'lesson.js',
    starter: 'export async function titleOf(loadReport, id) {\n}\n',
    reading: `${MDN}/Guide/Using_promises`,
  },
  {
    id: 'types',
    title: 'First look at TypeScript',
    note: [
      'TypeScript is JavaScript with types, which say what kind of value something is. The editor then catches mistakes as you type.',
      'An interface describes the shape of an object. Helpdesk is written in TypeScript.',
    ],
    example: 'interface User {\n  name: string;\n  age: number;\n}\nfunction hello(user: User): string {\n  return `Hi ${user.name}`;\n}',
    task: "summary(report) returns the title and priority, like 'Printer (High)'. Add types to it.",
    file: 'lesson.ts',
    starter: 'export interface Report {\n  title: string;\n  priority: string;\n}\n\nexport function summary(report) {\n}\n',
    reading: 'https://www.typescriptlang.org/docs/handbook/2/everyday-types.html',
  },
];

export const saveLessonSchema = z.object({
  code: z.string().max(10_000, 'This file is too long to save'),
  /** Set when every test passed in the browser. */
  passed: z.boolean().optional(),
});

export interface TrainingResponse {
  lessons: { id: string; code: string | null; passed: boolean }[];
}
