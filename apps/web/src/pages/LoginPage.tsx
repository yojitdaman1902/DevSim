import { loginSchema } from '@devsim/shared';
import { Link } from 'react-router';

import { useAuth } from '../auth/auth-context';
import { AuthForm } from '../components/AuthForm';

export function LoginPage() {
  const { login } = useAuth();

  return (
    <AuthForm
      title="Log in"
      submitLabel="Log in"
      schema={loginSchema}
      onSubmit={login}
      fields={[
        { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
        { name: 'password', label: 'Password', type: 'password', autoComplete: 'current-password' },
      ]}
      footer={
        <>
          New here?{' '}
          <Link to="/register" className="text-link font-medium hover:underline">
            Create an account
          </Link>
        </>
      }
    />
  );
}
