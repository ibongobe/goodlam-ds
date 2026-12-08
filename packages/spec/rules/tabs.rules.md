# Tabs rules for agents

> **What this file is.** The source of truth for how to use and place the Tabs: what is allowed, what is forbidden (STRICT), recommendations, and anti-patterns. Give it to your coding agent.
> Tabs **styles** (size, colors, states, typography, motion) are not described here: they live in the tokens (`tabs.*`) and `components.json`.
> `packages/spec/examples/component-rules/tabs.rules.json` is the machine mirror of this file for MCP `check_violations` and the docs showcase; `pnpm validate` fails if the two disagree.

Status: accepted rules come from Evgeny (t74u; there are no mocks, the look is designed within the DS): two variants, underline and rounded pills (in pills the selected tab is dark and the unselected tabs gray); a tab has the Button properties (sizes, optional icon, optional count Badge); groups of up to 5 tabs with a right slot for an overflow control; React Aria Tabs; an animated indicator that slides between tabs, instant with reduced motion; theme-level high contrast. Everything marked **proposal** is derived and waits for review.

## When to use

- 2–5 sibling views of one object or list ("Selected" / "All items", "Overview" / "Players" / "Settings").
- A filter that swaps the whole list below it (pills).

## When not to use

- Moving between pages or steps of a flow: use navigation or a stepper (not built yet).
- Choosing a form value: use Radio, Select or a segmented control (not built yet).
- Actions (Save, Delete): use Buttons.
- One view only: no tabs.

## Choosing a variant

| Variant | Use for | Avoid | Status |
| --- | --- | --- | --- |
| underline | Default: sections of a page, a card or a popover (the ListPopover uses underline 36). | Inside a gray toolbar where the track disappears. | proposal |
| pills | Compact filters above a list or feed; segmented views in a toolbar. | Page-level sections next to underline tabs; more than one dark element in a row. | proposal |

## Choosing a size

| Size | Use for | Avoid | Status |
| --- | --- | --- | --- |
| 48 | Touch-first and hero areas. | Dense tools. | proposal |
| 44 | Page headers next to 44 Buttons. | Cards. | proposal |
| 40 | Default: page sections. |  | proposal |
| 36 | Cards and popovers (ListPopover). |  | proposal |
| 32 | Toolbars and filter bars. | Touch. | proposal |
| 28 | Dense tables and side panels. | Touch, page sections. | proposal |

## Overflow (right slot)

`<TabList slotAfter={…}>` renders a slot after the tabs, outside the tablist. Use it for one control, for example a ghost "More" Button that opens a ListPopover with the remaining views; picking one there selects it (or moves it into the visible group). The slot is a separate tab stop.

## Allowed

- Give the TabList an aria-label (or aria-labelledby).
- Use one size for the whole group, the same as the Buttons around it.
- Put extra tabs behind a "More" control in the right slot.
- Keep the tab order stable; do not reorder tabs on selection.
- Labels are 1–2 words in sentence case, nouns for views ("Selected", "All items"); keep the same form across the group (proposal).
- A count Badge shows how many items the view holds ("Selected 3"); no status words or dots in it (proposal).

## Forbidden — STRICT (checked by MCP `check_violations`)

### `tabs-tokens-only` — STRICT · accepted

Tabs come in two variants, underline and pills, and the Button sizes 48 / 44 / 40 / 36 / 32 / 28; every style comes from tabs.* tokens (size aliases button.size.*). No other variants, sizes or style overrides.

Why: Evgeny (t74u): two variants, underline and rounded pills; a tab has the Button properties (sizes).

Correct — Built-in variants: `<Tabs variant="pills" size="36">` next to size 36 Buttons.

### `tabs-pills-one-dark` — STRICT · accepted

In pills only the selected tab is dark (tabs.pills.background.color.selected, the accent Button fill); every unselected tab is gray (the secondary Button fill).

Why: Evgeny (t74u): in pills the selected tab is dark and unselected tabs are gray.

Correct — One dark pill: The component draws it; the dark pill slides to the selected tab.

### `tabs-one-row` — STRICT · proposal

Tabs stay on one row: no wrapping and no horizontal scroll that hides tabs; views that do not fit go into the overflow control in the right slot.

Why: Evgeny (t74u): groups of up to 5 with a right slot for overflow. Wrapping breaks the indicator and the arrow-key order. Derived as STRICT.

Correct — Overflow: Four tabs and a "More" Button in slotAfter.


## Recommendations

### `tabs-max-five` — RECOMMENDATION · accepted

