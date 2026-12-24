import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { canMoveTicket, TICKET_STATUSES } from '@devsim/shared';

const allowed = new Set([
  'TODO>IN_PROGRESS',
  'IN_PROGRESS>TODO',
  'IN_PROGRESS>IN_REVIEW',
  'IN_REVIEW>IN_PROGRESS',
]);

describe('canMoveTicket', () => {
  for (const from of TICKET_STATUSES) {
    for (const to of TICKET_STATUSES) {
      const expected = allowed.has(`${from}>${to}`);
      test(`${from} -> ${to} is ${expected ? 'allowed' : 'refused'}`, () => {
        assert.equal(canMoveTicket(from, to), expected);
      });
    }
  }
});
