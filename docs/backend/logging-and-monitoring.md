# Logging and Monitoring

The API uses **nestjs-pino** (`pino` + `pino-http`) as the process logger.

## Runtime configuration

| Variable     | Behavior                                                                                                                                            |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `LOG_LEVEL`  | Nest-style level: `fatal`, `error`, `warn`, `log`, `debug`, `verbose`. Mapped to pino (`log` → `info`; `verbose`/`debug` → `debug`). Default `log`. |
| `LOG_PRETTY` | When `true`, enables `pino-pretty` for local readability. Prefer `false` in production (JSON lines on stdout).                                      |

Bootstrap follows nestjs-pino:

- `bufferLogs` + `app.useLogger(app.get(Logger))` so Nest `Logger` calls (including jobs such as session cleanup) go through pino
- `LoggerErrorInterceptor` so `pino-http` access logs get the real exception on `res.err` instead of a synthetic `failed with status code 500`

## Request correlation

- Header: `x-request-id`
- If the client sends an allowlisted value (`A–Z`, `a–z`, `0–9`, `.`, `_`, `-`, max 128 chars), it is reused; otherwise the server generates a UUID
- The same id is returned on the response and attached to request logs as `requestId` / `req.id`

## HTTP access logs

`pino-http` logs method, URL, status, and response time.

- **Skipped:** `GET /{API_PREFIX}/health` (and bare `/health`)
- **Not logged:** request/response bodies or response headers (including `Set-Cookie`)
- Request serializer keeps `id`, `method`, and `url` only
- Response serializer keeps `statusCode` only

## Exception logging

| Layer                                       | Behavior                                                                                                        |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Module filters (auth, authorization, users) | Mapped domain errors: `warn` for 4xx, `error` (+ stack) for 5xx                                                 |
| `AllExceptionsFilter`                       | Catch-all for `HttpException` and unexpected errors; same level rules; unknown errors return a generic 500 body |
| `LoggerErrorInterceptor`                    | Assigns the thrown error to `res.err` for the access-log `err` field (nestjs-pino recommended)                  |

## Sensitive information

Pino redacts at least:

- `req.headers.authorization`, `req.headers.cookie`
- `res.headers["set-cookie"]`
- `req.body.password`, `req.body.token`, `accessToken`, `refreshToken`, `idToken`
- `*.password`, `*.token`, `*.accessToken`, `*.refreshToken`, `*.idToken`

Never log passwords, tokens, session cookies, API secrets, or payment details in application code either.

## Monitoring (out of scope for this wiring)

Production systems should still plan separately for:

- Deeper health checks (DB / dependencies)
- Error rates and latency SLOs
- Alerting, log retention, and tracing (Sentry / OpenTelemetry, etc.)
