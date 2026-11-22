# State Management

TanStack Query and Zustand are installed on both frontends.

## State Categories

| State type            | Recommended approach                    |
| --------------------- | --------------------------------------- |
| Component-local state | React `useState`                        |
| Derived state         | Calculate during rendering              |
| URL state             | Search parameters and route parameters  |
| Server state          | TanStack Query                          |
| Shared client state   | Zustand when necessary                  |
| Form state            | React Hook Form + Zod where forms exist |

## Guidelines

- Choose the simplest solution that satisfies the requirement.
- Do not duplicate server state unnecessarily.
- Avoid putting all application state in a global store.
- Keep state close to the components that use it.
- Use URL state for filters and navigation state that should be shareable.

## TanStack Query

Providers wrap each app with a `QueryClient` from `lib/query-client.ts` (Next.js SSR pattern on web; Quick Start singleton on admin). React Query Devtools mount in those providers (`initialIsOpen={false}`); excluded from production bundles by default.

Prefer Query for remote data that needs caching, refetch, or shared loading/error UI. Keep auth session restore outside Query (`auth-client` / admin `session`).

## Zustand

Use Zustand for shared client-side state when component state and URL state are insufficient.

Create stores with `create` from `zustand` next to the feature that owns them (for example `features/<name>/store.ts`). Avoid using Zustand as a replacement for server-state management.
