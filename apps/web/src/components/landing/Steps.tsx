import { Reveal } from '../../motion/Animated';
import { Doodle } from './Doodles';

const steps = [
  { color: 'bg-sky', doodle: 'terminal', title: 'Take a ticket', text: 'Bugs, features and a refactor in a small company codebase, matched to your level.' },
  { color: 'bg-mint', doodle: 'spark', title: 'Fix it and test it', text: 'Edit real files in the browser. Never written JavaScript? Ten short lessons come first.' },
  { color: 'bg-butter', doodle: 'mug', title: 'Get it reviewed', text: 'An AI Tech Lead comments on the exact lines you changed.' },
  { color: 'bg-blush', doodle: 'plane', title: 'Show the work', text: 'Share a passport with your actual code changes. No made-up skill scores.' },
] as const;

/** Each card sticks a little lower than the last, so they pile up as you scroll. */
export function Steps() {
  return (
    <section id="how" className="mx-auto max-w-5xl scroll-mt-20 px-4 py-24">
      <Reveal>
        <p className="text-muted text-xs font-semibold tracking-[0.3em] uppercase">How it works</p>
        <h2 className="mt-3 mb-12 text-4xl font-medium sm:text-7xl">
          Four steps, <em className="text-link">on repeat.</em>
        </h2>
      </Reveal>
      <ol>
        {steps.map((step, index) => (
          <li key={step.title} className="sticky pb-8" style={{ top: `${6 + index * 1.25}rem` }}>
            <div className={`${step.color} flex min-h-64 items-center gap-6 rounded-[2.5rem] p-7 shadow-[0_-10px_30px_-16px_rgb(0_0_0/0.35)] sm:gap-12 sm:p-12`}>
              <span className="font-serif text-6xl font-light italic sm:text-9xl">0{index + 1}</span>
              <div className="min-w-0 flex-1">
                <h3 className="font-serif text-2xl font-semibold sm:text-5xl">{step.title}</h3>
                <p className="mt-3 max-w-md text-sm sm:text-lg">{step.text}</p>
              </div>
              <Doodle name={step.doodle} className="hidden w-28 md:block" />
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
