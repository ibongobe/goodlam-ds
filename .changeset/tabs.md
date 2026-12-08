---
"@goodlam/tokens": minor
"@goodlam/spec": minor
"@goodlam/react": minor
"@goodlam/mcp": minor
---

Tabs (t74u): RAC Tabs in two variants, underline (text tabs on a track, 2 px indicator) and pills (gray tabs, the selected one dark), in the Button sizes 48–28 with an optional icon and count Badge, and a right slot for an overflow control. The indicator is a RAC SelectionIndicator that slides between tabs (base duration, emphasized easing; instant with reduced motion). New tabs.* tokens; popover.tabs.* now alias them (popover.tabs.padding-block → popover.tabs.height). ListPopover and Multiselect render Tabs underline (size 36) instead of the simple tabs; their props did not change. Rules, docs, MCP checks.
