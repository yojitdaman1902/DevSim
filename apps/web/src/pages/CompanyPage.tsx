import { Card, PageHeader } from '../components/ui';
import { useCompany } from '../layout/useCompany';

const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'long' });

export function CompanyPage() {
  const company = useCompany();

  return (
    <>
      <PageHeader title={company.name}>{company.description}</PageHeader>

      <div className="grid gap-3 sm:grid-cols-3">
        <Card title="Your role">
          <p className="font-medium">{company.membership.role === 'ADMIN' ? 'Admin' : 'Member'}</p>
        </Card>
        <Card title="Joined">
          <p className="font-medium">{dateFormat.format(new Date(company.membership.joinedAt))}</p>
        </Card>
        <Card title="Members">
          <p className="font-medium">{company.memberCount}</p>
        </Card>
      </div>
    </>
  );
}
