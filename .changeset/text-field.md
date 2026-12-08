---
"@goodlam/spec": minor
"@goodlam/tokens": minor
"@goodlam/react": minor
"@goodlam/mcp": minor
---

Add TextField (t57u), one size (40), status placeholder until review.

- `@goodlam/tokens`: new `text-field.*` component tokens (`--gd-text-field-*`) aliased to base, role and typography, with dark and dark high-contrast overrides.
- `@goodlam/react`: `TextField` on React Aria Components (`label`, `placeholder`, `description`, `errorMessage`, `iconBefore`, `iconAfter`, `isInvalid`, `isDisabled`, `isPending`, `isSkeleton`), exported from `@goodlam/react` and `@goodlam/react/text-field`.
- `@goodlam/spec`: `text-field` entry in `components.json`, `rules/text-field.rules.md` with its JSON mirror, and an optional `fields` array in the rules schema.
- `@goodlam/mcp`: TextField rules in the catalog; `check_violations` accepts `textField` and flags sizes other than 40 (`text-field-single-size`).
