import { useScroll, useTransform } from 'motion/react';
import * as m from 'motion/react-m';
import { Link } from 'react-router';

import { Logo } from '../Logo';

const link = 'hidden rounded-full px-3 py-1.5 hover:bg-butter motion-safe:transition-colors md:block';

/** A floating pill that stays at the top. */
export function Nav() {
  const { scrollY } = useScroll();
  const shadow = useTransform(scrollY, [0, 80], ['0 0 0 rgb(0 0 0 / 0)', '0 10px 30px rgb(0 0 0 / 0.12)']);

  return (
    <header className="fixed inset-x-0 top-3 z-40 flex justify-center px-3">
      <m.nav
        aria-label="Welcome"
        style={{ boxShadow: shadow }}
        className="border-line bg-surface/85 flex items-center gap-1 rounded-full border py-1.5 pr-1.5 pl-3 text-sm font-medium backdrop-blur-md"
      >
        <span className="mr-2">
          <Logo />
        </span>
        <a href="#try" className={link}>
          Try a ticket
        </a>
        <a href="#how" className={link}>
          How it works
        </a>
        <a href="#passport" className={link}>
          Passport
        </a>
        <Link to="/login" className="bg-ink text-canvas rounded-full px-4 py-1.5">
          Log in
        </Link>
      </m.nav>
    </header>
  );
}
