import { Link } from 'react-router';

import { useAuth } from '../auth/auth-context';
import { Card, PageHeader, ProjectList } from '../components/ui';
import { useCompany } from '../layout/useCompany';

export function DashboardPage() {
  const { state } = useAuth();
  const company = useCompany();
  const [project] = company.projects;
  const name = state.status === 'authenticated' ? state.user.name : '';

  return (
    <>
      <PageHeader title={`Welcome, ${name}`}>You are an engineer at {company.name}.</PageHeader>

      <div className="grid gap-3 sm:grid-cols-2">
        <Card title="Your company">
          <p className="font-medium">{company.name}</p>
          <Link to="/company" className="text-link mt-1 inline-block text-sm hover:underline">
            View company profile
          </Link>
        </Card>
        <Card title="Next step">
          {project ? (
            <>
              <p className="text-sm">Get to know the project you will be working on.</p>
              <Link to={`/projects/${project.slug}`} className="text-link mt-1 inline-block text-sm hover:underline">
                Read about {project.name}
              </Link>
            </>
          ) : (
            <p className="text-muted text-sm">Nothing to do yet.</p>
          )}
        </Card>
      </div>

      <h2 className="mt-8 mb-3 font-semibold">Projects</h2>
      <ProjectList projects={company.projects} />
    </>
  );
}
