# Radio rules for agents

> **What this file is.** The source of truth for how to use and place the Radio: what is allowed, what is forbidden (STRICT), recommendations, and anti-patterns. Give it to your coding agent.
> Radio **styles** (size, colors, states, typography, motion) are not described here: they live in the tokens (`radio.*`) and `components.json`.
> `packages/spec/examples/component-rules/radio.rules.json` is the machine mirror of this file for MCP `check_violations` and the docs showcase; `pnpm validate` fails if the two disagree.

Status: accepted rules come from Evgeny (t62u): selected is a black circle with a white dot, unselected a circle with the light TextField stroke (t70u), states like Button, an optional text, sizes tied to text 11 / 13 / 15, groups with the Label on top and a slot for more items, theme-level high contrast and the motion tokens. Everything marked **proposal** is derived and waits for review.

## When to use

- Exactly one choice from 2–7 visible options (RadioGroup).
- Settings where every option needs to be seen to compare (Access: Private, Team, Public).

## When not to use

- Several choices: use CheckboxGroup.
- A single on/off: use Switch or Checkbox.
- More than about 7 options: stop and ask (a Select is not designed yet).

## Choosing a size

| Size | Use for | Avoid | Status |
| --- | --- | --- | --- |
| 11 | Dense lists and tables with 11 px text. | Forms with 13 px fields. | accepted |
| 13 | Default: forms and settings with 13 px body text. |  | accepted |
| 15 | Larger layouts with 15 px text (onboarding, marketing forms). | Dense settings. | accepted |

## Allowed

- Always render Radio inside a RadioGroup.
- Preselect the safest or most common option when there is one (proposal).
- Use the same size for every item in a group.
- Options are short and parallel in form (all nouns or all phrases) (proposal).
- Real product copy; no “Radio” or lorem in shipped UI.

## Forbidden — STRICT (checked by MCP `check_violations`)

### `radio-size-follows-text` — STRICT · accepted

Radio size follows the text next to it: 11, 13 or 15 (control 14, 16 or 18). No other sizes, and do not restyle the control.

Why: Evgeny (t62u): tie the control to the text so it looks visually right.

Correct — Size matches the text: size="13" next to 13 px body text.


## Recommendations

### `radio-group-label` — RECOMMENDATION · accepted

A RadioGroup has the Goodlam Label on top that names the choice; the items follow under it, stacked.

Why: Evgeny (t62u): groups have the new Label on top. One accessible name per group (WCAG 1.3.1).

Correct — Label on top: `<RadioGroup>` with Label “Notifications”, items under it.

### `radio-two-or-more` — RECOMMENDATION · proposal

A RadioGroup has at least two options; a single yes/no is a Checkbox or a Switch.

Why: One radio cannot be unselected, so it traps the user.

Correct — Two or more options: “Monthly”, “Yearly”.

### `radio-invalid-with-message` — RECOMMENDATION · proposal

Use isInvalid only together with an error message that says what to fix (in the group description or under the group).

Why: A red border alone relies on color (WCAG 1.4.1).

Correct — Invalid with a message: “Accept the terms to continue.” under the checkbox.

### `radio-stroke-as-field` — RECOMMENDATION · accepted

The unselected Radio stroke is the TextField stroke (bg.color.index-4, 1 px). In high contrast the stroke is just darker (fg.color.muted) and 1.5 px wide; nothing else changes.

Why: Evgeny (t70u, Figma 131:327 and 131:433): the default stroke is lighter, the same as the input stroke; in HC it is darker and 1.5 px instead of 2.

Correct — Tokens only: The stroke comes from radio.unchecked.border and radio.border.width; the theme switches them.

### `radio-hover-darker` — RECOMMENDATION · accepted

An unselected Radio on hover and pressed gets a solid fill that is visibly darker than the default and subtle backgrounds (hover neutral 100, pressed 150; high contrast 150 / 200). In dark themes the box is already the darkest step, so hover and pressed lift it (neutral 800 / 750). Steps are proposals.

Why: Evgeny (t71u): hover / pressed looked the same as or lighter than the light gray background. A translucent overlay on a white box cannot get darker than a gray page.

Correct — Token fills: radio.unchecked.hover.background and radio.unchecked.pressed.background.

### `radio-outline-contrast` — RECOMMENDATION · proposal

The unselected stroke (the TextField stroke, bg.color.index-4) is far below the 3:1 non-text contrast in light and dark (1.2:1 and 1.4:1); always show the text next to the control, and rely on high contrast for low-vision users (fg.color.muted, 1.5 px: 7.8:1 light, 8.4:1 dark).

