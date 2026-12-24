export const TICKET_STATUSES = ['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE'] as const;

export type TicketStatus = (typeof TICKET_STATUSES)[number];

// For each status, where a student may move the ticket next. Nobody can move a
// ticket to DONE themselves: later, only a review will do that. IN_REVIEW is
// reached by submitting, not by moving.
const allowedMoves: Record<TicketStatus, readonly TicketStatus[]> = {
  TODO: ['IN_PROGRESS'],
  IN_PROGRESS: ['TODO'],
  IN_REVIEW: ['IN_PROGRESS'],
  DONE: [],
};

/** May a student move their ticket from one status to another? */
export function canMoveTicket(from: TicketStatus, to: TicketStatus): boolean {
  return allowedMoves[from].includes(to);
}
