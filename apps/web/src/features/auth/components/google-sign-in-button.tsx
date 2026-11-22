'use client';

import { GoogleLogin, GoogleOAuthProvider } from '@react-oauth/google';
import axios from 'axios';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { authClient } from '@/lib/auth-client';

const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID?.trim();

export function GoogleSignInButton() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  if (!googleClientId) {
    return null;
  }

  return (
    <GoogleOAuthProvider clientId={googleClientId}>
      <div className="auth-form">
        <GoogleLogin
          onSuccess={(credentialResponse) => {
            const idToken = credentialResponse.credential;
            if (!idToken) {
              setError('Google did not return an ID token.');
              return;
            }
            setError(null);
            void authClient
              .loginWithGoogle(idToken)
              .then(() => {
                router.push('/account');
              })
              .catch((caught: unknown) => {
                if (
                  axios.isAxiosError(caught) &&
                  caught.response?.status === 409
                ) {
                  setError(
                    'Sign in with email and password first, then link Google from your account.',
                  );
                  return;
                }
                setError(
                  axios.isAxiosError(caught)
                    ? String(
                        (
                          caught.response?.data as
                            | { message?: string }
                            | undefined
                        )?.message ?? caught.message,
                      )
                    : caught instanceof Error
                      ? caught.message
                      : 'Google sign-in failed',
                );
              });
          }}
          onError={() => {
            setError('Google sign-in failed');
          }}
          useOneTap={false}
          text="continue_with"
          shape="rectangular"
          width="100%"
        />
        {error ? (
          <p className="form-error" role="alert">
            {error}
          </p>
        ) : null}
      </div>
    </GoogleOAuthProvider>
  );
}
