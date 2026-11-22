# Database Seeding

## Purpose

Seeding provides predictable initial or test data.

## Guidelines

- Keep seed scripts repeatable where practical.
- Avoid inserting duplicate records.
- Separate development seed data from production initialization.
- Never commit real customer data or production secrets.
- Make destructive seed operations explicit.

## Current Seeds

- `pnpm db:seed` (`apps/api/src/database/seeds/authorization.seed.ts`): reference data for authorization: permissions, system roles, their grants, and the default `user` role for existing users. Repeatable. Required in every environment. See `../authentication/authorization.md`.
- `pnpm admin:grant <email>` (`apps/api/src/database/seeds/grant-super-admin.ts`): grants `super_admin` to an existing user.

## Seed Categories

- Reference data.
- Development fixtures.
- Test fixtures.
- Optional demo data.

## Testing

Tests should use isolated, controlled data and should not depend on manual database setup.
