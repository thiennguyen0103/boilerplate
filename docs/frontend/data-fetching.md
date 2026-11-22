# Data Fetching

Both frontends use Axios for HTTP and TanStack Query for client-side server state.

| App          | HTTP client             | Query setup                                                                                                            | Provider                              |
| ------------ | ----------------------- | ---------------------------------------------------------------------------------------------------------------------- | ------------------------------------- |
| `apps/web`   | `src/lib/api-client.ts` | `src/lib/query-client.ts` ([Advanced SSR](https://tanstack.com/query/latest/docs/framework/react/guides/advanced-ssr)) | `src/app/providers.tsx`               |
| `apps/admin` | `src/lib/api-client.ts` | `src/lib/query-client.ts` ([Quick Start](https://tanstack.com/query/latest/docs/framework/react/quick-start))          | `src/app/providers/app-providers.tsx` |

## Principles

- Centralize API client configuration.
- Keep API calls close to their owning feature.
- Define request and response types.
- Handle errors consistently.
- Avoid duplicated requests and duplicated server state.

## Axios

`api` is a shared Axios instance (`baseURL`, `withCredentials`, JSON headers).

Auth modules (`auth-client` / admin `session`) register interceptors:

- request: attach `Authorization` when an access token is in memory
- response: on `401`, refresh once and retry the original request

Call sites use `api.get` / `api.post` / etc. and read `response.data`. Use `axios.isAxiosError` for status checks.

## TanStack Query

- **web (Next.js App Router):** `getQueryClient()` creates a new client on the server and reuses one in the browser; default `staleTime: 60_000` for SSR.
- **admin (Vite SPA):** a module-level `QueryClient` passed to `QueryClientProvider`.
- **Devtools:** `<ReactQueryDevtools initialIsOpen={false} />` inside each `QueryClientProvider` ([Devtools](https://tanstack.com/query/latest/docs/framework/react/devtools)).

Use `useQuery` / `useMutation` / `useQueryClient` as in the docs. Keep auth session restore outside Query.

## Next.js

Use Server Components and server-side fetching when appropriate.

Use client-side fetching (Query + Axios) for interactive experiences that require it.

Do not expose server-only secrets to browser code.

## Security

Do not trust client-side data or client-side authorization checks.
