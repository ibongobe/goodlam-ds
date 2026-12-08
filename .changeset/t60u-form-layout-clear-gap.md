---
"@goodlam/spec": minor
"@goodlam/tokens": minor
"@goodlam/react": minor
"@goodlam/mcp": minor
---

TextField t60u, Button icon gap, form layout and high contrast.

- Button: the icon-to-label distance shrinks (visual change): `button.size.N.gap` is now `{size.2}` for sizes 48 to 32 and `{size.0}` for 28, so the effective distance is 8 px at size 40 (was 14), 8 at 48 and 44, 6 at 36 and 32, 4 at 28.
- TextField: `iconAfter` returns, separate from `slotAfter`. Element order: icon before, slot before, input, clear, slot after, icon after. While `isPending` the spinner takes the icon-after place.
- TextField: the clear button is a plain `<button type="button" aria-label="Clear">` with a 24 x 24 px invisible hit area (`text-field.clear.hit-size`) around a 14 px light gray circle; it returns focus to the input. The label is 13 px (body-secondary) at every size. The TextField size limit is back to 20 kB.
- Rules: `button-rounded-next-to-field` becomes the general option `button-shape-rounded-option`; new `button-high-contrast` and `text-field-high-contrast` rules; new `form-layout` rules (`form.gap.vertical` = 16 px) with an MCP `formLayout` check.
- Themes: high-contrast component values for the field stroke, the outline Button border and the clear circle (derived, waiting for review).
