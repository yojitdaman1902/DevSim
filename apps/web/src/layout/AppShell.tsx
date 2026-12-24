import { type CompanyResponse } from '@devsim/shared';
import { Award, GraduationCap, LayoutDashboard, LogOut, Map as MapIcon, Ticket } from 'lucide-react';
import * as m from 'motion/react-m';
import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router';

import { useAuth } from '../auth/auth-context';
import { Logo } from '../components/Logo';
import { Loading } from '../components/tickets';
import { api, ApiError } from '../lib/api';
import { ScrollProgress } from '../motion/Animated';
import { ThemeSwitch } from '../theme/ThemeSwitch';
import type { Company } from './useCompany';

const links = [
  { to: '/', label: 'Dashboard', Icon: LayoutDashboard },
  { to: '/roadmap', label: 'Roadmap', Icon: MapIcon },
  { to: '/training', label: 'Training', Icon: GraduationCap },
  { to: '/tickets', label: 'Tickets', Icon: Ticket },
  { to: '/passport', label: 'Passport', Icon: Award },
];

/** One menu: a pill in the top bar on wide screens, a tab bar at the bottom on phones. */
function Menu() {
  return (
    <nav
      aria-label="Main"
      className="border-line bg-surface/90 fixed inset-x-3 bottom-3 z-40 flex justify-between rounded-2xl border p-1.5 shadow-xl backdrop-blur-md md:static md:justify-center md:gap-1 md:rounded-full md:shadow-none"
    >
      {links.map(({ to, label, Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          className="group text-muted hover:text-ink aria-[current=page]:text-canvas relative flex flex-col items-center gap-1 rounded-xl px-2 py-1.5 text-[10px] font-semibold motion-safe:transition-colors md:flex-row md:rounded-full md:px-4 md:py-2 md:text-sm"
        >
          {({ isActive }) => (
            <>
              {/* One shared highlight that slides to the current page. */}
              {isActive && (
                <m.span
                  layoutId="nav"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  className="bg-ink absolute inset-0 rounded-xl md:rounded-full"
                />
              )}
              <Icon aria-hidden className="relative size-4 motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5" />
              <span className="relative">{label}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}

export function AppShell() {
  const { state, logout, expire } = useAuth();
  const { pathname } = useLocation();
  const [company, setCompany] = useState<Company>();
  const [error, setError] = useState('');

  const slug = state.status === 'authenticated' ? state.user.memberships[0]?.company.slug : undefined;

  useEffect(() => {
    if (!slug) return;
    let ignore = false; // a late answer must not overwrite a newer one

    api<CompanyResponse>(`/companies/${slug}`).then(
      (data) => {
        if (!ignore) setCompany(data.company);
      },
      (reason: unknown) => {
        if (ignore) return;
        if (reason instanceof ApiError && reason.status === 401) {
          expire();
        } else {
          setError(reason instanceof Error ? reason.message : 'Could not load your company');
        }
      },
    );

    return () => {
      ignore = true;
    };
  }, [slug, expire]);

  const problem = slug ? error : 'You are not a member of a company yet.';

  return (
    <div className="min-h-dvh pb-24 md:pb-0">
      <ScrollProgress />
      <header className="bg-canvas/80 sticky top-0 z-30 backdrop-blur-md max-md:backdrop-blur-none">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <Logo />
          <Menu />
          <div className="flex items-center gap-2">
            <ThemeSwitch />
            <button
              type="button"
              aria-label="Log out"
              title="Log out"
              onClick={() => logout().catch(() => setError('Could not log out. Try again.'))}
              className="border-line text-muted hover:text-ink rounded-full border p-2"
            >
              <LogOut aria-hidden className="size-4" />
            </button>
          </div>
        </div>
      </header>

      <main
        className="mx-auto max-w-6xl px-4 pt-2 pb-12"
        // Moves the soft light on whichever card is under the pointer.
        onPointerMove={(event) => {
          const card = event.target instanceof Element ? event.target.closest<HTMLElement>('.spot') : null;
          if (!card) return;
          const box = card.getBoundingClientRect();
          card.style.setProperty('--mx', `${event.clientX - box.left}px`);
          card.style.setProperty('--my', `${event.clientY - box.top}px`);
        }}
      >
        {state.status === 'authenticated' && state.user.isDemo && (
          <p className="border-line bg-surface mb-4 rounded-full border px-4 py-2 text-center text-sm">
            You are in the demo, with sample data.{' '}
            <button
              type="button"
              onClick={() => void logout().then(() => window.location.assign('/register'))}
              className="text-link font-semibold hover:underline"
            >
              Create a free account
            </button>
          </p>
        )}
        {problem && (
          <p role="alert" className="text-danger mb-4 text-sm">
            {problem}
          </p>
        )}
        {company ? (
          // The key restarts the entry animation on each page.
          <m.div key={pathname} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <Outlet context={company} />
          </m.div>
        ) : (
          !problem && <Loading error={undefined} />
        )}
      </main>
    </div>
  );
}
