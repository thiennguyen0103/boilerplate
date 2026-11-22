# Swagger / OpenAPI House Standard

OpenAPI in this repo is an **internal** contract for the customer and admin frontends, local onboarding, and “Try it out” during development. It is not a public partner API surface.

UI path: `/docs` (for example `http://localhost:3000/docs`). Global API prefix still applies to operations (`api/v1/...`).

Follow this document when adding or changing HTTP endpoints. Full endpoint annotation happens in focused PRs; this file is the source of truth for what “done” means.

## When the UI is enabled

| `SWAGGER_ENABLED` | Result                                     |
| ----------------- | ------------------------------------------ |
| unset             | On when `NODE_ENV` is not `production`     |
| `true` / `false`  | Explicit override (staging/prod emergency) |

Production default is **off**. Do not leave Swagger publicly reachable in production unless product explicitly requires it and access is controlled.

## Auth in OpenAPI

- Register **Bearer** auth in `DocumentBuilder` (access JWT).
- Protected routes use `@ApiBearerAuth()`.
- Public routes (`@Public()`) must not require Bearer in OpenAPI; say `Public` in `@ApiOperation`.

Refresh/logout flows use the **HttpOnly** cookie `refresh_token` (see `AUTH_REFRESH_TOKEN_COOKIE_NAME`). Do **not** add a Cookie security scheme for that cookie: Swagger UI cannot set HttpOnly cookies via Authorize, and a fake scheme misleads readers.

For cookie-backed routes in “Try it out”:

1. Call login/register/Google from the same browser origin as the API (or an allowed CORS origin with credentials).
2. The browser stores `refresh_token`.
3. Call refresh/logout; the cookie is sent automatically when credentials/same-site rules allow it.

Document cookie requirements in the operation description (for example `Requires refresh_token HttpOnly cookie`).

## Tags

One `@ApiTags(...)` per controller, named by module/area:

| Tag                | Controllers                                    |
| ------------------ | ---------------------------------------------- |
| `health`           | Health                                         |
| `auth`             | Auth (including email verify / password reset) |
| `users`            | Users                                          |
| `admin-roles`      | Admin roles list                               |
| `admin-user-roles` | Admin user roles / permissions                 |

Do not tag by audience (`Public` / `Admin`) as the primary grouping.

## Minimum annotation bar

Required when adding or changing an endpoint:

1. **Controller:** `@ApiTags`.
2. **Route:** `@ApiOperation` with a short `summary`.
3. **Auth:** `@ApiBearerAuth()` unless `@Public()`.
4. **Success:** `@ApiOkResponse` / `@ApiCreatedResponse` / `@ApiNoContentResponse` (or `@ApiResponse`) with the response type or schema.
5. **Errors:** document the statuses that callers should handle (typically `401`, `403`, `404`, `409`, plus `400` when validation matters).
6. **DTOs:** every request/response presentation DTO field uses `@ApiProperty` or `@ApiPropertyOptional` (manual — do not rely on the Nest Swagger CLI plugin).

### Permissions

There is no custom OpenAPI security scheme for permissions. Put the required permission in the operation description:

- `Requires users:read`
- `Self or users:update` (for `@SelfOrPermissions`)

### Example (illustrative only)

```ts
@ApiTags('users')
@Controller('users')
@UseGuards(PermissionsGuard, SelfOrPermissionsGuard)
export class UsersController {
  @Get(':id')
  @SelfOrPermissions(PERMISSIONS.USERS_READ)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Get a user by id',
    description: 'Self or users:read',
  })
  @ApiOkResponse({ type: UserResponseDto })
  @ApiResponse({ status: 401, description: 'Unauthenticated' })
  @ApiResponse({ status: 403, description: 'Insufficient permissions' })
  @ApiResponse({ status: 404, description: 'User not found' })
  getById(@Param('id') id: string) {}
}
```

```ts
export class CreateUserDto {
  @ApiProperty({ example: 'jane@example.com' })
  @IsEmail()
  email!: string;

  @ApiProperty({ minLength: 2, maxLength: 100 })
  @IsString()
  name!: string;
}
```

## Response and error shapes

Align with `api-design.md`:

- Single resources use `{ "data": ... }`.
- Paginated collections use `{ "data": [...], "meta": { ... } }`.
- Unpaginated lists use `{ "data": [...] }` and omit `meta`.

Error bodies vary by filter today. For OpenAPI descriptions, use this **documentation** shape unless the route already documents a specific body:

```json
{
  "statusCode": 403,
  "message": "Insufficient permissions"
}
```

Use `ErrorResponseDto` from `apps/api/src/shared/http/dto/error-response.dto.ts` for documented error responses unless a route needs a more specific body.

## Out of scope (for now)

- Nest Swagger CLI plugin / inference from `class-validator`
- Cookie security scheme in `DocumentBuilder`
- Exporting `openapi.json` as a CI artifact

Auth, users, authorization, and health HTTP surfaces are annotated with request/response DTO classes. Keep new endpoints at the same bar.

## Checklist (PR review)

- [ ] `SWAGGER_ENABLED` behavior respected (no accidental prod exposure)
- [ ] Controller has `@ApiTags`
- [ ] Each changed route has `@ApiOperation`, auth marker, success + relevant errors
- [ ] Presentation DTOs use `@ApiProperty` / `@ApiPropertyOptional`
- [ ] Permissions / self-or called out in the description when guards apply
- [ ] Cookie-backed auth routes explain the refresh cookie in the description
