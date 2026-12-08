---
"@goodlam/spec": minor
"@goodlam/tokens": minor
"@goodlam/react": minor
"@goodlam/mcp": minor
---

Add Label (t62u): title 13/20 dark + optional description 11/18 gray, status placeholder until review.

- `@goodlam/tokens`: new `label.*` component tokens (`--gd-label-*`) with dark and high-contrast overrides; new `motion.*` base tokens (duration fast/base/slow, easing standard/emphasized, proposal) with a `prefers-reduced-motion` override that zeroes durations; HC fg role values made more contrasting than base (proposal); theme blocks now re-declare alias tokens that depend on overridden roles, so nested `data-theme` / `data-mode` subtrees resolve correctly.
- `@goodlam/react`: `Label` on React Aria Components (`description`, `showDescription`, `isDisabled`), exported from `@goodlam/react` and `@goodlam/react/label`.
- `@goodlam/spec`: `label` entry in `components.json`, `rules/label.rules.md` with its JSON mirror (incl. the high-contrast rule).
- `@goodlam/mcp`: generic `checkComponent` STRICT checks (`STRICT_CHECKS`); `check_violations` accepts `component` (`label-type-pairing` flags style overrides).
