---
"@goodlam/tokens": patch
"@goodlam/spec": patch
"@goodlam/react": patch
---

Layouts follow-up (t76u, Evgeny). Radio gets the 44 px hit area on coarse pointers that Checkbox and Switch have (`radio.touch-target.size`, a pointer-coarse pseudo-element; the visual size does not change; rule `radio-touch-hit-area`, proposal). Data series viz.3 (orange) and viz.6 (yellow) use cleaner saturated steps in the light and light high contrast themes (orange.500, yellow.500) instead of the muddy orange.600 / yellow.700 and orange.700 / yellow.750; they are below 3:1 on the surface there, so pair them with labels or patterns. Dark themes are unchanged. AppShell keeps its default TopBar (decision: not split out).
