import type { Report } from './report';

/** `page` starts at 1. */
export function pageOf(reports: Report[], page: number, size: number): Report[] {
  return reports.slice(page * size, page * size + size);
}

export function pageCount(total: number, size: number): number {
  return Math.floor(total / size);
}
