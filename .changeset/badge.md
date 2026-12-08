---
"@goodlam/spec": minor
"@goodlam/tokens": minor
"@goodlam/react": minor
"@goodlam/mcp": minor
---

Add Badge (t62u): rounded pill, sizes 16/20/24/28, six colors (neutral, danger, warning, success, violet, blue), filled and tinted, optional bullet; status placeholder until review. Label details and motion tokens accepted (t62u follow-up).

- `@goodlam/tokens`: new `badge.*` component tokens (`--gd-badge-*`) with dark and high-contrast overrides; new base hue-alpha tints (`color.<hue>-alpha.15|25`); motion tokens accepted, with standard easing for color/state changes and emphasized easing for movement/appearance; badge contrast test (white on orange 600 / green 600 below AA, reported).
- `@goodlam/react`: `Badge` (`variant`, `appearance`, `size`, `bullet`), exported from `@goodlam/react` and `@goodlam/react/badge`; enters with a fade + scale through `@starting-style`.
- `@goodlam/spec`: `badge` entry in `components.json`, `rules/badge.rules.md` with its JSON mirror; Label rules accepted.
- `@goodlam/mcp`: `check_violations` component check for Badge (`badge-tokens-only`).
