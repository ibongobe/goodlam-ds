# Select rules for agents

> **What this file is.** The source of truth for how to use and place the Select: what is allowed, what is forbidden (STRICT), recommendations, and anti-patterns. Give it to your coding agent.
> Select **styles** (size, colors, states, typography, motion) are not described here: they live in the tokens (`select.*`) and `components.json`.
> `packages/spec/examples/component-rules/select.rules.json` is the machine mirror of this file for MCP `check_violations` and the docs showcase; `pnpm validate` fails if the two disagree.

Status: accepted rules come from Evgeny (t73u): all TextField properties (sizes 48 / 44 / 40 / 36 / 32 / 28, states hover, focus, loading, skeleton, disabled, danger, placeholder vs value, Label that can be hidden, helper, slot before / after, icon), the same field as Multiselect without the count badge (Figma reference node 113-1598), the Popover with ListItem rows, plain or with a checkmark, the React Aria Select pattern, the chevron that turns on open with the motion tokens, theme-level high contrast. Everything marked **proposal** is derived and waits for review.

## When to use

- One choice from 4 or more known options in a form (country, role, currency).
- A filter with one active value.

## When not to use

- Several choices: use Multiselect.
- 2–3 options that should stay visible: use Radio.
- On / off: use Switch or Checkbox.
- Actions (Edit, Delete): use a Button with a PopoverMenu.
- Free text with suggestions: use a TextField (a ComboBox comes later).

## Choosing a size

| Size | Use for | Avoid | Status |
| --- | --- | --- | --- |
| 48 | Large forms and touch screens; the Figma reference size. | Dense tools. | accepted |
| 44 | Large forms next to 44 buttons. | Tables. | accepted |
| 40 | Default: forms and settings. |  | accepted |
| 36 | Compact forms and filters. |  | accepted |
| 32 | Toolbars and filter bars. | Touch. | accepted |
| 28 | Dense tables and inline filters. | Touch, primary forms. | accepted |

## Allowed

- Give every Select a label, visible or hidden (isLabelHidden), or aria-label.
- Use the same size as the other fields in the form.
- Put the helper under the field; errors replace it while invalid.
- The placeholder says what to pick ("Choose a country"), not "Select" alone (proposal).
- Option labels are short nouns in one consistent form; sort them by meaning or alphabetically (proposal).

## Forbidden — STRICT (checked by MCP `check_violations`)

### `select-field-tokens` — STRICT · accepted

The trigger is the TextField field: sizes 48 / 44 / 40 / 36 / 32 / 28 and every style from select.* tokens, which alias text-field.*; the same label, helper, icon and slots.

Why: Evgeny (t73u): all properties are the same as TextField; reuse TextField tokens via aliases.

Correct — Same family: `<Select size="40" label="Country" items={…} />` next to a size 40 TextField.

### `select-one-value` — STRICT · accepted

Select holds one value and shows no count badge; for several values use Multiselect.

Why: Evgeny (t73u): Select is the same without the count badge.

Correct — One value: `<Select defaultValue="ru" …/>`.

### `select-popover-size` — STRICT · proposal

The popover takes the item size from the field size (48 and 44 → 40, 40 and 36 → 36, 32 → 32, 28 → 28) and is at least as wide as the trigger.

Why: Evgeny (t73u): the trigger opens the Popover / ListPopover. The size mapping keeps rows close to the field type size; derived.

Correct — Built-in popover: Use the component; it sizes the popover from size.


## Recommendations

### `select-indicator` — RECOMMENDATION · proposal

Show a trailing checkmark on the selected option (indicator="checkmark", default); use indicator="none" only when the rows already show the choice (for example a color swatch with a ring).

Why: Evgeny (t73u): plain or checkmark for single select. The default and the trailing place are derived (the leading place belongs to the checkbox in multiselect).

Correct — Checkmark: Default `indicator`.

### `select-chevron-turn` — RECOMMENDATION · accepted

The trailing chevron (the Figma "select element") turns 180° while the popover is open, with select.chevron.transition.* (base duration, emphasized easing); reduced motion turns it at once.

Why: Evgeny (t73u): the trailing chevron should rotate on open with motion tokens. Rotation is movement, so the emphasized easing applies (motion rule).

Correct — Built-in chevron: Use the component; do not pass iconAfter.

### `select-no-clear` — RECOMMENDATION · proposal

No clear button inside the trigger (a button cannot hold a button); offer an explicit option such as "Any" when the value can be empty.

Why: The TextField clear needs a text input. Derived.

Correct — Empty option: An "Any country" option first.

### `select-high-contrast` — RECOMMENDATION · accepted

When high contrast mode is enabled (it applies to the whole theme at the top level), components use higher-contrast colors and harder shadows.

Why: Evgeny (t62u follow-up): high contrast is an accessibility mode set once on the root (data-mode="high-contrast" or prefers-contrast: more). Select has no own high-contrast switch: its tokens follow the role and theme values of the active mode.

Correct — Set the mode once on the root: `data-theme="light" data-mode="high-contrast"` on the html element, and every component switches together.

### `select-motion-tokens` — RECOMMENDATION · accepted

Select animates the stroke, the state layer and the chevron turn with the motion tokens (motion.duration.*, motion.easing.*): standard easing for color and state changes, emphasized easing for movement and appearance. Do not add other transitions or durations; reduced motion turns them off.

Why: Evgeny (t62u): components animate smoothly; motion tokens accepted (fast 120, base 200, slow 320 ms; standard and emphasized easing). They are design tokens, not a user-facing setting; prefers-reduced-motion collapses every motion.duration.* token to 0ms.

Correct — Keep the built-in transitions: Use the component as is; it reads --gd-motion-* through its own tokens.


## Anti-patterns

General:

- Do not put a clear button or other buttons inside the trigger.
- Do not use Select for navigation or actions.
- Do not restyle the trigger with classes.

By rule (see /docs/select):

- `select-field-tokens` (STRICT) — Custom trigger: Not rendered: a gray pill trigger or a 38 px height set with classes.
- `select-one-value` (STRICT) — Many values in Select: Not rendered: a count Badge or a comma list in a Select.
- `select-popover-size` (STRICT) — Mismatched popover: Not rendered: a size 28 list under a 48 field, or a popover narrower than the field.
- `select-indicator` (RECOMMENDATION) — Checkbox in a single Select: Not rendered: checkboxes suggest several values.
- `select-chevron-turn` (RECOMMENDATION) — A second arrow: Not rendered: an extra arrow icon in slotAfter.
- `select-no-clear` (RECOMMENDATION) — An x in the trigger: Not rendered: a clear icon in slotAfter.
- `select-high-contrast` (RECOMMENDATION) — A per-component contrast prop: Not rendered: Select has no contrast prop, and local color overrides break the theme-level mode.
- `select-motion-tokens` (RECOMMENDATION) — A custom transition class: Not rendered: transition-all duration-700 on the component breaks the shared timing and ignores reduced motion.

## Agent instructions

Must:
- Use Select for one value and Multiselect for several.
- Match the size of the other fields.
- Label every Select.

Must not:
- Restyle the trigger or the popover with classes.
- Put buttons inside the trigger.
- Use Select for actions or navigation.

Stop and ask when:
- Options must be typed or created (a ComboBox is not designed yet).
- More than about 50 options without search.
- A size outside 48–28 is requested.
