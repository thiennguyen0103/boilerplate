# NestJS Conventions

## Naming

- Modules: `UsersModule`
- Controllers: `UsersController`
- Cross-module application facades: `UsersService`, `AuthService`, `StorageService`
- Use cases: `CreateUserUseCase`
- Request/response DTOs: `CreateUserDto`, `UserResponseDto`
- Repository ports: TypeScript interfaces such as `UserRepositoryPort` in `application/ports`
- Injection tokens: Symbols in `<module>.tokens.ts` (for example `USERS_TOKENS.USER_REPOSITORY`)

## Module Organization

Each business module should own its controllers, application use cases, domain logic, and infrastructure implementations.

HTTP files live under `presentation/http/` (controllers, dto, guards, filters, decorators). Do not nest an extra `controllers/` folder.

Use-case folders use bare kebab-case (`login/`, `link-google-account/`). Use-case files stay `*.use-case.ts`. Unit tests are colocated as `*.use-case.spec.ts`.

## Controllers

- Keep controllers thin.
- Validate incoming request data.
- Delegate to application use cases **or** to the module's application facade when the module exposes one for HTTP.
- Map DTOs at the presentation boundary; do not pass presentation DTO classes into application code.
- Map application results to HTTP responses.
- Avoid direct database queries in controllers.
- Annotate HTTP contracts per [`swagger.md`](./swagger.md).

## Cross-module vs HTTP entry

- **Inside a module's HTTP layer:** controllers may inject use cases directly (see `authorization`) or a thin facade (`auth`, `users`).
- **Across modules:** import only the exported application facade (for example `UsersService`). Never import another module's repository, TypeORM entity, or unexported use case.
- Facades exist to keep modular-monolith boundaries clear and to avoid Nest circular imports—not as a place for business rules.

## Providers

- Use constructor injection.
- Prefer explicit interfaces and tokens at architectural boundaries.
- Avoid unnecessary global providers.

## Persistence mapping

- Prefer a dedicated mapper when mapping is non-trivial (see `UserMapper`).
- A private `toDomain` / `toOrm` on the repository is fine for simple mappings.

## Configuration

- Use centralized configuration.
- Validate required environment variables at startup.
- Never hardcode secrets.

## Code Quality

- Prefer explicit types.
- Avoid `any`.
- Keep functions focused.
- Handle errors explicitly.
- Do not suppress lint errors without a valid reason.
