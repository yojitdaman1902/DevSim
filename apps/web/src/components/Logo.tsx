import { APP_NAME } from '@devsim/shared';

export function Logo() {
  return (
    <span className="flex items-center gap-2 font-serif text-lg font-bold tracking-tight">
      {/* A terminal prompt: the same mark as the browser tab icon. */}
      <svg viewBox="0 0 32 32" aria-hidden className="size-7">
        <rect width="32" height="32" rx="10" fill="#c2461a" />
        <path d="M9 10l7 6-7 6" fill="none" stroke="#fffaf1" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M18 22h6" stroke="#fffaf1" strokeWidth="3" strokeLinecap="round" />
      </svg>
      {APP_NAME}
    </span>
  );
}
