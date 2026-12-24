import { z } from 'zod';

export const profileSchema = z.object({
  javascript: z.enum(['none', 'basics', 'comfortable', 'typescript'], 'Choose an answer'),
  projects: z.enum(['none', 'some', 'several'], 'Choose an answer'),
  git: z.enum(['never', 'basics', 'comfortable'], 'Choose an answer'),
});

export type Profile = z.infer<typeof profileSchema>;

export const LEVELS = ['Training', 'Starter', 'Junior', 'Confident'] as const;
export type Level = (typeof LEVELS)[number];

export function startingLevel({ javascript, projects }: Profile): Level {
  if (javascript === 'none') return 'Training';
  if (javascript === 'basics' || projects === 'none') return 'Starter';
  return javascript === 'typescript' ? 'Confident' : 'Junior';
}

/** How hard each ticket is (1 to 3), and what to learn before it. */
export const TICKET_GUIDE: Record<string, { difficulty: number; skill: string; tip: string; lesson: string }> = {
  'HD-1': { difficulty: 1, skill: 'Checking input', tip: 'Check what you were given before using it.', lesson: 'errors' },
  'HD-4': { difficulty: 1, skill: 'Conditions', tip: 'Handle the special case first and return early.', lesson: 'decisions' },
  'HD-7': { difficulty: 1, skill: 'Counting with a condition', tip: 'Keep only what matches, then count.', lesson: 'loops' },
  'HD-8': { difficulty: 1, skill: 'Mapping values', tip: 'An object can translate one value into another.', lesson: 'objects' },
  'HD-3': { difficulty: 2, skill: 'Filtering lists', tip: 'filter keeps the items that pass a test.', lesson: 'array-methods' },
  'HD-5': { difficulty: 2, skill: 'Searching text', tip: 'Lower-case both texts, then use includes.', lesson: 'array-methods' },
  'HD-9': { difficulty: 2, skill: 'Avoiding mutation', tip: 'Return a copy instead of changing the input.', lesson: 'objects' },
  'HD-10': { difficulty: 2, skill: 'Grouping and totals', tip: 'Start every total at zero, then add to it.', lesson: 'loops' },
  'HD-2': { difficulty: 3, skill: 'Sorting', tip: 'sort takes a function that compares two items.', lesson: 'arrays' },
  'HD-6': { difficulty: 3, skill: 'Refactoring', tip: 'Write one function, then replace each copy.', lesson: 'functions' },
  'HD-11': { difficulty: 3, skill: 'Off-by-one errors', tip: 'Work out the first and last positions by hand.', lesson: 'arrays' },
  'HD-12': { difficulty: 3, skill: 'Concurrent requests', tip: 'Promise.allSettled waits for many promises at once.', lesson: 'async' },
};

export interface Completion {
  key: string;
  /** Test runs that failed before this ticket was submitted, as the browser counted them. */
  failedRuns: number;
}

export interface Roadmap {
  level: Level;
  /** Why the level differs from the starting one, if it does. */
  note: string | null;
  steps: { key: string; state: 'done' | 'next' | 'later' | 'optional' }[];
}

/** `completions` must be oldest first. */
export function buildRoadmap(profile: Profile, completions: Completion[], trainingDone = false): Roadmap {
  const start = LEVELS.indexOf(startingLevel(profile));
  const last = completions.at(-1);
  let rank = Math.max(start, 1); // tickets begin at Starter
  let note: string | null = null;
  const before = rank;

  if (last) {
    const solved = TICKET_GUIDE[last.key]?.difficulty ?? rank;
    if (last.failedRuns === 0) {
      rank = Math.min(Math.max(rank, solved) + 1, 3);
      if (rank > before) note = `You passed ${last.key} on the first try, so we moved you up.`;
    } else if (last.failedRuns >= 3) {
      rank = Math.max(solved - 1, 1);
      if (rank < before) note = `${last.key} took a few tries, so here is something to build confidence.`;
    }
  }

  const done = new Set(completions.map((item) => item.key));
  const all = Object.entries(TICKET_GUIDE).sort(([, a], [, b]) => a.difficulty - b.difficulty);
  const open = all.filter(([key]) => !done.has(key));
  // Someone new to JavaScript starts with lessons, not a ticket.
  const inTraining = start === 0 && !last && !trainingDone;
  const next = inTraining ? undefined : (open.find(([, guide]) => guide.difficulty >= rank) ?? open.at(-1))?.[0];

  return {
    level: inTraining ? 'Training' : (LEVELS[rank] ?? 'Starter'),
    note,
    steps: all.map(([key, { difficulty }]) => ({
      key,
      state: done.has(key) ? 'done' : key === next ? 'next' : difficulty < rank ? 'optional' : 'later',
    })),
  };
}

export interface RoadmapResponse {
  /** null until the student has answered the questions. */
  profile: Profile | null;
  roadmap: Roadmap | null;
}
