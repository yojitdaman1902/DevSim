import { z } from 'zod';

/** Files of the sample project in samples/helpdesk. A test keeps this list accurate. */
export const HELPDESK_FILES = [
  'README.md',
  'src/report.ts',
  'src/createReport.ts',
  'src/closeReport.ts',
  'src/sortReports.ts',
  'src/findReports.ts',
  'src/dates.ts',
  'src/reportList.ts',
  'src/reportDetails.ts',
  'src/closedSummary.ts',
  'src/countReports.ts',
  'src/priorityCode.ts',
  'src/renameReport.ts',
  'src/countByPriority.ts',
  'src/pages.ts',
  'src/loadReports.ts',
] as const;

export const saveFileSchema = z.object({
  path: z.enum(HELPDESK_FILES),
  content: z.string().max(20_000, 'This file is too long to save'),
});

/** The student's changed files for one ticket. Unchanged files are not included. */
export interface WorkspaceResponse {
  files: Record<string, string>;
}
