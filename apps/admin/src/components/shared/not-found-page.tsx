import { Link } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';

export function NotFoundPage() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-2xl font-medium tracking-tight">Page not found</h1>
      <p className="max-w-sm text-sm leading-6 text-muted-foreground">
        That address is not part of the admin workspace.
      </p>
      <Button asChild>
        <Link to="/">Back to dashboard</Link>
      </Button>
    </main>
  );
}
