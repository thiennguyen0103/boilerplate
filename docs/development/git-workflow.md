# Git Workflow

## Branching

Use short-lived branches for individual changes.

Suggested naming:

```text
feature/<short-description>
fix/<short-description>
refactor/<short-description>
docs/<short-description>
chore/<short-description>
```

## Commits

Use Conventional Commits. Lefthook enforces this on `commit-msg`.

Examples:

```text
feat: add user registration
fix: handle expired sessions
refactor: simplify user repository
docs: update backend architecture
test: add user use case tests
chore: update dependencies
```

## Git hooks (Lefthook)

The repo uses [Lefthook](https://lefthook.dev) (`lefthook.yml`):

| Hook         | Checks                             |
| ------------ | ---------------------------------- |
| `pre-commit` | `oxlint` + `oxfmt` on staged files |
| `commit-msg` | Conventional Commit subject        |
| `pre-push`   | `pnpm typecheck`                   |

Install after clone / `pnpm install` (via the `prepare` script), or run:

```bash
pnpm hooks:install
```

## Pull Requests

A pull request should include:

- Purpose and scope.
- Summary of changes.
- Relevant tests.
- Screenshots for UI changes where useful.
- Migration notes where applicable.
- Known limitations.

## Review

- Keep changes focused.
- Address security concerns.
- Verify tests and linting.
- Update documentation when necessary.
