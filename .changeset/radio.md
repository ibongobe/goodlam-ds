---
"@goodlam/spec": minor
"@goodlam/tokens": minor
"@goodlam/react": minor
"@goodlam/mcp": minor
---

Add Radio and RadioGroup (t62u): the control size follows the text size (11/13/15 → 14/16/18), states like Button plus invalid, the dot scales in with the emphasized easing; status placeholder until review.

- `@goodlam/tokens`: new `radio.*` component tokens (`--gd-radio-*`) with dark and high-contrast overrides.
- `@goodlam/react`: `Radio` and `RadioGroup` (Label on top, `size` cascades from the group, `orientation`), exported from `@goodlam/react` and `@goodlam/react/radio`.
- `@goodlam/spec`: `radio` entry in `components.json`, `rules/radio.rules.md` with its JSON mirror.
- `@goodlam/mcp`: `check_violations` component check for Radio (`radio-size-follows-text`).
