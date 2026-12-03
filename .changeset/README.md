# Changesets

Release notes and version bumps for the publishable packages (`@goodlam/spec`, `@goodlam/tokens`, `@goodlam/react`, `@goodlam/mcp`).

1. After a user-facing change, run `pnpm changeset` and describe the change. Commit the generated file in `.changeset/`.
2. Push to `master`. The Release workflow (`.github/workflows/release.yml`) opens or updates a Version Packages pull request, which bumps versions and writes changelogs.
3. When that pull request is merged, the same workflow runs `pnpm release` (build, then `changeset publish`) and publishes `@goodlam/spec`, `@goodlam/tokens`, `@goodlam/react`, and `@goodlam/mcp` to npm.
