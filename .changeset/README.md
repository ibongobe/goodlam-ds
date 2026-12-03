# Changesets

Release notes and version bumps for the publishable packages (`@goodlam/spec`, `@goodlam/tokens`, `@goodlam/react`, `@goodlam/mcp`).

1. After a user-facing change, run `pnpm changeset` and describe the change. Commit the generated file in `.changeset/`.
2. To prepare a release, run `pnpm version:packages` (runs `changeset version`): it bumps versions and writes CHANGELOG.md files.
3. Publishing to npm is a separate step and waits for Evgeny's explicit yes: `pnpm release` (builds, then `changeset publish`).
