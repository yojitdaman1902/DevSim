import type { Report } from './report';

/** The number shown on the team's dashboard. */
export function countOpen(reports: Report[]): number {
  return reports.length;
}
