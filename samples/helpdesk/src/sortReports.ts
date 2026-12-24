import type { Report } from './report';

export function sortReports(reports: Report[]): Report[] {
  return [...reports].sort((a, b) => a.priority.localeCompare(b.priority));
}
