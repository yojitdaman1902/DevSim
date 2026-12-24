import { z } from 'zod';

import { TICKET_STATUSES, type TicketStatus } from './ticket-status.js';

export const moveTicketSchema = z.object({ status: z.enum(TICKET_STATUSES) });

export interface Ticket {
  key: string;
  type: 'BUG' | 'FEATURE' | 'REFACTOR';
  title: string;
  description: string;
  criteria: string[];
  project: { slug: string; name: string };
  /** The signed-in student's own status. */
  status: TicketStatus;
  /** A review sent this ticket back and it has not been resubmitted. */
  changesRequested: boolean;
}

export interface TicketsResponse {
  tickets: Ticket[];
}

export interface TicketResponse {
  ticket: Ticket;
}
