# Switch rules for agents

> **What this file is.** The source of truth for how to use and place the Switch: what is allowed, what is forbidden (STRICT), recommendations, and anti-patterns. Give it to your coding agent.
> Switch **styles** (size, colors, states, typography, motion) are not described here: they live in the tokens (`switch.*`) and `components.json`.
> `packages/spec/examples/component-rules/switch.rules.json` is the machine mirror of this file for MCP `check_violations` and the docs showcase; `pnpm validate` fails if the two disagree.

Status: accepted rules come from Evgeny (t62u): off / on, states like Button, no text in the component, sizes 16 / 20 / 24, theme-level high contrast and the motion tokens (the thumb moves with the emphasized easing). Everything marked **proposal** is derived and waits for review.

## When to use

- A setting that takes effect at once (“Notifications”, “Dark mode”).
- A row in a settings list with the text on the left and the switch on the right (proposal).

## When not to use

- A choice that applies on submit in a form: use Checkbox.
- Choosing one of several options: use RadioGroup.
- Triggering an action (“Delete”): use Button.

## Choosing a size

| Size | Use for | Avoid | Status |
| --- | --- | --- | --- |
| 16 | Dense rows with 11 px text. | Touch-first layouts. | proposal |
| 20 | Default: settings rows with 13 px text. |  | proposal |
| 24 | Larger layouts with 15 px text, touch. | Dense tables. | proposal |

## Allowed

- Apply the change as soon as the switch toggles.
- Put the switch at the end of the row, aligned to the first line of the text (proposal).
- Give every switch an accessible name.
- The text that names a switch describes the setting, not the action (“Notifications”, not “Turn on notifications”) (proposal).
- Do not add “On” / “Off” text next to the switch; the position and color carry the state, and the role announces it (proposal).

## Forbidden — STRICT (checked by MCP `check_violations`)

### `switch-accessible-name` — STRICT · accepted

Switch has no text of its own, so every Switch gets aria-label or aria-labelledby that points at the visible text next to it.

Why: Evgeny (t62u): the switch is without text. WCAG 4.1.2 needs a name for every control.

Correct — Named by the row text: `<Switch aria-labelledby="notif-label" />` next to “Notifications”.

### `switch-size-follows-text` — STRICT · accepted

Switch size is 16, 20 or 24 only; match it to the text in the row (11 → 16, 13 → 20, 15 → 24, proposal pairing). Do not restyle it.

Why: Evgeny (t62u): sizes 16 / 20 / 24.

Correct — 20 next to 13 px text: size="20" in a settings row.


## Recommendations

### `switch-immediate` — RECOMMENDATION · proposal

Use Switch only when the change applies immediately; in a form with a submit button use Checkbox.

Why: A switch looks like a physical toggle; users expect the effect at once (NN/g, Apple HIG).

Correct — Instant setting: “Dark mode” switches the theme right away.

### `switch-off-contrast` — RECOMMENDATION · proposal

The off track (neutral 150) is 1.5:1 against the page and the white thumb, below the 3:1 non-text contrast; the thumb shadow and the row text carry it. High contrast uses neutral 400 (3.7:1) and a harder shadow.

Why: WCAG 1.4.11 asks 3:1 for the parts needed to identify a control. Reported for review.

Correct — Switch in a labeled row: Text on the left, switch on the right.

### `switch-high-contrast-stroke` — RECOMMENDATION · proposal

Proposal (from Evgeny's Checkbox / Radio high-contrast stroke, t70u): in high contrast the off track could get the same control stroke, fg.color.muted at 1.5 px inside the track, so all controls share one high-contrast outline. Not built yet; today high contrast only darkens the off track (neutral 400 / 500).

Why: Consistency: Checkbox, Radio and TextField would share one high-contrast stroke. Waits for Evgeny.

Correct — One HC stroke for all controls: Off track with a 1.5 px fg.color.muted stroke in high contrast.

### `switch-high-contrast` — RECOMMENDATION · accepted

When high contrast mode is enabled (it applies to the whole theme at the top level), components use higher-contrast colors and harder shadows.

Why: Evgeny (t62u follow-up): high contrast is an accessibility mode set once on the root (data-mode="high-contrast" or prefers-contrast: more). Switch has no own high-contrast switch: its tokens follow the role and theme values of the active mode.

Correct — Set the mode once on the root: `data-theme="light" data-mode="high-contrast"` on the html element, and every component switches together.

### `switch-motion-tokens` — RECOMMENDATION · accepted

Switch animates track color changes (standard easing), the thumb slide and the pressed stretch (emphasized easing) with the motion tokens (motion.duration.*, motion.easing.*): standard easing for color and state changes, emphasized easing for movement and appearance. Do not add other transitions or durations; reduced motion turns them off.

Why: Evgeny (t62u): components animate smoothly; motion tokens accepted (fast 120, base 200, slow 320 ms; standard and emphasized easing). They are design tokens, not a user-facing setting; prefers-reduced-motion collapses every motion.duration.* token to 0ms.

Correct — Keep the built-in transitions: Use the component as is; it reads --gd-motion-* through its own tokens.


### `switch-touch-hit-area` — RECOMMENDATION · proposal

On touch screens (coarse pointer) the Switch has a hit area of at least 44 x 44 px around the control. The track keeps its visual size (16 / 20 / 24 px high); a 44 px pseudo-element extends the hit area. Do not enlarge the visual control or add padding to get the target.

Why: Evgeny (t73u, layouts question 5): add a 44 px hit area to Checkbox and Switch at the component level. 44 px is the common touch minimum (Apple HIG, WCAG 2.5.5 AAA); WCAG 2.2 AA asks 24 px (2.5.8). Built with the pointer-coarse variant and the switch.touch-target.size token, so mouse layouts do not change. Neighbouring targets closer than 44 px share the overlap, the later one wins; keep list rows about 44 px apart on phones.

Correct — Use the component as is: A Switch in a 44 px tall row on a phone: the whole 44 px area toggles it.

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
- `switch-high-contrast-stroke` (RECOMMENDATION) — Per-component HC outlines: Each control picks its own HC border color and width.
- `switch-high-contrast` (RECOMMENDATION) — A per-component contrast prop: Not rendered: Switch has no contrast prop, and local color overrides break the theme-level mode.
- `switch-motion-tokens` (RECOMMENDATION) — A custom transition class: Not rendered: transition-all duration-700 on the component breaks the shared timing and ignores reduced motion.
- `switch-touch-hit-area` (RECOMMENDATION) — Padding to enlarge the target: A Switch wrapped in a div with p-4 to reach 44 px; the extra area is not part of the control and breaks alignment.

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
