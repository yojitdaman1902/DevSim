import type { ReactNode } from 'react';

/** The company's Tech Lead. A character, not a real person. */
export function TechLead({ role, children }: { role: string; children?: ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full bg-linear-to-br from-indigo-500 to-fuchsia-600 text-sm font-semibold text-white">
        MA
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">
          Maya <span className="text-muted font-normal">· {role}</span>
        </p>
        {children}
      </div>
    </div>
  );
}
