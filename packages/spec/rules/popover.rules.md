# Popover rules for agents

> **What this file is.** The source of truth for how to use and place the Popover: what is allowed, what is forbidden (STRICT), recommendations, and anti-patterns. Give it to your coding agent.
> Popover **styles** (size, colors, states, typography, motion) are not described here: they live in the tokens (`popover.*`) and `components.json`.
> `packages/spec/examples/component-rules/popover.rules.json` is the machine mirror of this file for MCP `check_violations` and the docs showcase; `pnpm validate` fails if the two disagree.

## When to use

- A dropdown menu of actions from a button (MenuTrigger + Popover + PopoverMenu).
- Picking several items from a long list (ListPopover).
- Small extra content anchored to a control (DialogTrigger + Popover + PopoverDialog).

## When not to use

- Content that needs the user's full attention or a form with several fields: use a modal dialog (not built yet).
- A short hint on hover: use a Tooltip (plain); a hover card with media or actions: Tooltip variant rich.
- Choosing one value in a form: use a Select (not built yet) or Radio.

## Choosing a size

| Size | Use for | Avoid | Status |
| --- | --- | --- | --- |
| 40 | Touch and large menus; radius 16. | Dense tools. | proposal |
| 36 | Default dropdowns; radius 12. | | proposal |
| 32 | Toolbars and tables; radius 12. | Touch. | proposal |
| 28 | Dense context menus; radius 10. | Touch. | proposal |

## Allowed

- Set the size on the Popover; items follow it.
- Put the danger group after a divider, near the end.
- Name every menu (aria-label) or let MenuTrigger name it from the trigger.
- Use isLoading while the items load.
- Group related items; up to 5 items per group, split by divider lines (recommendation).
- ListPopover footers show the count of items shown ("12 items") or selected, nothing else.

## Forbidden — STRICT (checked by MCP `check_violations`)

### `popover-tokens-only` — STRICT · accepted

Panel padding, radius, min and max width, border and shadow come from popover.* tokens per size; the radius grows with the size (16 / 12 / 12 / 10).

: popover sizes, radius depends on size, min and max width as tokens, shadow from tokens. Values derived (radius = item radius + padding).

Correct — Sized popover: `<Popover size="36">`.

### `popover-danger-after-divider` — STRICT · accepted

Danger items sit in their own group after a divider; never first in the menu.

: after a divider, the destructive item variant.

Correct — Divider, then red: … | End the session, Technical forfeit | Back to the games.

### `popover-loading` — STRICT · accepted

While loading, the popover shows only a centered spinner (isLoading); no skeleton rows.

: loading is just a centered spinner, no skeleton.

Correct — isLoading: `<Popover isLoading>`.

## Recommendations

### `popover-groups` — RECOMMENDATION · accepted

Menus group items in PopoverSection blocks of up to 5 items, split by PopoverDivider lines.

: items, 5 per group, groups separated by a divider line.

Correct — Groups of ≤ 5: Game request, Starting lineup, Game settings, Connections | Mix, Switch sides | End the session, Technical forfeit | Back to the games.

### `popover-tabs-swap` — RECOMMENDATION · accepted

ListPopover's Selected / All items tabs are the Goodlam Tabs, underline, size 36; popover.tabs.* alias tabs.* (the indicator slides between the tabs). ListPopover props did not change.

: simple tabs first, then the real Tabs underline inside the ListPopover, with popover.tabs.* aliasing the Tabs tokens.

Correct — Use ListPopover: `<ListPopover items={…} />` with its tabs.

### `popover-motion-tokens` — RECOMMENDATION · accepted

Popover opens and closes with fade plus a short slide ({motion.duration.base} enter, {motion.duration.fast} exit, {motion.easing.emphasized}, distance {motion.distance.short}), preset popover. The empty state does not animate on its own. prefers-reduced-motion collapses motion.duration.* to 0ms, and spatial transforms are dropped so only an instant opacity change remains. Do not override the transition with a custom duration, a bounce easing, or an ad-hoc keyframe.


Popover animates its appearance: fade and a short slide from the trigger on enter and exit (emphasized easing) with the motion tokens (motion.duration.*, motion.easing.*): standard easing for color and state changes, emphasized easing for movement and appearance. Do not add other transitions or durations; reduced motion turns them off.

: components animate smoothly; motion tokens accepted (fast 120, base 200, slow 320 ms; standard and emphasized easing). They are design tokens, not a user-facing setting; prefers-reduced-motion collapses every motion.duration.* token to 0ms.

Correct — Keep the built-in transitions: Use the component as is; it reads --gd-motion-* through its own tokens.
## Anti-patterns

General:

- Do not set width, radius or shadow with classes: min and max width are tokens.
- Do not show skeleton rows while loading.
- Do not put more than one menu in a popover.
- Do not build custom tabs inside a popover: ListPopover already renders the Goodlam Tabs.

By rule (see /docs/popover):

- `popover-tokens-only` (STRICT) — Styled by hand: Not rendered: w-[500px] rounded-3xl shadow-2xl on the popover.
- `popover-groups` (RECOMMENDATION) — One long list: Twelve items without dividers.
- `popover-danger-after-divider` (STRICT) — Red first: Technical forfeit as the first item.
- `popover-loading` (STRICT) — Skeleton rows: Gray bars in place of items.
- `popover-tabs-swap` (RECOMMENDATION) — Hand-made tabs: Buttons styled as tabs inside a Popover.
- `popover-motion-tokens` (RECOMMENDATION) — A custom transition class: Not rendered: transition-all duration-700 on the component breaks the shared timing and ignores reduced motion.

## Agent instructions

Must:
- Use MenuTrigger + Popover + PopoverMenu for dropdown menus.
- Use ListPopover for multi-select pickers.
- Put danger items after a divider.

Must not:
- Set popover width, radius or shadow with classes.
- Show skeleton rows while loading.
- Build custom tabs inside a popover.

Stop and ask when:
- A modal or sheet is requested (not built yet).
- Nested submenus with more than one level are requested (not designed).
