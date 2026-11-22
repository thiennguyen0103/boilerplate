# Authorization

The `authorization` module (`apps/api/src/modules/authorization`) implements role-based access control. Routes are protected by **permissions**, never by role names.

## Model

- A **permission** is a code such as `users:read`.
- A **role** groups permissions. Users can have several roles; their permissions are the union.
- The catalog lives in `domain/constants/permissions.ts`: `PERMISSION_CATALOG`, `SYSTEM_ROLES` and `DEFAULT_ROLE_PERMISSIONS`.

| Role          | Purpose                                               |
| ------------- | ----------------------------------------------------- |
| `user`        | Default role. Assigned automatically on sign-up       |
| `moderator`   | Read users                                            |
| `admin`       | Manage users and assign non-administrative roles      |
| `super_admin` | Every permission, including managing the `admin` role |

Permissions are read from the database on every request, so role changes apply immediately without waiting for the access token to expire.

## Setup

```bash
pnpm db:run                      # creates the roles, permissions, role_permissions and user_roles tables
pnpm db:seed                     # inserts the catalog and gives every existing user the `user` role
pnpm admin:grant you@example.com # makes an existing user super_admin
```

The seed is idempotent: run it again after changing the catalog. It adds new permissions and role grants. It does not remove permissions you deleted from the catalog; remove those with a migration.

Sign-up fails with a `DEFAULT_ROLE_MISSING` error if the seed has not run.

`super_admin` cannot be granted through the API. Use `pnpm admin:grant` with database access. The user must register first.

## Protecting a route

```ts
@Controller('reports')
@UseGuards(PermissionsGuard)
export class ReportsController {
  @Get()
  @Permissions(PERMISSIONS.USERS_READ)
  list() {}
}
```

`AccessTokenGuard` runs globally first, so permission guards always see the authenticated user. Routes without `@Permissions` are not restricted by `PermissionsGuard`. `AuthorizationModule` is global, so any module can use `PermissionsGuard` and `SelfOrPermissionsGuard` without importing it.

### Self or permission

Some routes allow the resource owner **or** a caller with a permission (for example `GET /users/:id`). Use `@SelfOrPermissions` instead of putting that check in the controller:

```ts
@Controller('users')
@UseGuards(PermissionsGuard, SelfOrPermissionsGuard)
export class UsersController {
  @Get(':id')
  @SelfOrPermissions(PERMISSIONS.USERS_READ)
  getById(@Param('id') id: string) {}

  // Optional: compare against a different route param
  // @SelfOrPermissions(PERMISSIONS.USERS_READ, { param: 'userId' })
}
```

`SelfOrPermissionsGuard` is a no-op when the handler has no `@SelfOrPermissions` metadata. Do not put both `@Permissions` and `@SelfOrPermissions` on the same handler; pick one.

## Role assignment rules

`RoleAssignmentPolicy` applies to `POST /admin/users/:userId/roles` and `DELETE /admin/users/:userId/roles/:roleId`:

- Nobody can change their own roles.
- `super_admin` cannot be assigned or removed through the API.
- `admin` requires `roles:assign-admin`, which only `super_admin` has.
- Every other role requires `roles:assign`.

## Endpoints

| Method and path                             | Permission                     |
| ------------------------------------------- | ------------------------------ |
| `GET /admin/roles`                          | `roles:read`                   |
| `GET /admin/users/:userId/roles`            | `roles:read`                   |
| `GET /admin/users/:userId/permissions`      | `roles:read`                   |
| `POST /admin/users/:userId/roles`           | `roles:assign` (+ policy)      |
| `DELETE /admin/users/:userId/roles/:roleId` | `roles:assign` (+ policy)      |
| `POST /users`                               | `users:create`                 |
| `GET /users`                                | `users:read`                   |
| `GET /users/:id`                            | Own profile, or `users:read`   |
| `PATCH /users/:id`                          | Own profile, or `users:update` |
| `PATCH /users/:id/status`                   | `users:update`                 |
| `DELETE /users/:id`                         | `users:delete`                 |

`GET /auth/me` returns the current user's `roles` and `permissions` for the frontends. Use them to show or hide UI only; the API enforces every check server-side.

The `profile:*` and `sessions:*` permissions are in the catalog but not enforced yet: users can always read their own profile and manage their own sessions.
