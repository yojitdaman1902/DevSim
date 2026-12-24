export type Priority = 'Low' | 'Medium' | 'High' | 'Urgent';
export type Status = 'Open' | 'Closed';

export interface Report {
  id: number;
  title: string;
  priority: Priority;
  status: Status;
  /** ISO date and time, for example 2026-03-05T09:30:00.000Z */
  createdAt: string;
  closedAt?: string;
}
