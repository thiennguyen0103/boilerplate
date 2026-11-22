'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import axios from 'axios';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { authClient } from '@/lib/auth-client';

import { emailSchema, type EmailValues } from '../schemas/auth-schemas';
import { AuthScreen } from './auth-screen';

export function VerifyEmailForm({ token }: { token: string }) {
  const [confirmed, setConfirmed] = useState(false);
  const [requested, setRequested] = useState(false);
  const [tokenRejected, setTokenRejected] = useState(false);
  const [confirmPending, setConfirmPending] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const requestForm = useForm<EmailValues>({
    resolver: zodResolver(emailSchema),
    defaultValues: { email: '' },
  });

  async function confirm() {
    setFormError(null);
    setConfirmPending(true);
    try {
      await authClient.confirmEmailVerification(token);
      setConfirmed(true);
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
            : 'Verification failed',
      );
    } finally {
      setConfirmPending(false);
    }
  }

  async function requestLink(values: EmailValues) {
    setFormError(null);
    setRequested(false);
    try {
      await authClient.requestEmailVerification(values.email);
      setRequested(true);
    } catch (caught) {
      setFormError(
        caught instanceof Error ? caught.message : 'Could not send the link',
      );
    }
  }

  if (confirmed) {
    return (
      <AuthScreen
        title="Email verified"
        description="This address is confirmed."
      >
        <output className="form-success">Your email is verified.</output>
      </AuthScreen>
    );
  }

  const showConfirm = Boolean(token) && !tokenRejected;

  return (
    <AuthScreen
      title="Verify your email"
      description={
        showConfirm
          ? 'This link confirms the address on your account. It works once.'
          : 'Enter your email. A link is sent only when that account exists and is not verified yet.'
      }
    >
      {showConfirm ? (
        <form
          className="auth-form"
          onSubmit={(event) => {
            event.preventDefault();
            void confirm();
          }}
        >
          {formError ? (
            <p className="form-error" role="alert">
              {formError}
            </p>
          ) : null}
          <button type="submit" disabled={confirmPending}>
            {confirmPending ? 'Verifying…' : 'Verify email'}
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
          <label htmlFor="verify-email">
            Email
            <input
              id="verify-email"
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
              If an unverified account exists for that address, we sent a link.
            </output>
          ) : null}
          <button type="submit" disabled={requestForm.formState.isSubmitting}>
            {requestForm.formState.isSubmitting
              ? 'Sending…'
              : 'Send verification link'}
          </button>
        </form>
      )}
    </AuthScreen>
  );
}
