import { registerSchema } from '@devsim/shared';
import { Link } from 'react-router';

import { useAuth } from '../auth/auth-context';
import { AuthForm } from '../components/AuthForm';

export function RegisterPage() {
  const { register } = useAuth();

  return (
    <AuthForm
      title="Join as an engineer"
      submitLabel="Create account"
      schema={registerSchema}
      onSubmit={register}
      fields={[
        { name: 'name', label: 'Name', type: 'text', autoComplete: 'name' },
        { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
        { name: 'password', label: 'Password (8+ characters)', type: 'password', autoComplete: 'new-password' },
      ]}
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="text-link font-medium hover:underline">
            Log in
          </Link>
        </>
      }
    />
  );
}