Why: WCAG 1.4.11 asks 3:1 for control boundaries; Evgeny chose the light field stroke (t70u). Reported for review.

Correct — Control with visible text: Checkbox with “Email me updates”.

### `radio-high-contrast` — RECOMMENDATION · accepted

When high contrast mode is enabled (it applies to the whole theme at the top level), components use higher-contrast colors and harder shadows.

Why: Evgeny (t62u follow-up): high contrast is an accessibility mode set once on the root (data-mode="high-contrast" or prefers-contrast: more). Radio has no own high-contrast switch: its tokens follow the role and theme values of the active mode.

Correct — Set the mode once on the root: `data-theme="light" data-mode="high-contrast"` on the html element, and every component switches together.

### `radio-motion-tokens` — RECOMMENDATION · accepted

Radio animates color changes (standard easing), the pressed shrink and the dot pop-in (emphasized easing) with the motion tokens (motion.duration.*, motion.easing.*): standard easing for color and state changes, emphasized easing for movement and appearance. Do not add other transitions or durations; reduced motion turns them off.

Why: Evgeny (t62u): components animate smoothly; motion tokens accepted (fast 120, base 200, slow 320 ms; standard and emphasized easing). They are design tokens, not a user-facing setting; prefers-reduced-motion collapses every motion.duration.* token to 0ms.

Correct — Keep the built-in transitions: Use the component as is; it reads --gd-motion-* through its own tokens.

### `radio-touch-hit-area` — RECOMMENDATION · proposal

On touch screens (coarse pointer) the Radio has a hit area of at least 44 x 44 px around the control, like Checkbox and Switch. The control keeps its visual size (14 / 16 / 18 px); a 44 px pseudo-element extends the label hit area (without a label it is a 44 px square centered on the control). Do not enlarge the visual control or add padding to get the target.

Why: Evgeny (t76u, answer to the open question on layouts): add the same 44 px hit area to Radio. 44 px is the common touch minimum (Apple HIG, WCAG 2.5.5 AAA); WCAG 2.2 AA asks 24 px (2.5.8). Built with the pointer-coarse variant and the radio.touch-target.size token, so mouse layouts do not change. Neighbouring targets closer than 44 px share the overlap, the later one wins; keep radio rows about 44 px apart on phones.

Correct — Use the component as is: A Radio in a 44 px tall row on a phone: the whole 44 px area selects it.

## Anti-patterns

General:

- Do not restyle the control (size, colors).
- Do not use a single radio on its own.
- Do not use radios for actions.

By rule (see /docs/radio):

- `radio-size-follows-text` (STRICT) — A 24 px control next to 13 px text: Not rendered: there is no 24; a class override breaks the token contract.
- `radio-group-label` (RECOMMENDATION) — Group without a name: Items floating under a plain paragraph.
- `radio-two-or-more` (RECOMMENDATION) — One radio: A lone radio “I agree”.
- `radio-invalid-with-message` (RECOMMENDATION) — Red border only: isInvalid with no text.
- `radio-stroke-as-field` (RECOMMENDATION) — Hand-set stroke: A 2 px gray border set with a class for “better visibility”.
- `radio-hover-darker` (RECOMMENDATION) — Overlay on a light box: A 13 % gray overlay on a white box on a gray page.
- `radio-outline-contrast` (RECOMMENDATION) — Bare controls in a dense grid: A table of unlabeled checkboxes with no row text.
- `radio-high-contrast` (RECOMMENDATION) — A per-component contrast prop: Not rendered: Radio has no contrast prop, and local color overrides break the theme-level mode.
- `radio-motion-tokens` (RECOMMENDATION) — A custom transition class: Not rendered: transition-all duration-700 on the component breaks the shared timing and ignores reduced motion.
- `radio-touch-hit-area` (RECOMMENDATION) — Padding to enlarge the target: A Radio wrapped in a div with p-4 to reach 44 px; the extra area is not part of the control and breaks alignment.

## Agent instructions

Must:
- Wrap Radio items in a RadioGroup with a Label.
- Pass size to match the surrounding text (11, 13, 15).

Must not:
- Set colors or sizes with classes.
- Render a Radio outside a RadioGroup.

Stop and ask when:
- A size other than 11, 13 or 15 is needed.
- A toggle that applies immediately is needed: use Switch.
- The item text is not provided.
