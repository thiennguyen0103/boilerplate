'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { authClient } from '@/lib/auth-client';

import { loginSchema, type LoginValues } from '../schemas/auth-schemas';
import { AuthScreen } from './auth-screen';
import { GoogleSignInButton } from './google-sign-in-button';

export function LoginForm() {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  async function onSubmit(values: LoginValues) {
    setFormError(null);
    try {
      await authClient.login(values);
      router.push('/account');
    } catch (caught) {
      setFormError(
        caught instanceof Error ? caught.message : 'Could not sign in',
      );
    }
  }

  return (
    <AuthScreen
      title="Sign in"
      description="Use the email and password for your API account."
    >
      <form
        className="auth-form"
        noValidate
        onSubmit={(event) => {
          void handleSubmit(onSubmit)(event);
        }}
      >
        <label htmlFor="login-email">
          Email
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            aria-invalid={errors.email ? true : undefined}
            {...register('email')}
          />
          {errors.email ? (
            <span className="form-error">{errors.email.message}</span>
          ) : null}
        </label>
        <label htmlFor="login-password">
          Password
          <input
            id="login-password"
            type="password"
            autoComplete="current-password"
            aria-invalid={errors.password ? true : undefined}
            {...register('password')}
          />
          {errors.password ? (
            <span className="form-error">{errors.password.message}</span>
          ) : null}
        </label>
        {formError ? (
          <p className="form-error" role="alert">
            {formError}
          </p>
        ) : null}
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
      <GoogleSignInButton />
      <p>
        <Link href="/register">Create an account</Link>
        {' · '}
        <Link href="/reset-password">Forgot password</Link>
      </p>
    </AuthScreen>
  );
}
