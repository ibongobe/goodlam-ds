---
"@goodlam/spec": minor
"@goodlam/tokens": minor
"@goodlam/react": minor
"@goodlam/mcp": minor
---

t59u: Inter, 13 px body text, shared size table, TextField sizes / clear / slots, Button `shape`.

Breaking for consumers on 0.x (minor bump):

- `@goodlam/tokens`: body text steps move to 9/14, 11/18, 13/20, 15/22, 17/24 (were 10/16, 12/18, 14/20, 16/22, 18/24); new base `font.size.{9,11,13,15,17}` and `radius.14`. Button icon sizes follow the text (48/44 → 20, 40/36/32 → 18, 28 → 16). New `button.size.N.{pill,rounded}.border.radius`. TextField tokens are now per size (`text-field.size.N.*`); the single `text-field.height`, `padding-inline`, `icon.size`, `border.radius` and input font tokens are removed. Light field fill = `bg.color.default` (dark unchanged). New `text-field.clear.*`.
- `@goodlam/react`: `TextField` gets `size` (48–28, default 40), `slotBefore`, `slotAfter` (replaces `iconAfter`), a clear button (`isClearable`, default true) and exports `textFieldVars`. `Button` gets `shape` (`"pill"` default, `"rounded"`) and exports `ButtonShape`. TextField size budget 24 kB (was 20 kB; RAC Button for clear).
- `@goodlam/spec`: `sizeScale` table in `components.json` (checked by `pnpm validate`), `a11y.clear`, Button `shape` axis, TextField sizes / anatomy / clear; rules: `text-field-single-size` replaced by `text-field-designed-sizes`, `text-field-icon-size-follows-text`, `text-field-row-same-size`, plus `text-field-clear-when-filled`, `button-icon-size-follows-text`, `button-rounded-next-to-field`.
- `@goodlam/mcp`: `get_component_rules` returns `sizeScale`; `check_violations` checks TextField designed sizes, icon size and same-size rows, and Button icon size.
