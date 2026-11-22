# Admin Routing and Layouts

The admin app uses TanStack Router with code-based routing. Routes are defined in `src/app/router/router.tsx`. The root route renders providers and a shared not-found page. Page components live in their feature folder, for example `src/features/dashboard/pages/`.

`/login` renders the sign-in page. A visitor who already has a session is redirected to `/`. A pathless authenticated layout wraps private pages and uses `beforeLoad` to send anonymous visitors to `/login`.

The authenticated shell uses a collapsing sidebar with the app name, a Dashboard link to `/`, and a user menu that only offers Log out (`app-sidebar.tsx`, `nav-user.tsx`). The only real routes are `/login` and `/`.

Signing in posts the email and password to `POST /auth/login`. The access token stays in memory. A reload calls `POST /auth/refresh` with the HttpOnly cookie, then `GET /auth/me`. Logout calls `POST /auth/logout` and clears that memory. Dashboard numbers are sample data. Admin access also requires an admin-capable permission from `/auth/me`.

## Principles

- Separate authenticated and unauthenticated route areas.
- Use shared layouts for common navigation and page structures.
- Keep feature routes organized.
- Handle loading, errors, and not-found states.
- Keep route definitions predictable.

## Layouts

Common layouts may include:

- Authentication layout.
- Main admin layout.
- Feature-specific layout.

## Route Protection

Use frontend route protection to improve navigation.

All protected operations must still be authorized by the backend.
