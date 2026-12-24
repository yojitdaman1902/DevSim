import { Navigate, Outlet, useLocation } from 'react-router';

import { ErrorScreen, LoadingScreen } from '../components/FullPageStatus';
import { WelcomePage } from '../pages/WelcomePage';
import { useAuth } from './auth-context';
import { hasLoggedInBefore } from './session-hint';

/** Renders the nested routes only for the matching kind of visitor. */
export function RouteGuard({ allow }: { allow: 'authenticated' | 'anonymous' }) {
  const { state } = useAuth();
  const location = useLocation();

  if (state.status === 'loading') {
    // A first-time visitor sees the welcome page at once, even while the server wakes.
    if (location.pathname === '/' && !hasLoggedInBefore()) return <WelcomePage />;
    return <LoadingScreen />;
  }
  if (state.status === 'error') {
    return <ErrorScreen message={state.message} />;
  }
  if (state.status !== allow) {
    if (allow === 'authenticated') {
      if (location.pathname === '/') return <Navigate to="/welcome" replace />;
      // Remember where they were going, to return there after logging in.
      return <Navigate to="/login" replace state={{ from: location.pathname }} />;
    }
    const saved: unknown = location.state;
    const from = saved && typeof saved === 'object' && 'from' in saved ? saved.from : '/';
    return <Navigate to={typeof from === 'string' ? from : '/'} replace />;
  }
  return <Outlet />;
}
