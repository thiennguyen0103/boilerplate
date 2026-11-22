'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { authClient } from '@/lib/auth-client';

import { registerSchema, type RegisterValues } from '../schemas/auth-schemas';
import { AuthScreen } from './auth-screen';

export function RegisterForm() {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmation: '',
    },
  });

  async function onSubmit(values: RegisterValues) {
    setFormError(null);
    try {
      await authClient.register({
        name: values.name,
        email: values.email,
        password: values.password,
      });
      router.push('/account');
    } catch (caught) {
      setFormError(
        caught instanceof Error
          ? caught.message
          : 'Could not create the account',
      );
    }
  }

  return (
    <AuthScreen
      title="Create an account"
      description="Use 8 to 72 characters for the password. The name needs at least 2 characters."
    >
      <form
        className="auth-form"
        noValidate
        onSubmit={(event) => {
          void handleSubmit(onSubmit)(event);
        }}
      >
        <label htmlFor="register-name">
          Name
          <input
            id="register-name"
            type="text"
            autoComplete="name"
            aria-invalid={errors.name ? true : undefined}
            {...register('name')}
          />
          {errors.name ? (
            <span className="form-error">{errors.name.message}</span>
          ) : null}
        </label>
        <label htmlFor="register-email">
          Email
          <input
            id="register-email"
            type="email"
            autoComplete="email"
            aria-invalid={errors.email ? true : undefined}
            {...register('email')}
          />
          {errors.email ? (
            <span className="form-error">{errors.email.message}</span>
          ) : null}
        </label>
        <label htmlFor="register-password">
          Password
          <input
            id="register-password"
            type="password"
            autoComplete="new-password"
            aria-invalid={errors.password ? true : undefined}
            {...register('password')}
          />
          {errors.password ? (
            <span className="form-error">{errors.password.message}</span>
          ) : null}
        </label>
        <label htmlFor="register-confirmation">
          Confirm password
          <input
            id="register-confirmation"
            type="password"
            autoComplete="new-password"
            aria-invalid={errors.confirmation ? true : undefined}
            {...register('confirmation')}
          />
          {errors.confirmation ? (
            <span className="form-error">{errors.confirmation.message}</span>
          ) : null}
        </label>
        {formError ? (
          <p className="form-error" role="alert">
            {formError}
          </p>
        ) : null}
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Creating account…' : 'Create account'}
        </button>
      </form>
      <p>
        <Link href="/login">Sign in</Link>
      </p>
    </AuthScreen>
  );
}
