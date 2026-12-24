import { Navigate, Outlet } from 'react-router';

import { ErrorScreen, LoadingScreen } from '../components/FullPageStatus';
import { useAuth } from './auth-context';

/** Renders the nested routes only for the matching kind of visitor. */
export function RouteGuard({ allow }: { allow: 'authenticated' | 'anonymous' }) {
  const { state } = useAuth();

  if (state.status === 'loading') {
    return <LoadingScreen />;
  }
  if (state.status === 'error') {
    return <ErrorScreen message={state.message} />;
  }
  if (state.status !== allow) {
    return <Navigate to={allow === 'authenticated' ? '/login' : '/'} replace />;
  }
  return <Outlet />;
}
