# Environment Variables

## Principles

- Keep environment-specific configuration outside source code.
- Provide `.env.example` files with safe placeholder values.
- Never commit actual secrets.
- Validate required configuration at application startup.
- Document the purpose of each variable.

## Current files

Each app owns its environment. Copy `apps/api/.env.example`, `apps/web/.env.example`, and `apps/admin/.env.example` beside those apps. There is no shared env file at the repository root.

The API reads only `apps/api/.env`. Existing process variables win. `ConfigModule` validates that file with Zod in `apps/api/src/config/env.schema.ts` before the rest of the app boots. Nest code reads the nested result through `ConfigService` (`app`, `database`, `auth`, `cors`, and the groups below). The TypeORM CLI, run from the API package, loads the same file and calls the same validator. Invalid configuration throws before the process continues.

Blank or whitespace-only values are treated as unset. In production, `APP_URL`, `WEB_ORIGIN`, and `ADMIN_ORIGIN` must use HTTPS.

Local ports:

| App               | Port   |
| ----------------- | ------ |
| API               | `3000` |
| Customer frontend | `3001` |
| Admin frontend    | `3002` |

PostgreSQL in `docker-compose.yml` uses database `app`, user `app`, and password `app`. The API example uses those values.

### API

| Variable                            | Purpose                                                                                                                                    |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `NODE_ENV`                          | `development`, `test`, or `production`. Default `development`                                                                              |
| `APP_NAME`                          | API and OpenAPI title. Default `Boilerplate API`                                                                                           |
| `APP_DESCRIPTION`                   | OpenAPI description. Default `NestJS Clean Architecture API`                                                                               |
| `SWAGGER_ENABLED`                   | `true` / `false`. Unset = enable `/docs` when `NODE_ENV` is not `production`. Read as `swagger.enabled`                                    |
| `PORT`                              | API listen port, integer from 1 through 65535. Default `3000`. Read as `app.port`                                                          |
| `API_PREFIX`                        | Global route prefix, without a leading slash. Default `api/v1`. Read as `app.prefix`                                                       |
| `APP_URL`                           | Public API origin. Default `http://localhost:3000`                                                                                         |
| `TRUST_PROXY`                       | Express `trust proxy`: `true`, `false`, a hop count such as `1`, or an address list. Default unset (`false`)                               |
| `DATABASE_HOST`                     | PostgreSQL host. Required                                                                                                                  |
| `DATABASE_PORT`                     | PostgreSQL port. Default `5432`                                                                                                            |
| `DATABASE_NAME`                     | PostgreSQL database name. Required                                                                                                         |
| `DATABASE_USER`                     | PostgreSQL user. Required                                                                                                                  |
| `DATABASE_PASSWORD`                 | PostgreSQL password. Required                                                                                                              |
| `DATABASE_SSL`                      | `true` or `false`. Default `false`                                                                                                         |
| `DATABASE_LOGGING`                  | Log SQL when `true`. Default `false`                                                                                                       |
| `DATABASE_POOL_MIN`                 | TypeORM pool minimum. Default `2`. Cannot exceed `DATABASE_POOL_MAX`                                                                       |
| `DATABASE_POOL_MAX`                 | TypeORM pool maximum. Default `10`                                                                                                         |
| `DATABASE_CONNECT_TIMEOUT_MS`       | Connection timeout in milliseconds. Default `10000`                                                                                        |
| `AUTH_ACCESS_TOKEN_SECRET`          | Access token signing secret, at least 32 characters. Required                                                                              |
| `AUTH_ACCESS_TOKEN_EXPIRES_IN`      | Access token lifetime, such as `15m`. Default `15m`                                                                                        |
| `AUTH_REFRESH_TOKEN_TTL_DAYS`       | Refresh session and cookie lifetime in days, 1 through 90. Default `30`                                                                    |
| `AUTH_EMAIL_VERIFICATION_TTL_HOURS` | Email verification token lifetime in hours, 1 through 168. Default `24`                                                                    |
| `AUTH_PASSWORD_RESET_TTL_MINUTES`   | Password reset token lifetime in minutes, 5 through 1440. Default `60`                                                                     |
| `AUTH_REFRESH_TOKEN_COOKIE_NAME`    | Refresh token cookie name. Default `refresh_token`                                                                                         |
| `AUTH_COOKIE_SECURE`                | `Secure` on the refresh cookie. Forced `true` when `NODE_ENV=production`; set `true` for local HTTPS. `SameSite=none` also requires Secure |
| `AUTH_COOKIE_SAME_SITE`             | Refresh cookie `SameSite`: `strict`, `lax`, or `none`. Default `lax`. `none` requires Secure                                               |
| `AUTH_COOKIE_DOMAIN`                | Refresh cookie `Domain`. Optional; unset means the API host only                                                                           |
| `GOOGLE_CLIENT_ID`                  | Google OAuth client id. Optional; Google routes return `503` without it. Must be set together with the secret                              |
| `GOOGLE_CLIENT_SECRET`              | Google OAuth client secret. Optional                                                                                                       |
| `WEB_ORIGIN`                        | Customer app origin allowed by CORS. Required `http` or `https` URL                                                                        |
| `ADMIN_ORIGIN`                      | Admin origin allowed by CORS. Required `http` or `https` URL                                                                               |
| `CORS_ALLOWED_ORIGINS`              | Extra comma-separated `http` or `https` origins. The web and admin origins are always included                                             |
| `LOG_LEVEL`                         | Nest level for nestjs-pino: `fatal`…`verbose`. Default `log` (`log` → pino `info`)                                                         |
| `LOG_PRETTY`                        | `pino-pretty` when `true`. Default `false` (JSON lines). See `docs/backend/logging-and-monitoring.md`                                      |
| `RATE_LIMIT_TTL`                    | Global rate-limit window in milliseconds for `ThrottlerGuard`. Default `60000`                                                             |
| `RATE_LIMIT_MAX`                    | Requests allowed per client IP per window on every route. Default `100`. Store is in-memory per process                                    |
| `REDIS_ENABLED`                     | Require Redis settings when `true`. Default `false`. No module connects yet                                                                |
| `REDIS_URL`                         | Redis connection URL. Required when Redis is enabled unless host and port are set                                                          |
| `REDIS_HOST`                        | Redis host. Used with `REDIS_PORT` when `REDIS_URL` is blank                                                                               |
| `REDIS_PORT`                        | Redis port                                                                                                                                 |
| `REDIS_PASSWORD`                    | Redis password. Optional                                                                                                                   |
| `EMAIL_ENABLED`                     | Use SMTP when `true`; otherwise the no-op mailer logs and skips send. Default `false`                                                      |
| `EMAIL_FROM`                        | From address. Required when email is enabled                                                                                               |
| `SMTP_HOST`                         | SMTP host. Required when email is enabled                                                                                                  |
| `SMTP_PORT`                         | SMTP port. Required when email is enabled                                                                                                  |
| `SMTP_USER`                         | SMTP user. Required when email is enabled                                                                                                  |
| `SMTP_PASSWORD`                     | SMTP password. Required when email is enabled                                                                                              |
| `SMTP_SECURE`                       | Use TLS when `true`. Default `false`                                                                                                       |
| `STORAGE_PROVIDER`                  | `local`, `s3`, or `cloudinary`. Default `local`. Selects the `StorageModule` adapter                                                       |
| `STORAGE_LOCAL_DIRECTORY`           | Local upload directory. Default `./uploads`                                                                                                |
| `STORAGE_MAX_UPLOAD_BYTES`          | Max object size for `put`. Default `10485760` (10 MiB)                                                                                     |
| `STORAGE_PUBLIC_BASE_URL`           | Optional public/CDN base URL for `StorageService.resolvePublicUrl`                                                                         |
| `S3_REGION`                         | Required when `STORAGE_PROVIDER=s3`                                                                                                        |
| `S3_BUCKET`                         | Required when `STORAGE_PROVIDER=s3`                                                                                                        |
| `S3_ACCESS_KEY_ID`                  | Optional with secret; omit both to use the AWS default credential chain                                                                    |
| `S3_SECRET_ACCESS_KEY`              | Optional with access key; must be set together                                                                                             |
| `S3_ENDPOINT`                       | Optional `http` or `https` S3 endpoint (MinIO/LocalStack). Blank is unset                                                                  |
| `S3_FORCE_PATH_STYLE`               | Path-style S3 URLs when `true`. Default `false`                                                                                            |
| `CLOUDINARY_CLOUD_NAME`             | Required when `STORAGE_PROVIDER=cloudinary`                                                                                                |
| `CLOUDINARY_API_KEY`                | Required when `STORAGE_PROVIDER=cloudinary`                                                                                                |
| `CLOUDINARY_API_SECRET`             | Required when `STORAGE_PROVIDER=cloudinary`                                                                                                |