Show up to 5 tabs in a group; put the rest behind a "More" control (a ghost Button opening a ListPopover) in the right slot.

Why: Evgeny (t74u): recommend groups of up to 5 tabs, with a right slot for an overflow control.

Correct — 5 + More: `<TabList slotAfter={<MoreButton />}>` with 5 tabs.

### `tabs-indicator-slide` — RECOMMENDATION · accepted

The indicator (the underline or the dark pill) slides from the old tab to the new one with tabs.indicator.transition.* (base duration, emphasized easing); reduced motion makes it instant. Label colors change with the standard easing.

Why: Evgeny (t74u): an animated indicator that slides between tabs; reduced motion makes it instant. Sliding is movement, so the emphasized easing applies (motion rule).

Correct — Built-in indicator: Use the component; it renders a RAC SelectionIndicator.

### `tabs-variant-choice` — RECOMMENDATION · proposal

Use underline for sections of a page, card or popover; use pills for compact filters over a list. Keep one variant per screen area.

Why: Underline reads as structure, pills as a filter. Derived.

Correct — Underline in a card: `<Tabs variant="underline">` above the card content.

### `tabs-icons-all-or-none` — RECOMMENDATION · proposal

Give every tab an icon or none of them; the count Badge is optional per tab.

Why: Mixed icons break the rhythm of the row. Derived.

Correct — All text: "Selected 3" / "All items".

### `tabs-high-contrast` — RECOMMENDATION · accepted

When high contrast mode is enabled (it applies to the whole theme at the top level), components use higher-contrast colors and harder shadows.

Why: Evgeny (t62u follow-up): high contrast is an accessibility mode set once on the root (data-mode="high-contrast" or prefers-contrast: more). Tabs has no own high-contrast switch: its tokens follow the role and theme values of the active mode.

Correct — Set the mode once on the root: `data-theme="light" data-mode="high-contrast"` on the html element, and every component switches together.

### `tabs-motion-tokens` — RECOMMENDATION · accepted

Tabs animates the sliding indicator and the label and fill colors with the motion tokens (motion.duration.*, motion.easing.*): standard easing for color and state changes, emphasized easing for movement and appearance. Do not add other transitions or durations; reduced motion turns them off.

Why: Evgeny (t62u): components animate smoothly; motion tokens accepted (fast 120, base 200, slow 320 ms; standard and emphasized easing). They are design tokens, not a user-facing setting; prefers-reduced-motion collapses every motion.duration.* token to 0ms.

Correct — Keep the built-in transitions: Use the component as is; it reads --gd-motion-* through its own tokens.


## Anti-patterns

General:

- Do not wrap tabs to a second line or hide them in a horizontal scroll.
- Do not mix underline and pills in one group.
- Do not restyle the selected tab with classes or brand colors.
- Do not put Buttons or links inside a tab.

By rule (see /docs/tabs):

- `tabs-tokens-only` (STRICT) — Custom tabs: Not rendered: a 38 px tab, a third "boxed" style or a blue underline set with classes.
- `tabs-pills-one-dark` (STRICT) — Several dark pills: Not rendered: a dark "New" pill next to the dark selected pill, or brand-colored pills.
- `tabs-one-row` (STRICT) — Wrapped tabs: Not rendered: eight tabs on two lines.
- `tabs-max-five` (RECOMMENDATION) — Seven tabs in a row: Not rendered: seven tabs squeezed into a card.
- `tabs-indicator-slide` (RECOMMENDATION) — A static border: Not rendered: a border-bottom on the selected tab that jumps without motion.
- `tabs-variant-choice` (RECOMMENDATION) — Mixed: Not rendered: pills inside an underline tab panel header.
- `tabs-icons-all-or-none` (RECOMMENDATION) — One icon: Not rendered: an icon on the first tab only.
- `tabs-high-contrast` (RECOMMENDATION) — A per-component contrast prop: Not rendered: Tabs has no contrast prop, and local color overrides break the theme-level mode.
- `tabs-motion-tokens` (RECOMMENDATION) — A custom transition class: Not rendered: transition-all duration-700 on the component breaks the shared timing and ignores reduced motion.

## Agent instructions

Must:
- Use RAC Tabs through the Goodlam Tabs, TabList, Tab and TabPanel.
- Label the TabList.
- Use up to 5 tabs and the right slot for more.

Must not:
- Restyle tabs with classes.
- Use tabs for navigation between pages or for actions.
- Wrap or scroll the tab row.

Stop and ask when:
- More than 5 views must be always visible.
- Vertical tabs are requested (not designed yet).
- A size outside 48–28 or a third variant is requested.
