import { APP_NAME } from '@devsim/shared';

export function Logo() {
  return (
    <span className="flex items-center gap-2 font-semibold tracking-tight">
      {/* A terminal prompt: the same mark as the browser tab icon. */}
      <svg viewBox="0 0 32 32" aria-hidden className="size-7">
        <defs>
          <linearGradient id="logo" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#6366f1" />
            <stop offset="1" stopColor="#9333ea" />
          </linearGradient>
        </defs>
        <rect width="32" height="32" rx="9" fill="url(#logo)" />
        <path d="M9 10l7 6-7 6" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M18 22h6" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      </svg>
      {APP_NAME}
    </span>
  );
}
