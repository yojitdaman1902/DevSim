import type { Report, Status } from './report';

export type StatusFilter = 'All' | Status;

export function filterByStatus(reports: Report[], filter: StatusFilter = 'All'): Report[] {
  // Filtering is not built yet.
  void filter;
  return reports;
}

export function searchByTitle(reports: Report[], query: string): Report[] {
  // Searching is not built yet.
  void query;
  return reports;
}
