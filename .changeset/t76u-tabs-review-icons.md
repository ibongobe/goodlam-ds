---
"@goodlam/tokens": minor
"@goodlam/spec": minor
"@goodlam/react": minor
---

Tabs review (t76u, Evgeny). Tabs are now hand-written on the WAI-ARIA tabs pattern instead of RAC Tabs: same API, 9.9 kB gzip standalone instead of 40.0 kB (roving tabindex, RTL-aware arrows with wrap, Home / End, automatic or manual activation, aria-selected / aria-controls / aria-labelledby). Underline: no side padding, gaps 24–12 (accepted); the indicator is the brand aqua (tabs.underline.indicator.color → brand.color.default; high contrast aqua 700 / 300); the track is a separate element with `hasTrack` (default true; ListPopover / Multiselect `hasTabsTrack`). A disabled tab dims its count (tabs.count.opacity.disabled). The focus ring surrounds the whole tab (underline: tabs.underline.size.N.focus-ring.padding-inline). Icons: Tabler 24 / 1.5 (per-icon imports, stroke 1.5) replace the inline chevrons, check, search and clear x; @tabler/icons-react is now a required peer dependency of @goodlam/react (was optional). Icon rules: packages/spec/rules/icons.md.
