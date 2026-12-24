import type { ReactNode } from 'react';
import { Link } from 'react-router';

import type { Company } from '../layout/useCompany';

export function PageHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <header className="mb-6">
      <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
      {children && <p className="text-muted mt-1 max-w-prose text-sm">{children}</p>}
    </header>
  );
}

export function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-line bg-surface rounded-xl border p-5">
      <h2 className="text-muted mb-2 text-xs font-medium tracking-wide uppercase">{title}</h2>
      {children}
    </section>
  );
}

export function ProjectList({ projects }: { projects: Company['projects'] }) {
  if (projects.length === 0) {
    return <p className="text-muted text-sm">No projects yet.</p>;
  }
  return (
    <ul className="space-y-3">
      {projects.map((project) => (
        <li key={project.slug}>
          <Link
            to={`/projects/${project.slug}`}
            className="border-line bg-surface hover:border-link block rounded-xl border p-5 motion-safe:transition-colors"
          >
            <p className="font-medium">{project.name}</p>
            <p className="text-muted mt-1 text-sm">{project.description}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
