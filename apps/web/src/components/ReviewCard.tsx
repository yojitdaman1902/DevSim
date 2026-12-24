import type { Review } from '@devsim/shared';
import { CircleAlert, CircleCheck } from 'lucide-react';

import { TechLead } from './TechLead';
import { Card } from './ui';

export function ReviewCard({ review }: { review: Review }) {
  return (
    <Card title={review.source === 'AI' ? 'AI Tech Lead review' : 'Automatic checks'}>
      {review.source === 'AI' && (
        <div className="mb-3">
          <TechLead role="AI Tech Lead" />
        </div>
      )}
      {review.verdict === 'APPROVED' ? (
        <p className="text-success flex items-center gap-2 text-lg font-semibold">
          <CircleCheck aria-hidden className="pop size-6" />
          Approved
        </p>
      ) : (
        <p className="text-danger flex items-center gap-2 text-lg font-semibold">
          <CircleAlert aria-hidden className="size-6" />
          Changes requested
        </p>
      )}
      <p className="mt-1 text-sm">{review.summary}</p>

      {review.comments.length > 0 && (
        <ul className="mt-4 space-y-3">
          {review.comments.map((item, index) => (
            <li key={index} className="border-line overflow-hidden rounded-lg border text-sm">
              <p className="bg-canvas text-muted px-3 py-1 font-mono text-xs">
                {item.path} line {item.line}
              </p>
              <pre className="border-line overflow-x-auto border-y px-3 py-1.5 font-mono text-xs">{item.code}</pre>
              <p className="px-3 py-2">{item.comment}</p>
            </li>
          ))}
        </ul>
      )}

      {review.nextSteps.length > 0 && (
        <>
          <h3 className="mt-4 text-sm font-medium">Next steps</h3>
          <ul className="mt-1 list-disc pl-5 text-sm">
            {review.nextSteps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ul>
        </>
      )}
      {review.source === 'RULES' && (
        <p className="text-muted mt-3 text-xs">This does not count as skill evidence.</p>
      )}
    </Card>
  );
}
