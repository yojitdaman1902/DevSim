import { type ReactNode, useState } from 'react';
import { Link } from 'react-router';

export function DesktopOnly({ back, children }: { back: string; children: ReactNode }) {
  const [wide] = useState(() => matchMedia('(min-width: 768px)').matches);

  if (wide) return children;
  return (
    <main className="grid min-h-dvh place-content-center gap-3 px-6 text-center">
      <p className="text-sm">The code editor needs a computer screen.</p>
      <Link to={back} className="text-link text-sm hover:underline">
        Go back
      </Link>
    </main>
  );
}
