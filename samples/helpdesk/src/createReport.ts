import type { Priority, Report } from './report';

export function createReport(id: number, title: string, priority: Priority, now = new Date()): Report {
  return { id, title, priority, status: 'Open', createdAt: now.toISOString() };
}
