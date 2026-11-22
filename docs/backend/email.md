# Email module

Transactional email for the API. Consumers import `EmailModule` (global) and use `EmailService` (or inject `EMAIL_TOKENS.EMAIL_SENDER`).

## Configuration

| Variable        | Purpose                                       |
| --------------- | --------------------------------------------- |
| `EMAIL_ENABLED` | `true` → SMTP adapter; `false` → no-op logger |
| `EMAIL_FROM`    | From address (required when enabled)          |
| `SMTP_HOST`     | SMTP host (required when enabled)             |
| `SMTP_PORT`     | SMTP port (required when enabled)             |
| `SMTP_USER`     | SMTP user (required when enabled)             |
| `SMTP_PASSWORD` | SMTP password (required when enabled)         |
| `SMTP_SECURE`   | TLS when `true`                               |

## Behavior

- `EmailService.send({ to, subject, text, html? })` delegates to the configured adapter.
- With `EMAIL_ENABLED=false`, sends are logged and discarded so local/CI auth flows still run.
- Auth uses this module for email verification and password-reset messages. See `../authentication/authentication-setup.md`.
