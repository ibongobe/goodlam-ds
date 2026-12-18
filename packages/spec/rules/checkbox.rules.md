# Checkbox rules for agents

> **What this file is.** The source of truth for how to use and place the Checkbox: what is allowed, what is forbidden (STRICT), recommendations, and anti-patterns. Give it to your coding agent.
> Checkbox **styles** (size, colors, states, typography, motion) are not described here: they live in the tokens (`checkbox.*`) and `components.json`.
> `packages/spec/examples/component-rules/checkbox.rules.json` is the machine mirror of this file for MCP `check_violations` and the docs showcase; `pnpm validate` fails if the two disagree.

## When to use

- Choosing any number of options from a list (CheckboxGroup).
- One opt-in in a form (“Email me updates”) that applies on submit.
- A parent “Select all” over a list: indeterminate when only some items are checked.

## When not to use

- An instant on/off setting: use Switch.
- Exactly one choice from a list: use RadioGroup.
- More than about 7 options: stop and ask (a searchable multiselect is not designed yet).

## Choosing a size

| Size | Use for | Avoid | Status |
| --- | --- | --- | --- |
| 11 | Dense lists and tables with 11 px text. | Forms with 13 px fields. | accepted |
| 13 | Default: forms and settings with 13 px body text. | | accepted |
| 15 | Larger layouts with 15 px text (onboarding, marketing forms). | Dense settings. | accepted |

## Allowed

- Put the text to the right of the control; clicking the text toggles it.
- Use the same size for every item in a group.
- Hide the text (Figma: Label off) only when a visible name sits next to the control, and pass aria-label.
- Item text is a positive statement (“Email me updates”, not “Don't email me”).
- Real product copy; no “Checkbox” or lorem in shipped UI.

## Forbidden — STRICT (checked by MCP `check_violations`)

### `checkbox-size-follows-text` — STRICT · accepted

Checkbox size follows the text next to it: 11, 13 or 15 (control 14, 16 or 18). No other sizes, and do not restyle the control.

: tie the control to the text so it looks visually right.

Correct — Size matches the text: size="13" next to 13 px body text.

## Recommendations

### `checkbox-group-label` — RECOMMENDATION · accepted

A CheckboxGroup has the Goodlam Label on top that names the choice; the items follow under it, stacked.

: groups have the new Label on top. One accessible name per group (WCAG 1.3.1).

Correct — Label on top: `<CheckboxGroup>` with Label “Notifications”, items under it.

### `checkbox-indeterminate-parent` — RECOMMENDATION · proposal

Indeterminate is only for a parent checkbox whose children are partly checked; clicking it checks all.

: indeterminate is needed. It is a mixed state of children, not a value a user picks.

Correct — Select all: “Select all” indeterminate over 5 items with 2 checked.

### `checkbox-invalid-with-message` — RECOMMENDATION · proposal

Use isInvalid only together with an error message that says what to fix (in the group description or under the group).

A red border alone relies on color (WCAG 1.4.1).

Correct — Invalid with a message: “Accept the terms to continue.” under the checkbox.

### `checkbox-stroke-as-field` — RECOMMENDATION · accepted

The unselected Checkbox stroke is the TextField stroke (bg.color.index-4, 1 px).


: the default stroke is lighter, the same as the input stroke; in HC it is darker and 1.5 px instead of 2.

Correct — Tokens only: The stroke comes from checkbox.unchecked.border and checkbox.border.width; the theme switches them.

### `checkbox-hover-darker` — RECOMMENDATION · accepted

In dark themes the box is already the darkest step, so hover and pressed lift it (neutral 800 / 750). Steps are proposals.


: hover / pressed looked the same as or lighter than the light gray background. A translucent overlay on a white box cannot get darker than a gray page.

Correct — Token fills: checkbox.unchecked.hover.background and checkbox.unchecked.pressed.background.

### `checkbox-motion-tokens` — RECOMMENDATION · accepted

Checkbox animates fill and stroke on hover with {motion.duration.fast} and {motion.easing.standard}, and the pressed scale with {motion.scale.pressed}. The check and minus marks draw with {motion.duration.base} and {motion.easing.emphasized}. prefers-reduced-motion collapses motion.duration.* to 0ms, and spatial transforms are dropped so only an instant opacity change remains. Do not override the transition with a custom duration, a bounce easing, or an ad-hoc keyframe.


Checkbox animates color changes (standard easing), the pressed shrink and the check mark draw (emphasized easing) with the motion tokens (motion.duration.*, motion.easing.*): standard easing for color and state changes, emphasized easing for movement and appearance. Do not add other transitions or durations; reduced motion turns them off.

: components animate smoothly; motion tokens accepted (fast 120, base 200, slow 320 ms; standard and emphasized easing). They are design tokens, not a user-facing setting; prefers-reduced-motion collapses every motion.duration.* token to 0ms.

Correct — Keep the built-in transitions: Use the component as is; it reads --gd-motion-* through its own tokens.

### `checkbox-custom-mark` — RECOMMENDATION · accepted

The check and minus (indeterminate) marks are the custom animated marks drawn for the control, not Tabler icons. Their stroke is 2 px at every size (11 / 13 / 15), the same for the check and the minus (`checkbox.mark.stroke-width`). Do not swap them for an icon or change the mark stroke.

: keep the current animated check / minus marks; he changed the stroke thickness of the check in Figma (Checkbox set 131:255: 2 px on the check and the dash at all three sizes).

Correct — Built-in marks: Use Checkbox as is; the marks come from the component.
## Anti-patterns

General:

- Do not restyle the control (size, radius, colors).
- Do not use a checkbox for an action that happens immediately.
- Do not use indeterminate as a third user-selectable value.

By rule (see /docs/checkbox):

- `checkbox-size-follows-text` (STRICT) — A 24 px control next to 13 px text: Not rendered: there is no 24; a class override breaks the token contract.
- `checkbox-group-label` (RECOMMENDATION) — Group without a name: Items floating under a plain paragraph.
- `checkbox-indeterminate-parent` (RECOMMENDATION) — Tri-state setting: A standalone checkbox that cycles through three values.
- `checkbox-invalid-with-message` (RECOMMENDATION) — Red border only: isInvalid with no text.
- `checkbox-stroke-as-field` (RECOMMENDATION) — Hand-set stroke: A 2 px gray border set with a class for “better visibility”.
- `checkbox-hover-darker` (RECOMMENDATION) — Overlay on a light box: A 13 % gray overlay on a white box on a gray page.
- `checkbox-motion-tokens` (RECOMMENDATION) — A custom transition class: Not rendered: transition-all duration-700 on the component breaks the shared timing and ignores reduced motion.
- `checkbox-custom-mark` (RECOMMENDATION) — A Tabler check in the box: Not rendered: replacing the animated mark drops the draw animation and changes the 2 px stroke.

## Agent instructions

Must:
- Use CheckboxGroup with a Label for a list of options.
- Pass size to match the surrounding text (11, 13, 15).

Must not:
- Set colors or sizes with classes.
- Use Checkbox for instant settings.

Stop and ask when:
- A size other than 11, 13 or 15 is needed.
- A toggle that applies immediately is needed: use Switch.
- The item text is not provided.
