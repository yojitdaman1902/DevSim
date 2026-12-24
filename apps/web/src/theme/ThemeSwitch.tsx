import { Monitor, Moon, Sun } from 'lucide-react';
import { useState } from 'react';

type Theme = 'system' | 'light' | 'dark';

const STORAGE_KEY = 'devsim-theme'; // also read by the script in index.html

const options = [
  { value: 'system', label: 'System theme', Icon: Monitor },
  { value: 'light', label: 'Light theme', Icon: Sun },
  { value: 'dark', label: 'Dark theme', Icon: Moon },
] as const;

function savedTheme(): Theme {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === 'light' || value === 'dark' ? value : 'system';
  } catch {
    return 'system'; // storage can be blocked by the browser
  }
}

// Every color uses light-dark(), so changing color-scheme is all it takes.
function applyTheme(theme: Theme) {
  document.documentElement.style.colorScheme = theme === 'system' ? '' : theme;
}

export function ThemeSwitch() {
  const [theme, setTheme] = useState(savedTheme);

  function choose(next: Theme) {
    setTheme(next);
    applyTheme(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // The choice still applies until the page is closed.
    }
  }

  return (
    <div role="group" aria-label="Theme" className="border-line flex w-fit gap-0.5 rounded-lg border p-0.5">
      {options.map(({ value, label, Icon }) => (
        <button
          key={value}
          type="button"
          aria-label={label}
          title={label}
          aria-pressed={theme === value}
          onClick={() => choose(value)}
          className="text-muted hover:text-ink aria-pressed:bg-line aria-pressed:text-ink rounded-md p-1.5 motion-safe:transition-colors"
        >
          <Icon aria-hidden className="size-4" />
        </button>
      ))}
    </div>
  );
}
