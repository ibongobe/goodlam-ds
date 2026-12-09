---
"@goodlam/tokens": minor
"@goodlam/spec": minor
"@goodlam/react": minor
"@goodlam/mcp": minor
---

Layout decisions (t73u). Accepted: compact controls 32, boards scroll sideways on phones, max content width 1536, sharp-style buttons Rounded in Figma. New proposals: `status.<success|warning|danger|info|neutral>.<foreground|background|solid>` and `viz.1`–`viz.8` role tokens (light, dark, high contrast; contrast-tested) replace `layout.data.*` and `layout.chart.series.*`; the icon rail shows search as a Tabler icon button; Checkbox and Switch get a 44 px hit area on coarse pointers (`checkbox.touch-target.size`, `switch.touch-target.size`). Layout parts have their own entry points (`@goodlam/react/app-shell`, `/sidebar`, `/top-bar`, `/page-header`, `/card`, `/grid`) with separate size limits; `tsup` now splits shared chunks so the layout context is one instance. Layout parts use Tabler icons.
