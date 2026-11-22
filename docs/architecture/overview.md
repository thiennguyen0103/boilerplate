# System Architecture Overview

## 1. Purpose

This document describes the high-level architecture of the application.

The project uses a monorepo to manage multiple applications and shared packages.

## 2. Technology Stack

| Layer             | Technology                            |
| ----------------- | ------------------------------------- |
| Customer frontend | Next.js                               |
| Admin frontend    | React + Vite                          |
| Backend           | NestJS                                |
| Architecture      | Clean Architecture + Modular Monolith |
| Authentication    | Custom `auth` module (JWT + refresh)  |
| ORM               | TypeORM                               |
| Database          | PostgreSQL                            |
| Package manager   | pnpm workspaces                       |
| Linting           | oxlint                                |
| Testing           | Jest unit tests and a health e2e test |
| Containerization  | Docker                                |

## 3. Application Architecture

The system consists of three main applications.

### Customer Application

- Built with Next.js.
- The starter ships a public home page, `/login`, `/register`, `/account`, `/verify-email`, and `/reset-password`, plus Axios (`src/lib/api-client.ts`), TanStack Query (`src/lib/query-client.ts` + `app/providers.tsx`), and `src/lib/auth-client.ts`.
- Feature folders and Zustand are the convention for new shared client state.
- Communicates with the backend through HTTP APIs.

### Admin Application

- Built with React, Vite, Tailwind CSS v4, and the shadcn registry.
- TanStack Router serves `/login` and `/`. `/` sits behind a pathless layout. `beforeLoad` restores the API session from the refresh cookie and sends anonymous visitors to `/login`.
- That guard is navigation only. Axios and TanStack Query are installed via `AppProviders`. Dashboard figures are sample data.

### Backend Application

- Built with NestJS.
- Exposes REST APIs.
- Uses a modular monolith architecture.
- Applies Clean Architecture within business modules.
- Handles authentication, authorization, business logic, and persistence.

## 4. High-Level Communication

The customer frontend and the admin app call the backend over HTTP. The backend remains the authorization boundary.

The backend communicates with PostgreSQL through TypeORM.

Authentication is handled by the API's `auth` module: short-lived JWT access tokens, rotating refresh tokens in an `HttpOnly` cookie, and Google sign-in. See `../authentication/authentication-setup.md`. Application-specific authorization is enforced by the backend.

## 5. Architectural Principles

- Separation of concerns.
- Dependency inversion.
- Explicit module boundaries.
- Business logic independent of framework details.
- Validation at system boundaries.
- Centralized error handling.
- Consistent API contracts.
- Testable business logic.
- Secure-by-default configuration.

## 6. Monorepo Structure

```text
apps/
├── api/
├── web/
└── admin/

packages/
└── shared-types/

docs/
```

## 7. Architecture Boundaries

- The backend owns business rules and data integrity.
- The frontend owns presentation and user interaction.
- The admin application is a separate client, not a trusted security boundary.
- Shared packages contain reusable contracts and utilities, not duplicated business logic.
- Database access must remain inside backend infrastructure code.
