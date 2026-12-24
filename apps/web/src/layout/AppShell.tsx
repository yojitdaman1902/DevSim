import { type CompanyResponse } from '@devsim/shared';
import { Award, GraduationCap, LayoutDashboard, LogOut, Map as MapIcon, Ticket } from 'lucide-react';
import { useEffect, useState } from 'react';
import * as m from 'motion/react-m';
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
    <div className="min-h-dvh md:grid md:grid-cols-[15rem_1fr]">
      <ScrollProgress />
      <header className="border-line bg-surface flex flex-wrap items-center justify-between gap-3 border-b p-4 md:sticky md:top-0 md:h-dvh md:flex-col md:flex-nowrap md:items-stretch md:justify-start md:border-r md:border-b-0">
        <div className="px-2">
          <Logo />
        </div>

        <nav aria-label="Main" className="order-last flex w-full flex-wrap gap-1 md:order-none md:mt-4 md:flex-col">
          {links.map(({ to, label, Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className="group text-muted hover:text-ink aria-[current=page]:text-ink relative flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm font-medium motion-safe:transition-colors"
            >
              {({ isActive }) => (
                <>
                  {/* One shared highlight that slides to the current page. */}
                  {isActive && <m.span layoutId="nav" className="bg-line absolute inset-0 rounded-lg" />}
                  <Icon aria-hidden className="relative size-4 motion-safe:transition-transform motion-safe:group-hover:scale-125 motion-safe:group-hover:-rotate-6" />
                  <span className="relative">{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2 md:mt-auto md:flex-col md:items-stretch">
          <ThemeSwitch />
          <button
            type="button"
            onClick={() => logout().catch(() => setError('Could not log out. Try again.'))}
            className="text-muted hover:text-ink flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm font-medium"
          >
            <LogOut aria-hidden className="size-4" />
            Log out
          </button>
        </div>
      </header>

      <main
        className="w-full max-w-5xl px-4 py-8 md:px-10"
        onPointerMove={(event) => {
          const card = event.target instanceof Element ? event.target.closest<HTMLElement>('.spot') : null;
          if (!card) return;
          const box = card.getBoundingClientRect();
          card.style.setProperty('--mx', `${event.clientX - box.left}px`);
          card.style.setProperty('--my', `${event.clientY - box.top}px`);
        }}
      >
        {state.status === 'authenticated' && state.user.isDemo && (
          <p className="border-link bg-surface mb-6 rounded-xl border p-3 text-sm">
            You are in the demo, with sample data.{' '}
            <button
              type="button"
              onClick={() => void logout().then(() => window.location.assign('/register'))}
              className="text-link font-medium hover:underline"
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
          <m.div key={pathname} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            <Outlet context={company} />
          </m.div>
        ) : (
          !problem && (
            <Loading error={undefined} />
          )
        )}
      </main>
    </div>
  );
}
