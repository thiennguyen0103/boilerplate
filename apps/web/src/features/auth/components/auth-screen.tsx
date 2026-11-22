import Link from 'next/link';
import type { ReactNode } from 'react';

export function AuthScreen({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <main className="container auth-panel">
      <p className="eyebrow">ACCOUNT</p>
      <h1>{title}</h1>
      <p>{description}</p>
      {children}
      <p>
        <Link href="/">Back to home</Link>
      </p>
    </main>
  );
}
