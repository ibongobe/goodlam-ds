---
"@goodlam/spec": minor
"@goodlam/tokens": minor
"@goodlam/react": minor
"@goodlam/mcp": minor
---

Add Switch (t62u): on/off that applies immediately, sizes 16/20/24, no text (aria-label or aria-labelledby), states like Button; the thumb slides and stretches while pressed with the emphasized easing; status placeholder until review.

- `@goodlam/tokens`: new `switch.*` component tokens (`--gd-switch-*`) with dark and high-contrast overrides; switch contrast test (off track below 3:1 in base themes, reported).
- `@goodlam/react`: `Switch` (`size`), exported from `@goodlam/react` and `@goodlam/react/switch`.
- `@goodlam/spec`: `switch` entry in `components.json`, `rules/switch.rules.md` with its JSON mirror.
- `@goodlam/mcp`: `check_violations` component check for Switch (`switch-size-follows-text`).
