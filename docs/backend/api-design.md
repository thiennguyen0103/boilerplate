# API Design Guidelines

## 1. General Principles

- Use REST conventions for HTTP APIs.
- Use nouns for resource paths.
- Use HTTP methods according to their semantics.
- Keep request and response structures consistent.
- Version APIs when a breaking contract change requires it.

## 2. Resource Naming

Prefer plural resource names.

Examples:

```text
GET    /api/v1/users
GET    /api/v1/users/:id
POST   /api/v1/users
PATCH  /api/v1/users/:id
DELETE /api/v1/users/:id
```

## 3. HTTP Methods

| Method | Purpose                                               |
| ------ | ----------------------------------------------------- |
| GET    | Retrieve resources                                    |
| POST   | Create resources or execute non-idempotent operations |
| PUT    | Replace a resource                                    |
| PATCH  | Partially update a resource                           |
| DELETE | Delete a resource                                     |

## 4. Response Design

Use consistent response structures. A single resource uses `{ "data": ... }`. A paginated collection uses `{ "data": ..., "meta": ... }`. An unpaginated list uses `{ "data": [...] }` and omits `meta`.

Example:

```json
{
  "data": {
    "id": "resource-id"
  }
}
```

For paginated responses:

```json
{
  "data": [],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 0
  }
}
```

## 5. HTTP Status Codes

- 200: Successful request.
- 201: Resource created.
- 204: Successful request without a response body.
- 400: Invalid request.
- 401: Unauthenticated.
- 403: Unauthorized.
- 404: Resource not found.
- 409: Conflict.
- 422: Semantically invalid input, when used by the API convention.
- 429: Too many requests.
- 500: Unexpected server error.

## 6. API Documentation

OpenAPI / Swagger house rules live in [`swagger.md`](./swagger.md) (tags, annotation bar, auth, enablement).

- Document endpoints when adding or changing them, per that standard.
- Describe request and response schemas with `@ApiProperty` on presentation DTOs.
- Document authentication and permission requirements.
- Document relevant error responses.
- Keep OpenAPI documentation synchronized with implementation.

## 7. Current endpoints

These routes exist today. Single resources use `{ "data" }`. Paginated collections use `{ "data", "meta" }`. Unpaginated lists use `{ "data": [...] }`.

| Method | Path                                      | Auth                   | Success                                                     |
| ------ | ----------------------------------------- | ---------------------- | ----------------------------------------------------------- |
| GET    | `/api/v1/health`                          | Public                 | `{ "status": "ok", "timestamp": "<iso>" }`                  |
| GET    | `/api/v1/users`                           | `users:read`           | `{ "data": [...], "meta": { "page", "limit", "total" } }`   |
| POST   | `/api/v1/users`                           | `users:create`         | `201` and `{ "data": user }`. `409` when the email exists.  |
| GET    | `/api/v1/users/:id`                       | Self or `users:read`   | `200` and `{ "data": user }`. `404` when the id is missing. |
| PATCH  | `/api/v1/users/:id`                       | Self or `users:update` | `200` and `{ "data": user \| null }`                        |
| PATCH  | `/api/v1/users/:id/status`                | `users:update`         | `200` and `{ "data": user \| null }`                        |
| DELETE | `/api/v1/users/:id`                       | `users:delete`         | `204` with no body. `404` when the id is missing.           |
| GET    | `/api/v1/admin/roles`                     | `roles:read`           | `{ "data": [...] }` with no `meta`.                         |
| GET    | `/api/v1/admin/users/:userId/roles`       | `roles:read`           | `{ "data": [...] }` with no `meta`.                         |
| GET    | `/api/v1/admin/users/:userId/permissions` | `roles:read`           | `{ "data": [...] }` with no `meta`.                         |

`GET /users` accepts `page` (default `1`) and `limit` (default `20`, max `100`), sorts by `createdAt` descending, and returns an empty `data` array when the page is past the end.

Auth routes live under `/api/v1/auth/*` (register, login, Google, refresh, logout, sessions, `/me`, email verification, password forgot/reset). See `../authentication/authentication-setup.md`. Role and permission rules are in `../authentication/authorization.md`.

## 8. Security

- Validate all input.
- Enforce authorization on the backend.
- Avoid exposing internal database structures.
- Avoid returning sensitive fields.
- Apply pagination and request limits where appropriate.
