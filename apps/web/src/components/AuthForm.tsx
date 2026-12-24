import { type FormEvent, type ReactNode, useState } from 'react';
import { Link } from 'react-router';
import type { z } from 'zod';

import { ApiError } from '../lib/api';
import { DemoButton } from './DemoButton';
import { Logo } from './Logo';

interface Field {
  name: string;
  label: string;
  type: 'text' | 'email' | 'password';
  autoComplete: string;
}

interface AuthFormProps<T> {
  title: string;
  submitLabel: string;
  fields: Field[];
  schema: z.ZodType<T>;
  onSubmit: (input: T) => Promise<void>;
  footer: ReactNode;
}

export function AuthForm<T>({ title, submitLabel, fields, schema, onSubmit, footer }: AuthFormProps<T>) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError('');

    // Same rules as the server, for instant feedback. The server still checks everything.
    const result = schema.safeParse(Object.fromEntries(new FormData(event.currentTarget)));
    if (!result.success) {
      const next: Record<string, string> = {};
      for (const issue of result.error.issues) {
        next[String(issue.path[0])] ??= issue.message;
      }
      setErrors(next);
      return;
    }

    setErrors({});
    setPending(true);
    try {
      await onSubmit(result.data);
    } catch (error) {
      if (error instanceof ApiError && Object.keys(error.fields).length > 0) {
        setErrors(error.fields);
      } else {
        setFormError(error instanceof Error ? error.message : 'Something went wrong');
      }
      setPending(false);
    }
  }

  return (
    <main className="grid min-h-dvh place-items-center px-4 py-10">
      <div className="w-full max-w-sm">
        <Link to="/welcome" className="flex justify-center">
          <Logo />
        </Link>
        <p className="text-muted mt-2 text-center text-sm">
          A virtual software company for students. Fix real-style tickets, get your code reviewed and show the
          work to recruiters.
        </p>
        <DemoButton />
        <h1 className="mt-6 text-center text-2xl font-semibold tracking-tight">{title}</h1>

        <form noValidate onSubmit={handleSubmit} className="border-line bg-surface mt-6 space-y-4 rounded-xl border p-6">
          {fields.map(({ name, label, type, autoComplete }) => (
            <div key={name}>
              <label htmlFor={name} className="text-sm font-medium">
                {label}
              </label>
              <input
                id={name}
                name={name}
                type={type}
                autoComplete={autoComplete}
                aria-invalid={Boolean(errors[name])}
                aria-describedby={errors[name] ? `${name}-error` : undefined}
                className="border-line bg-canvas aria-invalid:border-danger mt-1.5 block w-full rounded-lg border px-3 py-2 text-sm"
              />
              {errors[name] && (
                <p id={`${name}-error`} className="text-danger mt-1.5 text-sm">
                  {errors[name]}
                </p>
              )}
            </div>
          ))}

          {formError && (
            <p role="alert" className="text-danger text-sm">
              {formError}
            </p>
          )}

          <button
            type="submit"
            disabled={pending}
            className="bg-accent hover:bg-accent-hover w-full rounded-lg px-4 py-2 text-sm font-medium text-white motion-safe:transition-colors disabled:opacity-60"
          >
            {pending ? 'Please wait…' : submitLabel}
          </button>
        </form>

        <p className="text-muted mt-4 text-center text-sm">{footer}</p>
      </div>
    </main>
  );
}
