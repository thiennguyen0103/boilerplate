import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="container">
      <p className="eyebrow">FULL-STACK STARTER</p>
      <h1>Build your next project.</h1>
      <p>Next.js frontend connected to a NestJS Clean Architecture API.</p>
      <p>
        <Link href="/login">Sign in</Link>
        {' · '}
        <Link href="/register">Create an account</Link>
      </p>
      <a
        href={
          process.env.NEXT_PUBLIC_API_URL
            ? `${process.env.NEXT_PUBLIC_API_URL.replace(/\/$/, '')}/health`
            : 'http://localhost:3000/api/v1/health'
        }
      >
        Check API health
      </a>
    </main>
  );
}
