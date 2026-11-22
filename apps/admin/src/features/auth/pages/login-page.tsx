import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate } from '@tanstack/react-router';
import { useForm } from 'react-hook-form';
import { ThemeToggle } from '@/components/shared/theme-toggle';
import { Button } from '@/components/ui/button';
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { useState } from 'react';
import { startSession } from '../lib/session';
import { loginSchema, type LoginValues } from '../schemas/login-schema';

const appName = import.meta.env.VITE_APP_NAME ?? 'Admin';

export function LoginPage() {
  const navigate = useNavigate();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  async function onSubmit(values: LoginValues) {
    setFormError(null);
    try {
      await startSession(values);
      await navigate({ to: '/' });
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : 'Could not sign in',
      );
    }
  }

  return (
    <main className="grid min-h-svh lg:grid-cols-2">
      <section className="flex flex-col px-6 py-6 sm:px-10">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium">{appName}</p>
          <ThemeToggle />
        </div>
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12">
          <h1 className="text-3xl font-medium tracking-tight text-balance">
            Sign in
          </h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            Sign in with an API account. The access token stays in memory, and a
            reload restores the session from the refresh cookie.
          </p>
          <form
            className="mt-8"
            noValidate
            onSubmit={(event) => {
              void handleSubmit(onSubmit)(event);
            }}
          >
            <FieldGroup>
              <Field data-invalid={errors.email ? true : undefined}>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  autoFocus
                  spellCheck={false}
                  aria-invalid={errors.email ? true : undefined}
                  {...register('email')}
                />
                <FieldError errors={[errors.email]} />
              </Field>
              <Field data-invalid={errors.password ? true : undefined}>
                <FieldLabel htmlFor="password">Password</FieldLabel>
                <Input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  aria-invalid={errors.password ? true : undefined}
                  {...register('password')}
                />
                <FieldDescription>At least 8 characters.</FieldDescription>
                <FieldError errors={[errors.password]} />
              </Field>
              {formError ? (
                <p className="text-sm text-destructive" role="alert">
                  {formError}
                </p>
              ) : null}
              <Button
                type="submit"
                size="lg"
                className="w-full"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Signing in…' : 'Sign in'}
              </Button>
            </FieldGroup>
          </form>
        </div>
      </section>
      <aside className="hidden bg-primary text-primary-foreground lg:flex lg:flex-col lg:justify-center lg:p-14">
        <div className="max-w-md">
          <p className="text-sm font-medium">{appName}</p>
          <h2 className="mt-6 text-4xl font-medium tracking-tight text-balance">
            Sign in with the API. The workspace figures stay sample data.
          </h2>
          <p className="mt-6 max-w-[42ch] text-sm leading-6">
            The next screen shows revenue, subscriptions, sales, and recent
            activity. Every figure there is sample data.
          </p>
        </div>
      </aside>
    </main>
  );
}
