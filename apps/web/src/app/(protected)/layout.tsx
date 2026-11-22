'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';

import { AuthScreen } from '@/features/auth/components/auth-screen';
import { authClient } from '@/lib/auth-client';

export default function ProtectedLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    void authClient.restore().then((user) => {
      if (!active) {
        return;
      }
      if (!user) {
        router.replace('/login');
        return;
      }
      setReady(true);
    });
    return () => {
      active = false;
    };
  }, [router]);

  if (!ready) {
    return (
      <AuthScreen title="Account" description="Checking your session…">
        <p>Checking your session…</p>
      </AuthScreen>
    );
  }

  return children;
}