### Customer frontend

The Next.js app does not use the API schema. It reads:

| Variable              | Purpose                                                                                    |
| --------------------- | ------------------------------------------------------------------------------------------ |
| `NEXT_PUBLIC_API_URL` | Browser-visible API base URL, including `/api/v1`. The dev server is pinned to port `3001` |

Do not put `AUTH_ACCESS_TOKEN_SECRET` in the customer app environment. The browser bundle can only see `NEXT_PUBLIC_` variables, and the secret belongs on the API.

### Admin frontend

Vite serves the admin app on port `3002`. Vite exposes only `VITE_` variables to the browser.

| Variable        | Purpose                                                                                      |
| --------------- | -------------------------------------------------------------------------------------------- |
| `VITE_APP_NAME` | Label on the sign-in screen, breadcrumb, and document title. Defaults to `Admin` when unset. |
| `VITE_API_URL`  | Reserved API base URL, including `/api/v1`. The shell does not call it yet.                  |

## Security

- Use separate credentials for development, testing, and production.
- Use a secret manager in production where available.
- Rotate credentials when compromised.
- Do not expose server-only variables to browser bundles.

## Changes

When adding a new variable:

1. Add it to the relevant example environment file.
2. Add validation.
3. Document its purpose.
4. Update deployment configuration.
5. Verify behavior when the variable is missing.
