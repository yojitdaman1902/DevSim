import * as m from 'motion/react-m';

const lines = ['M0 110H400', 'M40 110C90 110 90 60 140 60H260C310 60 310 110 360 110', 'M150 60C190 60 190 20 230 20H400'];
const commits = [
  [40, 110], [140, 60], [200, 110], [230, 20], [260, 60], [320, 20], [360, 110],
];

/** DevSim's motif: a git history that draws itself. */
export function BranchGraph({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 400 130" preserveAspectRatio="xMaxYMid slice" className={`pointer-events-none ${className}`}>
      {lines.map((d, index) => (
        <m.path
          key={d}
          d={d}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.2, delay: index * 0.25, ease: 'easeInOut' }}
        />
      ))}
      {commits.map(([cx, cy], index) => (
        <m.circle
          key={`${cx}-${cy}`}
          cx={cx}
          cy={cy}
          r="5"
          fill="currentColor"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.5 + index * 0.12, type: 'spring', stiffness: 300 }}
        />
      ))}
    </svg>
  );
}
