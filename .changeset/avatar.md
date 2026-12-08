---
"@goodlam/spec": minor
"@goodlam/tokens": minor
"@goodlam/react": minor
"@goodlam/mcp": minor
---

Add Avatar and AvatarGroup (t62u): a circle in sizes 20/24/28/32/40/48/64/128 showing an image, an icon, one letter or a crypto coin, with an accent or secondary background; AvatarGroup shows up to 5 circles (the last one +N) overlapping with a masked cut-out ring; the image fades in with the emphasized easing; status placeholder until review.

- `@goodlam/tokens`: new `avatar.*` component tokens (`--gd-avatar-*`, including `avatar.group.*` overlap and ring) with dark and high-contrast overrides.
- `@goodlam/react`: `Avatar` (`size`, `type`, `color`, `name`, `src`, `icon`) and `AvatarGroup` (`size`, `max`), exported from `@goodlam/react` and `@goodlam/react/avatar`.
- `@goodlam/spec`: `avatar` and `avatar-group` entries in `components.json`, `rules/avatar.rules.md` and `rules/avatar-group.rules.md` with their JSON mirrors.
- `@goodlam/mcp`: `check_violations` component checks for Avatar (`avatar-tokens-only`) and AvatarGroup (`avatar-group-cutout`, `avatar-group-max`).
