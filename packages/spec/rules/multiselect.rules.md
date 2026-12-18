# Multiselect rules for agents

> **What this file is.** The source of truth for how to use and place the Multiselect: what is allowed, what is forbidden (STRICT), recommendations, and anti-patterns. Give it to your coding agent.
> Multiselect **styles** (size, colors, states, typography, motion) are not described here: they live in the tokens (`select.*`, shared with Select) and `components.json`.
> `packages/spec/examples/component-rules/multiselect.rules.json` is the machine mirror of this file for MCP `check_violations` and the docs showcase; `pnpm validate` fails if the two disagree.

## When to use

- Several choices from a known list in a form or filter (players, tags, regions).
- Long lists where search and a Selected tab help.

## When not to use

- One choice: use Select.
- 2–5 options that should stay visible: use Checkbox (CheckboxGroup).
- Free tags the user types: not designed yet (stop and ask).

## Choosing a size

| Size | Use for | Avoid | Status |
| --- | --- | --- | --- |
| 48 | Large forms and touch screens; the Figma reference size. | Dense tools. | accepted |
| 44 | Large forms next to 44 buttons. | Tables. | accepted |
| 40 | Default: forms and settings. | | accepted |
| 36 | Compact forms and filters. | | accepted |
| 32 | Toolbars and filter bars. | Touch. | accepted |
| 28 | Dense tables and inline filters. | Touch, primary forms. | accepted |

## Allowed

- The label is optional. Place it on top, or inline at the end of the field. An unlabeled field uses aria-label.
- Give every Multiselect a label, visible or hidden, or aria-label.
- Keep the search variant for lists longer than about 7 options.
- Use the same size as the other fields in the form.
- The placeholder says what to pick ("Choose players").
- Option labels are short so the comma list reads; the count Badge tells the rest.

## Forbidden — STRICT (checked by MCP `check_violations`)

### `multiselect-field-tokens` — STRICT · accepted

The trigger is the TextField field: sizes 48 / 44 / 40 / 36 / 32 / 28 and every style from select.* tokens (aliases of text-field.*); the same label, helper, icon and slots as Select.

: all properties are the same as TextField; reuse TextField tokens via aliases.

Correct — Same family: `<Multiselect size="48" label="Players" items={…} />`.

### `multiselect-value-text` — STRICT · accepted

The value is the selected labels in list order, comma-separated, on one line, cut with an ellipsis; the placeholder while nothing is selected.

: "Value, value2, val…" in the field.

Correct — Comma list: Built in.

### `multiselect-count-badge` — STRICT · accepted

A count Badge (neutral accent: black in light, white in dark) 4 px after the value shows how many are selected; its size follows the field (18 px with 13 px text at 48, select.size.N.count.*). It is hidden from assistive tech; the trigger name says "N selected".

: Multiselect shows a selected-count Badge (neutral accent, black) in the field; geometry from Figma node 113-1598 (18 px, 13 px regular, 6 px side padding). Other sizes derived.

Correct — Built-in count: `showCount` (default true).

### `multiselect-list-popover` — STRICT · accepted

The trigger opens the ListPopover: ListItem rows with checkboxes; the search variant adds the search field, "Selected" (count) / "All items" tabs and the footer count.

: ListItem with checkbox for multiselect; search variant with Selected / All items tabs.

Correct — ListPopover: `isSearchable` (default true); `isSearchable={false}` for a plain checkbox list.

### `multiselect-popover-size` — STRICT · proposal

The popover takes the item size from the field size (48 and 44 → 40, 40 and 36 → 36, 32 → 32, 28 → 28) and is at least as wide as the trigger.

: the trigger opens the Popover / ListPopover. The size mapping keeps rows close to the field type size; derived.

Correct — Built-in popover: Use the component; it sizes the popover from size.

## Recommendations

### `multiselect-search-threshold` — RECOMMENDATION · proposal

