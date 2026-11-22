# Routing Guidelines

The customer app has a public home page, `/login`, `/register`, `/account`, and `/verify-email` plus `/reset-password` for the links sent by the API. Routes under `app/(protected)` share a layout that restores the session from the refresh cookie and sends anonymous visitors to `/login`. The admin app has `/login` and `/`, registered in TanStack Router. Add further routes with the feature that needs them.

## Customer Application

The customer application uses Next.js App Router.

- Use route groups to organize related pages.
- Use layouts for shared page structures.
- Keep route-specific components close to their pages.
- Use loading and error boundaries where appropriate.
- Use URL parameters for shareable filters and navigation state.

## Admin Application

The admin application uses TanStack Router with code-based routes defined in `apps/admin/src/app/router/router.tsx`.

- `/login` is public. A signed-in visitor is redirected to `/`.
- `/` is the dashboard, inside a pathless authenticated layout. `beforeLoad` sends anonymous visitors to `/login`.
- Keep route configuration centralized.
- Group routes by feature.
- Separate route definitions from page components.
- Use protected layouts for authenticated UI. The admin guard restores the API session and is not backend authorization.

See `../admin/routing-and-layouts.md`.

## Authorization

Frontend route guards improve navigation and user experience.

They are not a substitute for backend authorization.
