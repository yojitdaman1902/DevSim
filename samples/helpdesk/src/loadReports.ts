import type { Report } from './report';

export async function loadReports(
  ids: number[],
  loadOne: (id: number) => Promise<Report>,
): Promise<Report[]> {
  const reports: Report[] = [];
  for (const id of ids) {
    reports.push(await loadOne(id));
  }
  return reports;
}
