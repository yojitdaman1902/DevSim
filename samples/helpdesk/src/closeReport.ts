import type { Report } from './report';

export function closeReport(report: Report, now = new Date()): Report {
  return { ...report, status: 'Closed', closedAt: now.toISOString() };
}
