---
"@goodlam/spec": minor
"@goodlam/tokens": minor
"@goodlam/mcp": minor
---

Form layout t66u (accepted by Evgeny): input + button row gap = the button group gap (`form.gap.row` = `button.group.gap.N`, 8 px at 40); input + text in a row at least 16 px (`form.gap.input-text`); the 16 px vertical gap is measured between whole field blocks including helper text; last field to form actions 32 px (`form.gap.actions`); sections 32 px (`form.gap.section`); a button in a row always aligns to the field box (STRICT). MCP `formLayout` gains `between`, `size`, `actionsGap`, `sectionGap` and `buttonAlignment`.

Clear circle: solid light gray instead of a translucent fill: `color.neutral.150` (light), `color.neutral.700` (dark); high contrast keeps `fg.color.muted`.
