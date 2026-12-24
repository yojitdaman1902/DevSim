import type { Passport } from '@devsim/shared';

import { diffLines } from '../lib/diff';
import { Card } from './ui';
import { Rise, Stagger } from '../motion/effects';

const marks = { same: ' ', added: '+', removed: '-' };
const colors = { same: 'text-muted', added: 'text-success bg-success/10', removed: 'text-danger bg-danger/10' };

export function PassportView({ passport }: { passport: Passport }) {
  return (
    <Stagger className="space-y-3">
      <Card title="Skills shown in AI-reviewed work">
        {passport.skills.length === 0 ? (
          <p className="text-muted text-sm">None yet.</p>
        ) : (
          <ul className="space-y-1 text-sm">
            {passport.skills.map(({ skill, tickets }) => (
              <li key={skill}>
                <span className="font-medium">{skill}</span> <span className="text-muted">({tickets.join(', ')})</span>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {passport.tickets.length === 0 && <p className="text-muted text-sm">No completed tickets yet.</p>}
      {passport.tickets.map((ticket) => (
        <Rise key={ticket.key}>
        <article className="spot border-line bg-surface rounded-2xl border p-5 text-sm">
          <h2 className="text-base font-semibold">{ticket.title}</h2>
          <p className="text-muted mt-1">
            {ticket.key} · {ticket.skill} · {new Date(ticket.completedAt).toLocaleDateString()}
          </p>
          <p className="mt-3">
            <span className="font-medium">
              {ticket.reviewSource === 'AI' ? 'Approved by AI review' : 'Passed automatic checks only'}.
            </span>{' '}
            {ticket.reviewSummary}
          </p>
          <details className="mt-3">
            <summary className="text-link cursor-pointer">
              Code changes and {ticket.tests.length} passing tests
            </summary>
            {ticket.changes.map((change) => (
              <div key={change.path} className="border-line mt-3 overflow-hidden rounded-lg border">
                <p className="bg-canvas text-muted px-3 py-1 font-mono text-xs">{change.path}</p>
                <pre className="overflow-x-auto py-2 font-mono text-xs">
                  {diffLines(change.before, change.after).map((line, index) => (
                    <div key={index} className={`px-3 ${colors[line.kind]}`}>
                      {marks[line.kind]} {line.text}
                    </div>
                  ))}
                </pre>
              </div>
            ))}
            <ul className="mt-3 list-disc pl-5">
              {ticket.tests.map((name) => (
                <li key={name}>{name}</li>
              ))}
            </ul>
          </details>
        </article>
        </Rise>
      ))}

      {passport.lessons.length > 0 && (
        <Card title="Training completed (exercises, not ticket work)">
          <p className="text-sm">{passport.lessons.join(', ')}</p>
        </Card>
      )}
      <p className="text-muted text-xs">
        Tests run in the student's own browser, so results are unverified. AI reviews can be wrong. The code
        changes are shown so that you can judge them yourself.
      </p>
    </Stagger>
  );
}
