import type { Report } from './report';

export function closedSummary(reports: Report[]): string[] {
  return reports
    .filter((report) => report.closedAt !== undefined)
    .map((report) => `${report.title}: closed ${report.closedAt?.slice(0, 10)}`);
}
