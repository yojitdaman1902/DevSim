import type { Report } from './report';

export function renameReport(report: Report, title: string): Report {
  report.title = title;
  return report;
}
