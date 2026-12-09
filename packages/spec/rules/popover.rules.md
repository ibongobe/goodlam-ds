# Popover rules for agents

> **What this file is.** The source of truth for how to use and place the Popover: what is allowed, what is forbidden (STRICT), recommendations, and anti-patterns. Give it to your coding agent.
> Popover **styles** (size, colors, states, typography, motion) are not described here: they live in the tokens (`popover.*`) and `components.json`.
> `packages/spec/examples/component-rules/popover.rules.json` is the machine mirror of this file for MCP `check_violations` and the docs showcase; `pnpm validate` fails if the two disagree.

Status: accepted rules come from Evgeny (t72u): white rounded panel; empty with a slot or a list (dropdown menu) with groups split by dividers and a danger group after a divider; sizes with size-dependent radius; min and max width as tokens; loading as a centered spinner; ListPopover with search, Selected / All items tabs and a footer count; token shadow, harder in high contrast; enter / exit with the emphasized easing and reduced motion respected; t74u: no lazy-loading of the popover body, it stays as is. Everything marked **proposal** is derived and waits for review.

## When to use

- A dropdown menu of actions from a button (MenuTrigger + Popover + PopoverMenu).
- Picking several items from a long list (ListPopover).
- Small extra content anchored to a control (DialogTrigger + Popover + PopoverDialog).

## When not to use

- Content that needs the user's full attention or a form with several fields: use a modal dialog (not built yet).
- A short hint on hover: use a Tooltip (plain); a hover card with media or actions: Tooltip variant="rich".
- Choosing one value in a form: use a Select (not built yet) or Radio.

## Choosing a size

| Size | Use for | Avoid | Status |
| --- | --- | --- | --- |
| 40 | Touch and large menus; radius 16. | Dense tools. | proposal |
| 36 | Default dropdowns; radius 12. |  | proposal |
| 32 | Toolbars and tables; radius 12. | Touch. | proposal |
| 28 | Dense context menus; radius 10. | Touch. | proposal |

## Allowed

- Set the size on the Popover; items follow it.
- Put the danger group after a divider, near the end.
- Name every menu (aria-label) or let MenuTrigger name it from the trigger.
- Use isLoading while the items load.
- Group related items; up to 5 items per group, split by divider lines (recommendation).
- ListPopover footers show the count of items shown ("12 items") or selected, nothing else (proposal).

## Forbidden — STRICT (checked by MCP `check_violations`)

### `popover-tokens-only` — STRICT · accepted

Panel padding, radius, min and max width, border and shadow come from popover.* tokens per size; the radius grows with the size (16 / 12 / 12 / 10).

Why: Evgeny (t72u): popover sizes, radius depends on size, min and max width as tokens, shadow from tokens. Values derived (radius = item radius + padding).

Correct — Sized popover: `<Popover size="36">`.

### `popover-danger-after-divider` — STRICT · accepted

Danger items sit in their own group after a divider; never first in the menu.

Why: Evgeny (t72u): after a divider, the destructive item variant.

Correct — Divider, then red: … | Завершить ведение, Техническое поражение | К списку игр.

### `popover-loading` — STRICT · accepted

While loading, the popover shows only a centered spinner (isLoading); no skeleton rows.

Why: Evgeny (t72u): loading is just a centered spinner, no skeleton.

Correct — isLoading: `<Popover isLoading>`.


## Recommendations

### `popover-groups` — RECOMMENDATION · accepted

Menus group items in PopoverSection blocks of up to 5 items, split by PopoverDivider lines.

Why: Evgeny (t72u): items, 5 per group, groups separated by a divider line.

Correct — Groups of ≤ 5: Заявка на игру, Стартовый состав, Настройки игры, Подключения | Замес, Сменить стороны | Завершить ведение, Техническое поражение | К списку игр.

### `popover-tabs-swap` — RECOMMENDATION · accepted

ListPopover's Selected / All items tabs are the Goodlam Tabs, underline, size 36; popover.tabs.* alias tabs.* (the indicator slides between the tabs). ListPopover props did not change.

Why: Evgeny (t72u, t74u): simple tabs first, then the real Tabs underline inside the ListPopover, with popover.tabs.* aliasing the Tabs tokens.

Correct — Use ListPopover: `<ListPopover items={…} />` with its tabs.

### `popover-high-contrast` — RECOMMENDATION · accepted

When high contrast mode is enabled (it applies to the whole theme at the top level), components use higher-contrast colors and harder shadows.

Why: Evgeny (t62u follow-up): high contrast is an accessibility mode set once on the root (data-mode="high-contrast" or prefers-contrast: more). Popover has no own high-contrast switch: its tokens follow the role and theme values of the active mode.

Correct — Set the mode once on the root: `data-theme="light" data-mode="high-contrast"` on the html element, and every component switches together.

### `popover-motion-tokens` — RECOMMENDATION · accepted

Popover animates its appearance: fade and a short slide from the trigger on enter and exit (emphasized easing) with the motion tokens (motion.duration.*, motion.easing.*): standard easing for color and state changes, emphasized easing for movement and appearance. Do not add other transitions or durations; reduced motion turns them off.

Why: Evgeny (t62u): components animate smoothly; motion tokens accepted (fast 120, base 200, slow 320 ms; standard and emphasized easing). They are design tokens, not a user-facing setting; prefers-reduced-motion collapses every motion.duration.* token to 0ms.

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
- `popover-danger-after-divider` (STRICT) — Red first: Техническое поражение as the first item.
- `popover-loading` (STRICT) — Skeleton rows: Gray bars in place of items.
- `popover-tabs-swap` (RECOMMENDATION) — Hand-made tabs: Buttons styled as tabs inside a Popover.
- `popover-high-contrast` (RECOMMENDATION) — A per-component contrast prop: Not rendered: Popover has no contrast prop, and local color overrides break the theme-level mode.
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
