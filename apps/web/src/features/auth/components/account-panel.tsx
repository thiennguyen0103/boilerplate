'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import { authClient, type AuthUser } from '@/lib/auth-client';

import { AuthScreen } from './auth-screen';

export function AccountPanel() {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    let active = true;
    void authClient.me().then(
      (next) => {
        if (active) {
          setUser(next);
        }
      },
      () => {
        if (active) {
          router.replace('/login');
        }
      },
    );
    return () => {
      active = false;
    };
  }, [router]);

  async function logout() {
    setPending(true);
    try {
      await authClient.logout();
      router.replace('/login');
    } catch {
      setPending(false);
    }
  }

  if (!user) {
    return (
      <AuthScreen title="Account" description="Loading your profile…">
        <p>Loading your profile…</p>
      </AuthScreen>
    );
  }

  return (
    <AuthScreen title={user.name} description={user.email}>
      <p>
        {user.emailVerified ? (
          'Your email is verified.'
        ) : (
          <>
            Your email is not verified.{' '}
            <Link href="/verify-email">Send a verification link</Link>
          </>
        )}
      </p>
      <div className="auth-form">
        <button type="button" onClick={() => void logout()} disabled={pending}>
          {pending ? 'Signing out…' : 'Sign out'}
        </button>
      </div>
    </AuthScreen>
  );
}
