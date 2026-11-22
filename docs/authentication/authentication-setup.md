# Authentication Setup

## 1. Overview

The API implements authentication in the `auth` module (`apps/api/src/modules/auth`). There is no external auth framework.

- Short-lived JWT access tokens, sent as `Authorization: Bearer <token>`.
- Opaque, random refresh tokens, stored in an `HttpOnly` cookie and rotated on every refresh.
- Email and password sign-in, with Argon2id password hashing.
- Google sign-in with a Google ID token, plus linking and unlinking Google on an existing account.
- Email verification and password reset via opaque one-time tokens and the `email` module (SMTP when `EMAIL_ENABLED=true`, otherwise a no-op logger).

The backend remains responsible for application-specific authorization.

## 2. Tokens

| Token                | Format          | Lifetime                                   | Storage                                                  |
| -------------------- | --------------- | ------------------------------------------ | -------------------------------------------------------- |
| Access token         | HS256 JWT       | `AUTH_ACCESS_TOKEN_EXPIRES_IN` (`15m`)     | Client memory only. Never `localStorage`                 |
| Refresh token        | 64 random bytes | `AUTH_REFRESH_TOKEN_TTL_DAYS` (`30`)       | `HttpOnly` cookie; only its SHA-256 hash in the database |
| Email verify token   | Opaque random   | `AUTH_EMAIL_VERIFICATION_TTL_HOURS` (`24`) | SHA-256 hash in `auth_tokens` (`email_verification`)     |
| Password reset token | Opaque random   | `AUTH_PASSWORD_RESET_TTL_MINUTES` (`60`)   | SHA-256 hash in `auth_tokens` (`password_reset`)         |

The access token carries `sub` (user ID), `email`, and `sessionId`. It is signed with `AUTH_ACCESS_TOKEN_SECRET` and verified with the `APP_NAME` issuer.

The refresh cookie is named by `AUTH_REFRESH_TOKEN_COOKIE_NAME`, scoped to `/<API_PREFIX>/auth`, uses `AUTH_COOKIE_SAME_SITE` and `AUTH_COOKIE_SECURE`, and sets `Domain` only when `AUTH_COOKIE_DOMAIN` is configured. Auth responses include `expiresIn` as the access-token lifetime in seconds.

## 3. Sessions

Each sign-in creates a row in `refresh_sessions`. Refreshing rotates the session's token hash and records the previous hash in `refresh_token_history`.

Presenting a refresh token that was already rotated is treated as theft: the session is revoked and the request fails with `401`.

Logout revokes the current session. Logout-all revokes every session for the user. Users can list their active sessions and revoke one or all others.

A daily job (`SessionCleanupJob`, 03:00) deletes expired sessions and their history. Revoked sessions are kept until they expire so reuse detection still works.

### Access token lifetime trade-off

Access tokens are not checked against the database. After logout, revocation, or a user being disabled, an already-issued access token stays valid until it expires (15 minutes by default). Refreshing fails immediately. Keep `AUTH_ACCESS_TOKEN_EXPIRES_IN` short. If a use case needs instant revocation, add a session check to `AccessTokenGuard`.

## 4. Route protection

`AccessTokenGuard` is registered globally. Every route requires a valid access token unless the route or controller is marked with `@Public()`.

Public routes: `GET /health`, `POST /auth/register`, `POST /auth/login`, `POST /auth/google`, `POST /auth/refresh`, `POST /auth/logout`, `POST /auth/email/verification/request`, `POST /auth/email/verification/confirm`, `POST /auth/password/forgot`, `POST /auth/password/reset`.

Authentication only identifies the user. Permission checks are described in `authorization.md`. Unverified email addresses can still sign in; verification only flips `emailVerified`.

## 5. Email verification and password reset

Register creates an unverified user and enqueues a verification email (no-op when `EMAIL_ENABLED=false`). Links in mail use `WEB_ORIGIN` with `/verify-email?token=…` and `/reset-password?token=…`. The customer app reads that query token and posts it when the visitor submits the form. The token is not sent on page load, so a one-time link is not consumed twice. The same paths show the request form when `token` is absent. The API accepts the raw token in JSON.

| Method | Path                               | Behavior                                                                                    |
| ------ | ---------------------------------- | ------------------------------------------------------------------------------------------- |
| `POST` | `/auth/email/verification/request` | Always `204`. Sends mail only for an existing unverified account.                           |
| `POST` | `/auth/email/verification/confirm` | `204` on success. Invalid/expired/used token → `400`.                                       |
| `POST` | `/auth/password/forgot`            | Always `204`. Sends mail only when the user has a password hash.                            |
| `POST` | `/auth/password/reset`             | `204` on success; updates password and revokes all refresh sessions. Invalid token → `400`. |

Request and forgot responses do not reveal whether the email exists. Issuing a new token deletes unused tokens of the same purpose for that user. Credential routes share the 10/minute throttle with login/register.

## 6. Google sign-in

The customer web app can show Google Identity Services when `NEXT_PUBLIC_GOOGLE_CLIENT_ID` is set (same value as `GOOGLE_CLIENT_ID`). The client obtains a Google ID token and posts it to `POST /auth/google`. The API verifies it against `GOOGLE_CLIENT_ID` and requires `email_verified`.

- A Google account already linked to a user signs that user in.
- Otherwise, an existing user with the same email is linked only if that user's email is verified. Otherwise the API returns `409 OAUTH_ACCOUNT_LINK_REQUIRED`, and the user must sign in and link Google from their account.
- Otherwise, a new user is created with a verified email and no password.

When `GOOGLE_CLIENT_ID` is not set, Google routes return `503`.

## 7. Rate limiting

`ThrottlerGuard` applies `RATE_LIMIT_MAX` requests per `RATE_LIMIT_TTL` milliseconds to every route. Register, login, and Google sign-in are limited to 10 requests per minute per client IP.

The throttler stores counters in memory. Run a shared store such as Redis before scaling to more than one API instance. Behind a proxy, set `TRUST_PROXY` so limits and session IP addresses use the client IP.

## 8. Database

The `users`, `refresh_sessions`, `refresh_token_history`, `oauth_accounts`, and `auth_tokens` tables are TypeORM entities managed by the migrations in `apps/api/src/database/typeorm/migrations`. Role and permission tables are covered in `authorization.md`.

## 9. Production checklist

- [ ] Strong `AUTH_ACCESS_TOKEN_SECRET` (at least 32 characters) from a secret manager.
- [ ] HTTPS enabled, so the refresh cookie is `Secure`.
- [ ] CORS origins restricted.
- [ ] `TRUST_PROXY` set to match the load balancer.
- [ ] Shared rate-limit store if running more than one instance.
- [ ] Migrations applied and `pnpm db:seed` run.
- [ ] A `super_admin` granted with `pnpm admin:grant`.
- [ ] `EMAIL_ENABLED=true` with real SMTP when verification/reset mail must leave the server.
