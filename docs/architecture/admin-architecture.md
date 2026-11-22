# Admin Frontend Architecture

## 1. Overview

The admin application uses React and Vite.

The starter uses TanStack Router. `/login` is public and posts to the API. `/` is the dashboard inside an authenticated layout. `beforeLoad` restores the session with the refresh cookie, then loads the current user. The access token stays in memory. The guard is navigation only and is not an authorization control. Axios (`lib/api-client.ts`) and TanStack Query (`lib/query-client.ts`, wrapped in `AppProviders`) are installed. Dashboard figures are sample data.

UI components live in `src/components/ui` and come from the shadcn registry (Tailwind CSS v4, radix-nova, stone base color). The application shell is the sidebar-07 block in `src/components/app-sidebar.tsx` and the nav components beside it. Feature screens compose those components. Do not add a component gallery route. Sample entries in that sidebar are not routes; see `../admin/routing-and-layouts.md`.

## 2. Responsibilities

- Internal management interfaces.
- Administrative workflows.
- Data tables and filtering.
- Forms and CRUD operations.
- User and permission management interfaces.

All security-sensitive operations must be authorized by the backend.

## 3. Recommended Structure

```text
apps/admin/src/
├── app/
│   ├── router/
│   ├── providers/
│   └── layouts/
│
├── features/
│   └── feature-name/
│       ├── api/
│       ├── components/
│       ├── pages/
│       ├── hooks/
│       ├── schemas/
│       └── types/
│
├── components/
│   ├── ui/
│   └── shared/
│
├── lib/
├── hooks/
├── stores/
└── main.tsx
```

## 4. Routing

- Use TanStack Router with code-based routes in `src/app/router/router.tsx`.
- Use a centralized route configuration.
- Register new routes in the route tree so links and params stay type-safe.
- Group routes by application feature.
- Keep route definitions separate from page implementation.
- Use route-level loading and error handling where supported.
- Protect private UI routes for usability, but enforce authorization on the backend.

## 5. Data Fetching

- Use a centralized API client.
- Use TanStack Query for server-state management when applicable.
- Keep query keys consistent.
- Invalidate relevant queries after mutations.
- Handle API errors consistently.

## 6. Components

- Reuse shared UI components.
- Keep feature-specific components inside their owning feature.
- Avoid mixing data-fetching concerns with generic presentation components.

## 7. Access Control

The admin frontend may hide or disable UI actions based on the current user's permissions.

However, frontend permission checks are not security controls.

Every protected backend endpoint must verify the user's authorization independently.
