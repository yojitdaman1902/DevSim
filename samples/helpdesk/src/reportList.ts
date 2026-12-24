import type { Report } from './report';

export function listLine(report: Report): string {
  const date = new Date(report.createdAt);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `#${report.id} ${report.title} (${date.getUTCDate()} ${months[date.getUTCMonth()]} ${date.getUTCFullYear()})`;
}
