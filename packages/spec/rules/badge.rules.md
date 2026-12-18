# Badge rules for agents

> **What this file is.** The source of truth for how to use and place the Badge: what is allowed, what is forbidden (STRICT), recommendations, and anti-patterns. Give it to your coding agent.
> Badge **styles** (size, colors, states, typography, motion) are not described here: they live in the tokens (`badge.*`) and `components.json`.
> `packages/spec/examples/component-rules/badge.rules.json` is the machine mirror of this file for MCP `check_violations` and the docs showcase; `pnpm validate` fails if the two disagree.

## When to use

- A short status next to an item: Active, Failed, Draft.
- A count on a tab, a filter or a multiselect (neutral filled, as the multiselect counter).

## When not to use

- Clickable filters or tags that can be removed: a Chip / Tag component (not designed yet; stop and ask).
- Long text or sentences: use body text or an inline message.
- Toggling a selection: use Tabs, a segmented control or a Checkbox.

## Choosing a variant

| Variant | Use for | Avoid | Status |
| --- | --- | --- | --- |
| neutral | Counts and neutral statuses (the multiselect counter look). | Errors or warnings. | accepted |
| danger | Errors, failed, blocked. | Decoration or brand accents. | proposal |
| warning | Needs attention, pending, expiring. | Errors that block the user. | proposal |
| success | Done, active, healthy. | Neutral counts. | proposal |
| violet | Categories without a status meaning (beta, new). | Statuses that have a semantic color. | proposal |
| blue | Informational categories (info, update). | Statuses that have a semantic color. | proposal |

## Choosing a size

| Size | Use for | Avoid | Status |
| --- | --- | --- | --- |
| 16 | Dense tables and counters next to 11 px text. | Body text rows. | proposal |
| 20 | Default: lists, tabs and cards with 13 px text. | | proposal |
| 24 | Headers and toolbars with 32–40 px controls. | Dense tables. | proposal |
| 28 | Large headers and hero rows with 40–48 px controls. | Inside lists. | proposal |

## Allowed

- Pick the color by meaning (variant usage table).
- Use the same size for badges in one row or list.
- Use one appearance per area: filled for strong signals, tinted for calm lists.
- One or two words or a number. Sentence case, no trailing punctuation.
- Real product statuses and counts; no “Badge” or lorem in shipped UI.

## Forbidden — STRICT (checked by MCP `check_violations`)

### `badge-tokens-only` — STRICT · accepted

Badges use only the designed sizes (16, 20, 24, 28), colors (neutral, danger, warning, success, violet, blue) and appearances (filled, tinted). No custom colors, sizes or radius.

: sizes 16/20/24/28, six colors, filled and tinted, rounded pills.

Correct — Designed values: variant="warning" appearance="tinted" size="20" — “Expiring”.

## Recommendations

### `badge-meaning-color` — RECOMMENDATION · proposal

Color carries meaning: danger for errors, warning for attention, success for done. Do not use a status color for decoration, and do not rely on color alone — the text says the status.

WCAG 1.4.1 (use of color); consistent meaning across the product.

Correct — Status in words and color: success “Active”, danger “Failed”.

### `badge-count-label` — RECOMMENDATION · proposal

A badge that shows only a number gets context: visible text next to it, or role="img" with an aria-label (“3 unread”).

A bare “3” is meaningless for screen readers.

Correct — Count with context: `<Badge role="img" aria-label="3 selected">3</Badge>` on a multiselect.

### `badge-filled-contrast` — RECOMMENDATION · proposal

Filled warning and success badges (white on orange 600 / green 600) are below AA 4.5:1 for small text; keep them short and pair them with the status word.


Measured: white on orange 600 is 3.83:1, white on green 600 is 3.34:1 ( asked for solid orange and green; reported for review).

Correct — Short status: warning filled “Pending”.

### `badge-motion-tokens` — RECOMMENDATION · accepted

Badge enters with fade and scale ({motion.duration.base}, {motion.easing.emphasized}, scale {motion.scale.enter}) and animates color with the same duration. Hover and press are not interactive. prefers-reduced-motion collapses motion.duration.* to 0ms, and spatial transforms are dropped so only an instant opacity change remains. Do not override the transition with a custom duration, a bounce easing, or an ad-hoc keyframe.


Badge animates its appearance (fade + scale) and color changes with the motion tokens (motion.duration.*, motion.easing.*): standard easing for color and state changes, emphasized easing for movement and appearance. Do not add other transitions or durations; reduced motion turns them off.

: components animate smoothly; motion tokens accepted (fast 120, base 200, slow 320 ms; standard and emphasized easing). They are design tokens, not a user-facing setting; prefers-reduced-motion collapses every motion.duration.* token to 0ms.

Correct — Keep the built-in transitions: Use the component as is; it reads --gd-motion-* through its own tokens.
## Anti-patterns

General:

- Do not restyle the badge (colors, radius, font size).
- Do not make the badge clickable; it has no hover or focus states.
- Do not mix filled and tinted badges in the same list.

By rule (see /docs/badge):

- `badge-tokens-only` (STRICT) — A custom pink 22 px badge: Not rendered: there is no pink or 22; a class override breaks the token contract.
- `badge-meaning-color` (RECOMMENDATION) — Color only: A red empty dot badge with no text and no label.
- `badge-count-label` (RECOMMENDATION) — Bare number: A “12” badge with no label anywhere.
- `badge-filled-contrast` (RECOMMENDATION) — Long text on a filled warning badge: “Payment method expires next week”.
- `badge-motion-tokens` (RECOMMENDATION) — A custom transition class: Not rendered: transition-all duration-700 on the component breaks the shared timing and ignores reduced motion.

## Agent instructions

Must:
- Pass variant, appearance and size props; use bullet={false} to hide the bullet.
- Give a bare count role="img" and an aria-label, or visible context.

Must not:
- Set colors, sizes or radius with classes.
- Wrap the badge in a button to make it clickable.

Stop and ask when:
- A removable or clickable tag is needed: not designed yet.
- A color outside the six variants is requested.
