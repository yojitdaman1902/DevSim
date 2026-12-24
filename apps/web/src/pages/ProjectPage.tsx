import { Link, useParams } from 'react-router';

import { Card, PageHeader } from '../components/ui';
import { useCompany } from '../layout/useCompany';

export function ProjectPage() {
  const { slug } = useParams();
  const project = useCompany().projects.find((item) => item.slug === slug);

  if (!project) {
    return (
      <>
        <PageHeader title="Project not found" />
        <Link to="/projects" className="text-link text-sm hover:underline">
          Back to projects
        </Link>
      </>
    );
  }

  return (
    <>
      <PageHeader title={project.name}>{project.description}</PageHeader>
      <Card title="Tickets">
        <Link to="/tickets" className="text-link text-sm hover:underline">
          Open your ticket board
        </Link>
      </Card>
    </>
  );
}
