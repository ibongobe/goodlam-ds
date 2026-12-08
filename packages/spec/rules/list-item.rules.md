# ListItem rules for agents

> **What this file is.** The source of truth for how to use and place the ListItem: what is allowed, what is forbidden (STRICT), recommendations, and anti-patterns. Give it to your coding agent.
> ListItem **styles** (size, colors, states, typography, motion) are not described here: they live in the tokens (`list-item.*`) and `components.json`.
> `packages/spec/examples/component-rules/list-item.rules.json` is the machine mirror of this file for MCP `check_violations` and the docs showcase; `pnpm validate` fails if the two disagree.

Status: accepted rules come from Evgeny (t72u): menu / dropdown item with all Button states except skeleton and loading, a danger variant, the part order checkbox – icon – slot – text (+ gray description) – slot – Hotkey – chevron, each part optional, several sizes, theme-level high contrast and the motion tokens. Everything marked **proposal** is derived and waits for review.

## When to use

- Actions in a dropdown menu (PopoverMenu).
- Options with checkboxes in a picker (ListPopover).
- A row that opens a submenu (chevron).

## When not to use

- A navigation list on a page: use links.
- A single action on a page: use Button.
- A form choice that stays visible: use Checkbox or Radio.

## Choosing a size

| Size | Use for | Avoid | Status |
| --- | --- | --- | --- |
| 40 | Touch menus and large popovers. | Dense tools. | proposal |
| 36 | Default: dropdown menus. |  | proposal |
| 32 | Compact menus in toolbars and tables. | Touch. | proposal |
| 28 | Dense context menus. | Touch, two-line items. | proposal |

## Allowed

- Keep one size in a menu (the Popover sets it).
- Put danger items in their own group after a divider.
- Give items with non-text children a textValue.
- Action items start with a verb or name the place they lead to; 1–3 words (proposal).
- The gray description is one short line; do not repeat the label.

## Forbidden — STRICT (checked by MCP `check_violations`)

### `list-item-order` — STRICT · accepted

Parts keep the order checkbox – icon – slot – text (+ description) – slot – Hotkey – chevron-right; each part is optional, none is reordered.

Why: Evgeny (t72u): left-to-right order and toggleable parts.

Correct — Built-in order: `<ListItem icon={…} hotkey={["⌘", "K"]} hasChevron>Search</ListItem>`.

### `list-item-danger` — STRICT · accepted

variant="danger" only for destructive or irreversible actions, placed in a group after a divider at the end of the menu (before pure navigation).

Why: Evgeny (t72u): after a divider a destructive item variant (reference: Завершить ведение, Техническое поражение).

Correct — Danger group: Divider, then Завершить ведение and Техническое поражение in red.

### `list-item-states` — STRICT · accepted

States come from the component: hover / keyboard focus show the light-gray rounded highlight, pressed is darker, focus-visible adds the ring, disabled mutes text and skips the item. No skeleton and no loading on items.

Why: Evgeny (t72u): all Button states except skeleton and loading.

Correct — isDisabled: `<ListItem isDisabled>`; loading belongs to the Popover (spinner).


## Recommendations

### `list-item-focus-inset` — RECOMMENDATION · proposal

The focus-visible ring is drawn inside the row so the popover padding does not clip it.

Why: Derived: items touch the panel edge; an outer ring would be cut.

Correct — Inset ring: Built in.

### `list-item-high-contrast` — RECOMMENDATION · accepted

When high contrast mode is enabled (it applies to the whole theme at the top level), components use higher-contrast colors and harder shadows.

Why: Evgeny (t62u follow-up): high contrast is an accessibility mode set once on the root (data-mode="high-contrast" or prefers-contrast: more). ListItem has no own high-contrast switch: its tokens follow the role and theme values of the active mode.

Correct — Set the mode once on the root: `data-theme="light" data-mode="high-contrast"` on the html element, and every component switches together.

### `list-item-motion-tokens` — RECOMMENDATION · accepted

ListItem animates the highlight and colors on hover, press and focus (standard easing) with the motion tokens (motion.duration.*, motion.easing.*): standard easing for color and state changes, emphasized easing for movement and appearance. Do not add other transitions or durations; reduced motion turns them off.

Why: Evgeny (t62u): components animate smoothly; motion tokens accepted (fast 120, base 200, slow 320 ms; standard and emphasized easing). They are design tokens, not a user-facing setting; prefers-reduced-motion collapses every motion.duration.* token to 0ms.

Correct — Keep the built-in transitions: Use the component as is; it reads --gd-motion-* through its own tokens.


## Anti-patterns

General:

- Do not put a Button or link inside an item.
- Do not mix sizes in one menu.
- Do not color a non-destructive item red.

By rule (see /docs/list-item):

- `list-item-order` (STRICT) — Reordered: Not rendered: Hotkey before the text or the icon after it.
- `list-item-danger` (STRICT) — Red in the middle: A red item between normal ones, or red for emphasis.
- `list-item-states` (STRICT) — Item spinner: A spinner or skeleton bar inside one item.
- `list-item-focus-inset` (RECOMMENDATION) — Outline offset: outline-offset that leaves the popover.
- `list-item-high-contrast` (RECOMMENDATION) — A per-component contrast prop: Not rendered: ListItem has no contrast prop, and local color overrides break the theme-level mode.
- `list-item-motion-tokens` (RECOMMENDATION) — A custom transition class: Not rendered: transition-all duration-700 on the component breaks the shared timing and ignores reduced motion.

## Agent instructions

Must:
- Use ListItem inside PopoverMenu (or a RAC Menu).
- Group danger items after a divider.

Must not:
- Nest interactive elements in an item.
- Add loading or skeleton to an item.

Stop and ask when:
- A two-level indent or tree is requested (not designed).
- A switch or radio inside an item is requested (not designed).
