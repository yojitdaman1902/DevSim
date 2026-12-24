import { useScroll } from 'motion/react';
import * as m from 'motion/react-m';
import { useRef } from 'react';

import { Reveal } from '../../motion/Animated';

const steps = [
  { commit: 'take', color: 'bg-sky', title: 'Take a ticket', text: 'Bugs, features and a refactor in a small company codebase, matched to your level.' },
  { commit: 'fix', color: 'bg-mint', title: 'Fix it and test it', text: 'Edit real files in the browser. Never written JavaScript? Ten short lessons come first.' },
  { commit: 'review', color: 'bg-butter', title: 'Get it reviewed', text: 'An AI Tech Lead comments on the exact lines you changed.' },
  { commit: 'ship', color: 'bg-blush', title: 'Show the work', text: 'Share a passport with your actual code changes. No made-up skill scores.' },
];

/** The four steps as a commit history. The branch line draws itself as you scroll. */
export function Steps() {
  const list = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: list, offset: ['start 75%', 'end 60%'] });

  return (
    <section id="how" className="mx-auto max-w-3xl scroll-mt-20 px-4 py-24">
      <Reveal>
        <p className="text-muted font-mono text-xs">{'// how it works'}</p>
        <h2 className="mt-3 mb-12 text-4xl font-extrabold sm:text-6xl">
          Four commits to <span className="mark-code">done.</span>
        </h2>
      </Reveal>
      <ol ref={list} className="relative">
        <span aria-hidden className="bg-line absolute top-0 bottom-0 left-[11px] w-0.5" />
        <m.span aria-hidden style={{ scaleY: scrollYProgress }} className="bg-accent absolute top-0 bottom-0 left-[11px] w-0.5 origin-top" />
        {steps.map((step) => (
          <li key={step.commit} className="relative pb-8 pl-12 last:pb-0">
            <span aria-hidden className="border-accent bg-canvas absolute top-6 left-0 size-6 rounded-full border-4" />
            <Reveal className={`${step.color} rounded-2xl p-6 sm:p-8`}>
              <p className="font-mono text-xs">git commit -m &quot;{step.commit}&quot;</p>
              <h3 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">{step.title}</h3>
              <p className="mt-2 text-sm sm:text-base">{step.text}</p>
            </Reveal>
          </li>
        ))}
      </ol>
    </section>
  );
}
