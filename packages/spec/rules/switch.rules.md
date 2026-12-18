# Switch rules for agents

> **What this file is.** The source of truth for how to use and place the Switch: what is allowed, what is forbidden (STRICT), recommendations, and anti-patterns. Give it to your coding agent.
> Switch **styles** (size, colors, states, typography, motion) are not described here: they live in the tokens (`switch.*`) and `components.json`.
> `packages/spec/examples/component-rules/switch.rules.json` is the machine mirror of this file for MCP `check_violations` and the docs showcase; `pnpm validate` fails if the two disagree.

## When to use

- A setting that takes effect at once (“Notifications”, “Dark mode”).
- A row in a settings list with the text on the left and the switch on the right.

## When not to use

- A choice that applies on submit in a form: use Checkbox.
- Choosing one of several options: use RadioGroup.
- Triggering an action (“Delete”): use Button.

## Choosing a size

| Size | Use for | Avoid | Status |
| --- | --- | --- | --- |
| 16 | Dense rows with 11 px text. | Touch-first layouts. | proposal |
| 20 | Default: settings rows with 13 px text. | | proposal |
| 24 | Larger layouts with 15 px text, touch. | Dense tables. | proposal |

## Allowed

- Apply the change as soon as the switch toggles.
- Put the switch at the end of the row, aligned to the first line of the text.
- Give every switch an accessible name.
- The text that names a switch describes the setting, not the action (“Notifications”, not “Turn on notifications”).
- Do not add “On” / “Off” text next to the switch; the position and color carry the state, and the role announces it.

## Forbidden — STRICT (checked by MCP `check_violations`)

### `switch-accessible-name` — STRICT · accepted

Switch has no text of its own, so every Switch gets aria-label or aria-labelledby that points at the visible text next to it.

: the switch is without text. WCAG 4.1.2 needs a name for every control.

Correct — Named by the row text: `<Switch aria-labelledby="notif-label" />` next to “Notifications”.

### `switch-size-follows-text` — STRICT · accepted

Switch size is 16, 20 or 24 only; match it to the text in the row (11 → 16, 13 → 20, 15 → 24, proposal pairing). Do not restyle it.

: sizes 16 / 20 / 24.

Correct — 20 next to 13 px text: size="20" in a settings row.

## Recommendations

### `switch-immediate` — RECOMMENDATION · proposal

Use Switch only when the change applies immediately; in a form with a submit button use Checkbox.

A switch looks like a physical toggle; users expect the effect at once (NN/g, Apple HIG).

Correct — Instant setting: “Dark mode” switches the theme right away.

### `switch-off-contrast` — RECOMMENDATION · proposal

The off track (neutral 150) is 1.5:1 against the page and the white thumb, below the 3:1 non-text contrast; the thumb shadow and the row text carry it.


WCAG 1.4.11 asks 3:1 for the parts needed to identify a control. Reported for review.

Correct — Switch in a labeled row: Text on the left, switch on the right.

### `switch-motion-tokens` — RECOMMENDATION · accepted

Switch animates the track color with {motion.duration.fast} and {motion.easing.standard}, and the thumb slide with {motion.duration.base} and {motion.easing.emphasized}. prefers-reduced-motion collapses motion.duration.* to 0ms, and spatial transforms are dropped so only an instant opacity change remains. Do not override the transition with a custom duration, a bounce easing, or an ad-hoc keyframe.


Switch animates track color changes (standard easing), the thumb slide and the pressed stretch (emphasized easing) with the motion tokens (motion.duration.*, motion.easing.*): standard easing for color and state changes, emphasized easing for movement and appearance. Do not add other transitions or durations; reduced motion turns them off.

: components animate smoothly; motion tokens accepted (fast 120, base 200, slow 320 ms; standard and emphasized easing). They are design tokens, not a user-facing setting; prefers-reduced-motion collapses every motion.duration.* token to 0ms.

Correct — Keep the built-in transitions: Use the component as is; it reads --gd-motion-* through its own tokens.
## Anti-patterns

General:

- Do not restyle the track or the thumb (size, colors, shadow).
- Do not use a switch inside a form that needs Save.
- Do not put text inside the track.

By rule (see /docs/switch):

- `switch-accessible-name` (STRICT) — Bare switch: `<Switch />` with no name; a screen reader says only “switch, off”.
- `switch-size-follows-text` (STRICT) — Custom size: A 32 px switch built with classes.
- `switch-immediate` (RECOMMENDATION) — Switch in a form: “Accept terms” switch above a Submit button.
- `switch-off-contrast` (RECOMMENDATION) — Lone off switch on gray: An off switch on a gray surface without text.
- `switch-motion-tokens` (RECOMMENDATION) — A custom transition class: Not rendered: transition-all duration-700 on the component breaks the shared timing and ignores reduced motion.

## Agent instructions

Must:
- Pass aria-label or aria-labelledby to every Switch.
- Use size 16, 20 or 24 to match the row text.

Must not:
- Set colors or sizes with classes.
- Use Switch for a value that is saved on submit.

Stop and ask when:
- The change does not apply immediately: ask whether a Checkbox is meant.
- A switch with visible text inside or a third state is requested.
