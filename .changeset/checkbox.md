---
"@goodlam/spec": minor
"@goodlam/tokens": minor
"@goodlam/react": minor
"@goodlam/mcp": minor
---

Add Checkbox and CheckboxGroup (t62u): the control size follows the text size (11/13/15 → 14/16/18), states like Button plus invalid, checked and indeterminate marks drawn with motion tokens; status placeholder until review.

- `@goodlam/tokens`: new `checkbox.*` component tokens (`--gd-checkbox-*`) with dark and high-contrast overrides; new base `motion.scale.pressed` (0.92, proposal); controls contrast test (unselected outline below 3:1 in base themes, reported).
- `@goodlam/react`: `Checkbox` and `CheckboxGroup` (Label on top, `size` cascades from the group, `orientation`), exported from `@goodlam/react` and `@goodlam/react/checkbox`.
- `@goodlam/spec`: `checkbox` entry in `components.json`, `rules/checkbox.rules.md` with its JSON mirror.
- `@goodlam/mcp`: `check_violations` component check for Checkbox (`checkbox-size-follows-text`).
- t70u (Evgeny, accepted): the unselected Checkbox / Radio stroke is the TextField stroke (`bg.color.index-4`, 1 px); in high contrast it is just darker (`fg.color.muted`) and 1.5 px (new base `border-width.1-5`).
- t71u (Evgeny): an unselected Checkbox / Radio on hover and pressed gets a solid fill visibly darker than the default and subtle backgrounds (`checkbox|radio.unchecked.hover|pressed.background`; replaces `unchecked.state-layer`); test added.
