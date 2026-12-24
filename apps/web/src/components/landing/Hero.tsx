import { Link } from 'react-router';

import { FadeIn, WordReveal } from '../../motion/Animated';
import { DemoButton } from '../DemoButton';
import { TryTicket } from './TryTicket';

/** The pitch on one side, a real bug to fix on the other. */
export function Hero() {
  return (
    <section className="mx-auto grid min-h-svh max-w-6xl items-center gap-10 px-4 pt-24 pb-12 lg:grid-cols-2">
      <div className="min-w-0 text-center lg:text-left">
        <FadeIn>
          <p className="text-muted font-mono text-xs">{'// a virtual software company for students'}</p>
        </FadeIn>
        <h1 className="mt-4 text-5xl leading-[1.05] font-extrabold text-balance sm:text-6xl">
          <WordReveal text="Practise the job" />{' '}
          <FadeIn index={5} className="inline-block">
            <span className="mark-code">before</span> you get it.
          </FadeIn>
        </h1>
        <FadeIn index={7}>
          <p className="text-muted mx-auto mt-5 max-w-md text-lg lg:mx-0">
            Fix tickets, get your code reviewed and show recruiters what you can do.
          </p>
          <div className="mt-3 lg:[&>div]:text-left">
            <DemoButton />
          </div>
          <p className="mt-3 text-sm">
            or{' '}
            <Link to="/register" className="text-link font-semibold underline underline-offset-4">
              create a free account
            </Link>
          </p>
        </FadeIn>
      </div>
      <FadeIn index={4} className="min-w-0">
        <TryTicket />
      </FadeIn>
    </section>
  );
}
