import { useEffect, useState } from 'react';

const system = () => matchMedia('(prefers-color-scheme: dark)');

function isDark(): boolean {
  const chosen = document.documentElement.style.colorScheme; // set by the theme switch
  return chosen ? chosen === 'dark' : system().matches;
}

/** The editor draws its own colors, so it has to be told the theme. */
export function useIsDark(): boolean {
  const [dark, setDark] = useState(isDark);

  useEffect(() => {
    const update = () => setDark(isDark());
    const media = system();
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, { attributeFilter: ['style'] });
    media.addEventListener('change', update);
    return () => {
      observer.disconnect();
      media.removeEventListener('change', update);
    };
  }, []);

  return dark;
}
