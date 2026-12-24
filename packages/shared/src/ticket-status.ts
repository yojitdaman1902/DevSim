export const TICKET_STATUSES = ['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE'] as const;

export type TicketStatus = (typeof TICKET_STATUSES)[number];

/**
 * May a student move their ticket from one status to another?
 *
 * YOUR TASK. Allow exactly these moves and refuse every other one:
 *   TODO        -> IN_PROGRESS   start working
 *   IN_PROGRESS -> TODO          put it back
 *   IN_PROGRESS -> IN_REVIEW     hand it in
 *   IN_REVIEW   -> IN_PROGRESS   make changes
 *
 * Nobody can move a ticket to DONE themselves: later, only a review will do that.
 *
 * Check your work with:  pnpm test:mine
 */
export function canMoveTicket(from: TicketStatus, to: TicketStatus): boolean {
  // Replace these two lines with your code.
  void [from, to];
  return false;
}
