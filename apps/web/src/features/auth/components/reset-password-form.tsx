'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import axios from 'axios';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { authClient } from '@/lib/auth-client';

import {
  emailSchema,
  resetPasswordSchema,
  type EmailValues,
  type ResetPasswordValues,
} from '../schemas/auth-schemas';
import { AuthScreen } from './auth-screen';

export function ResetPasswordForm({ token }: { token: string }) {
  const [reset, setReset] = useState(false);
  const [requested, setRequested] = useState(false);
  const [tokenRejected, setTokenRejected] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const resetForm = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '', confirmation: '' },
  });

  const requestForm = useForm<EmailValues>({
    resolver: zodResolver(emailSchema),
    defaultValues: { email: '' },
  });

  async function updatePassword(values: ResetPasswordValues) {
    setFormError(null);
    try {
      await authClient.resetPassword({ token, password: values.password });
      setReset(true);
    } catch (caught) {
      if (axios.isAxiosError(caught) && caught.response?.status === 400) {
        setTokenRejected(true);
      }
      setFormError(
        axios.isAxiosError(caught)
          ? String(
              (caught.response?.data as { message?: string } | undefined)
                ?.message ?? caught.message,
            )
          : caught instanceof Error
            ? caught.message
            : 'Could not reset the password',
      );
    }
  }

  async function requestLink(values: EmailValues) {
    setFormError(null);
    setRequested(false);
    try {
      await authClient.forgotPassword(values.email);
      setRequested(true);
    } catch (caught) {
      setFormError(
        caught instanceof Error ? caught.message : 'Could not send the link',
      );
    }
  }

  if (reset) {
    return (
      <AuthScreen
        title="Password updated"
        description="The previous sessions were signed out. Use the new password the next time you sign in."
      >
        <output className="form-success">Your password was updated.</output>
      </AuthScreen>
    );
  }

  const showReset = Boolean(token) && !tokenRejected;

  return (
    <AuthScreen
      title={showReset ? 'Choose a new password' : 'Reset your password'}
      description={
        showReset
          ? 'Use 8 to 72 characters. This link works once.'
          : 'Enter your email. A link is sent only when that account has a password.'
      }
    >
      {showReset ? (
        <form
          className="auth-form"
          noValidate
          onSubmit={(event) => {
            void resetForm.handleSubmit(updatePassword)(event);
          }}
        >
          <label htmlFor="new-password">
            New password
            <input
              id="new-password"
              type="password"
              autoComplete="new-password"
              aria-invalid={
                resetForm.formState.errors.password ? true : undefined
              }
              {...resetForm.register('password')}
            />
            {resetForm.formState.errors.password ? (
              <span className="form-error">
                {resetForm.formState.errors.password.message}
              </span>
            ) : null}
          </label>
          <label htmlFor="confirm-password">
            Confirm password
            <input
              id="confirm-password"
              type="password"
              autoComplete="new-password"
              aria-invalid={
                resetForm.formState.errors.confirmation ? true : undefined
              }
              {...resetForm.register('confirmation')}
            />
            {resetForm.formState.errors.confirmation ? (
              <span className="form-error">
                {resetForm.formState.errors.confirmation.message}
              </span>
            ) : null}
          </label>
          {formError ? (
            <p className="form-error" role="alert">
              {formError}
            </p>
          ) : null}
          <button type="submit" disabled={resetForm.formState.isSubmitting}>
            {resetForm.formState.isSubmitting ? 'Updating…' : 'Update password'}
          </button>
        </form>
      ) : (
        <form
          className="auth-form"
          noValidate
          onSubmit={(event) => {
            void requestForm.handleSubmit(requestLink)(event);
          }}
        >
          <label htmlFor="reset-email">
            Email
            <input
              id="reset-email"
              type="email"
              autoComplete="email"
              aria-invalid={
                requestForm.formState.errors.email ? true : undefined
              }
              {...requestForm.register('email')}
            />
            {requestForm.formState.errors.email ? (
              <span className="form-error">
                {requestForm.formState.errors.email.message}
              </span>
            ) : null}
          </label>
          {formError ? (
            <p className="form-error" role="alert">
              {formError}
            </p>
          ) : null}
          {requested ? (
            <output className="form-success">
              If an account with a password exists for that address, we sent a
              link.
            </output>
          ) : null}
          <button type="submit" disabled={requestForm.formState.isSubmitting}>
            {requestForm.formState.isSubmitting
              ? 'Sending…'
              : 'Send reset link'}
          </button>
        </form>
      )}
    </AuthScreen>
  );
}
