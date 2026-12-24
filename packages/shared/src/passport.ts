/** Evidence only: everything here comes from work the student actually did. */
export interface Passport {
  name: string;
  /** Skills backed by AI-reviewed tickets, with the tickets that show each one. */
  skills: { skill: string; tickets: string[] }[];
  tickets: {
    key: string;
    title: string;
    skill: string;
    completedAt: string;
    reviewSource: 'AI' | 'RULES';
    reviewSummary: string;
    /** Names of the tests the student's browser reported as passing. */
    tests: string[];
    changes: { path: string; before: string; after: string }[];
  }[];
  lessons: string[];
}

export interface OwnPassportResponse {
  /** null while the passport is private. */
  slug: string | null;
  passport: Passport;
}

export interface PublicPassportResponse {
  passport: Passport;
}
