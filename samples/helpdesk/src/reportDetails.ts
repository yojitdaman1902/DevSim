import type { Report } from './report';

export function details(report: Report): string {
  const date = new Date(report.createdAt);
  const opened = `${date.getUTCDate()}/${date.getUTCMonth() + 1}/${date.getUTCFullYear()}`;
  return [report.title, `Priority: ${report.priority}`, `Opened: ${opened}`].join('\n');
}