Use the plain variant (isSearchable={false}) for up to about 7 options and the search variant above that.

Search and tabs cost space and a focus step; short lists read at a glance. Threshold derived.

Correct — Short list, plain: `<Multiselect isSearchable={false} items={five} />`.

### `multiselect-tabs-swap` — RECOMMENDATION · accepted

The popover tabs are the Goodlam Tabs underline (size 36) inside the ListPopover; Multiselect props did not change.

: swap the simple tabs inside the ListPopover search variant (and Multiselect) for the real Tabs, underline.

Correct — Use the props: selectedTabLabel / allTabLabel / defaultTab.

### `multiselect-chevron-turn` — RECOMMENDATION · accepted

The trailing chevron turns 180° while the popover is open, with select.chevron.transition.* (base duration, emphasized easing); reduced motion turns it at once.

: the trailing chevron should rotate on open with motion tokens. Rotation is movement, so the emphasized easing applies.

Correct — Built-in chevron: Use the component.

### `multiselect-motion-tokens` — RECOMMENDATION · accepted

Multiselect uses the Select stroke, state layer, and chevron timings ({motion.duration.fast}/{motion.easing.standard} for color, {motion.duration.base}/{motion.easing.emphasized} for the chevron). The count badge uses the Badge scale-fade. The menu uses the Popover preset. prefers-reduced-motion collapses motion.duration.* to 0ms, and spatial transforms are dropped so only an instant opacity change remains. Do not override the transition with a custom duration, a bounce easing, or an ad-hoc keyframe.


Multiselect animates the stroke, the state layer, the count Badge entrance and the chevron turn with the motion tokens (motion.duration.*, motion.easing.*): standard easing for color and state changes, emphasized easing for movement and appearance. Do not add other transitions or durations; reduced motion turns them off.

: components animate smoothly; motion tokens accepted (fast 120, base 200, slow 320 ms; standard and emphasized easing). They are design tokens, not a user-facing setting; prefers-reduced-motion collapses every motion.duration.* token to 0ms.

Correct — Keep the built-in transitions: Use the component as is; it reads --gd-motion-* through its own tokens.
## Anti-patterns

General:

- Do not show chips or wrap the value onto several lines.
- Do not recolor the count Badge.
- Do not put buttons inside the trigger.

By rule (see /docs/multiselect):

- `multiselect-field-tokens` (STRICT) — Custom trigger: Not rendered: a taller field that grows with chips.
- `multiselect-value-text` (STRICT) — Chips or wrapping: Not rendered: one chip per value or a second line.
- `multiselect-count-badge` (STRICT) — Colored or text count: Not rendered: a blue Badge, or "3 selected" as visible text.
- `multiselect-list-popover` (STRICT) — Another popup: Not rendered: a modal dialog or a native select multiple.
- `multiselect-popover-size` (STRICT) — Mismatched popover: Not rendered: a size 28 list under a 48 field, or a popover narrower than the field.
- `multiselect-search-threshold` (RECOMMENDATION) — Search over 3 items: A search field above a three-item list.
- `multiselect-tabs-swap` (RECOMMENDATION) — Own tabs: Not rendered: custom tab markup inside the popover.
- `multiselect-chevron-turn` (RECOMMENDATION) — A second arrow: Not rendered: an extra arrow icon in slotAfter.
- `multiselect-motion-tokens` (RECOMMENDATION) — A custom transition class: Not rendered: transition-all duration-700 on the component breaks the shared timing and ignores reduced motion.

## Agent instructions

Must:
- Use Multiselect for several values and Select for one.
- Keep the count Badge and the comma list.
- Label every Multiselect.

Must not:
- Show chips or wrap the value.
- Recolor the count Badge.
- Restyle the trigger or the popover with classes.

Stop and ask when:
- Users must create new options (tags).
- A maximum number of selections is required (not designed).
- A size outside 48–28 is requested.
