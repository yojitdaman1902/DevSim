import type { CompanyResponse } from '@devsim/shared';
import { useOutletContext } from 'react-router';

export type Company = CompanyResponse['company'];

/** The signed-in user's company, loaded once by <AppShell>. */
export const useCompany = () => useOutletContext<Company>();
