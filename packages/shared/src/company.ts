export interface ProjectSummary {
  slug: string;
  name: string;
  description: string;
}

/** Response body of `GET /api/companies/:slug`, for members only. */
export interface CompanyResponse {
  company: {
    slug: string;
    name: string;
    description: string;
    memberCount: number;
    /** The signed-in user's own membership. */
    membership: { role: 'MEMBER' | 'ADMIN'; joinedAt: string };
    projects: ProjectSummary[];
  };
}
