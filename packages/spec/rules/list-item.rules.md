# ListItem rules for agents

> **What this file is.** The source of truth for how to use and place the ListItem: what is allowed, what is forbidden (STRICT), recommendations, and anti-patterns. Give it to your coding agent.
> ListItem **styles** (size, colors, states, typography, motion) are not described here: they live in the tokens (`list-item.*`) and `components.json`.
> `packages/spec/examples/component-rules/list-item.rules.json` is the machine mirror of this file for MCP `check_violations` and the docs showcase; `pnpm validate` fails if the two disagree.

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
| 36 | Default: dropdown menus. | | proposal |
| 32 | Compact menus in toolbars and tables. | Touch. | proposal |
| 28 | Dense context menus. | Touch, two-line items. | proposal |

## Allowed

- Keep one size in a menu (the Popover sets it).
- Put danger items in their own group after a divider.
- Give items with non-text children a textValue.
- Action items start with a verb or name the place they lead to; 1–3 words.
- The gray description is one short line; do not repeat the label.

## Forbidden — STRICT (checked by MCP `check_violations`)

### `list-item-order` — STRICT · accepted

Parts keep the order checkbox – icon – slot – text (+ description) – slot – Hotkey – chevron-right; each part is optional, none is reordered.

: left-to-right order and toggleable parts.

Correct — Built-in order: `<ListItem icon={…} hotkey={["⌘", "K"]} hasChevron>Search</ListItem>`.

### `list-item-danger` — STRICT · accepted

variant="danger" only for destructive or irreversible actions, placed in a group after a divider at the end of the menu (before pure navigation).

: after a divider a destructive item variant (reference: End the session, Technical forfeit).

Correct — Danger group: Divider, then End the session and Technical forfeit in red.

### `list-item-states` — STRICT · accepted

States come from the component: hover / keyboard focus show the light-gray rounded highlight, pressed is darker, focus-visible adds the ring, disabled mutes text and skips the item. No skeleton and no loading on items.

: all Button states except skeleton and loading.

Correct — isDisabled: `<ListItem isDisabled>`; loading belongs to the Popover (spinner).

## Recommendations

### `list-item-focus-inset` — RECOMMENDATION · proposal

The focus-visible ring is drawn inside the row so the popover padding does not clip it.

Derived: items touch the panel edge; an outer ring would be cut.

Correct — Inset ring: Built in.

### `list-item-motion-tokens` — RECOMMENDATION · accepted

ListItem animates the highlight opacity and label color on hover, press, and focus with {motion.duration.fast} and {motion.easing.standard}. Icons use the semantic foreground token and follow that color. prefers-reduced-motion collapses motion.duration.* to 0ms, and spatial transforms are dropped so only an instant opacity change remains. Do not override the transition with a custom duration, a bounce easing, or an ad-hoc keyframe.


ListItem animates the highlight and colors on hover, press and focus (standard easing) with the motion tokens (motion.duration.*, motion.easing.*): standard easing for color and state changes, emphasized easing for movement and appearance. Do not add other transitions or durations; reduced motion turns them off.

: components animate smoothly; motion tokens accepted (fast 120, base 200, slow 320 ms; standard and emphasized easing). They are design tokens, not a user-facing setting; prefers-reduced-motion collapses every motion.duration.* token to 0ms.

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
