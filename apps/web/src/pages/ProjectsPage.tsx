import { PageHeader, ProjectList } from '../components/ui';
import { useCompany } from '../layout/useCompany';

export function ProjectsPage() {
  const company = useCompany();

  return (
    <>
      <PageHeader title="Projects">What {company.name} is building.</PageHeader>
      <ProjectList projects={company.projects} />
    </>
  );
}
