# AvatarGroup rules for agents

> **What this file is.** The source of truth for how to use and place the AvatarGroup: what is allowed, what is forbidden (STRICT), recommendations, and anti-patterns. Give it to your coding agent.
> AvatarGroup **styles** (size, colors, states, typography, motion) are not described here: they live in the tokens (`avatar-group.*`) and `components.json`.
> `packages/spec/examples/component-rules/avatar-group.rules.json` is the machine mirror of this file for MCP `check_violations` and the docs showcase; `pnpm validate` fails if the two disagree.

Status: accepted rules come from Evgeny (t62u): up to 5 overlapping avatars, the last one a gray +N, overlap per size, a 2 px cut-out ring (4 px at 128), theme-level high contrast and the motion tokens. Everything marked **proposal** is derived and waits for review.

## When to use

- Members of a project, chat or document on a card or header.
- Participants of an event in a list row.

## When not to use

- The full list of people matters: use a list with names.
- One person: use Avatar.

## Choosing a size

| Size | Use for | Avoid | Status |
| --- | --- | --- | --- |
| 20 | Rows and cards (32 is the default). |  | proposal |
| 24 | Rows and cards (32 is the default). |  | proposal |
| 28 | Rows and cards (32 is the default). |  | proposal |
| 32 | Rows and cards (32 is the default). |  | proposal |
| 40 | Headers and empty states. | Dense rows. | proposal |
| 48 | Headers and empty states. | Dense rows. | proposal |
| 64 | Headers and empty states. | Dense rows. | proposal |
| 128 | Headers and empty states. | Dense rows. | proposal |

## Allowed

- Pass the avatars in a meaningful order (owner first) (proposal).
- Let the +N count the hidden people; link it to the full list when needed.
- The group has an aria-label that says who they are (“Project members”) (proposal).

## Forbidden — STRICT (checked by MCP `check_violations`)

### `avatar-group-max` — STRICT · accepted

An AvatarGroup shows at most 5 circles; with more people the last circle is a gray +N.

Why: Evgeny (t62u): up to 5 avatars, the last one +N.

Correct — 4 avatars + “+3”: 7 members with max 5.

### `avatar-group-cutout` — STRICT · accepted

Overlap and cut-out ring come from tokens (overlap 4 / 6 / 6 / 8 / 10 / 12 / 16 / 32, ring 2 px, 4 px at 128); the ring is a mask, not a border in the page color.

Why: Evgeny (t62u). A mask keeps the cut-out correct on any background.

Correct — Token overlap: `<AvatarGroup size="32">`.


## Recommendations

### `avatar-group-high-contrast` — RECOMMENDATION · accepted

When high contrast mode is enabled (it applies to the whole theme at the top level), components use higher-contrast colors and harder shadows.

Why: Evgeny (t62u follow-up): high contrast is an accessibility mode set once on the root (data-mode="high-contrast" or prefers-contrast: more). AvatarGroup has no own high-contrast switch: its tokens follow the role and theme values of the active mode.

Correct — Set the mode once on the root: `data-theme="light" data-mode="high-contrast"` on the html element, and every component switches together.

### `avatar-group-motion-tokens` — RECOMMENDATION · accepted

AvatarGroup animates the image fade-in of each avatar (emphasized easing) with the motion tokens (motion.duration.*, motion.easing.*): standard easing for color and state changes, emphasized easing for movement and appearance. Do not add other transitions or durations; reduced motion turns them off.

Why: Evgeny (t62u): components animate smoothly; motion tokens accepted (fast 120, base 200, slow 320 ms; standard and emphasized easing). They are design tokens, not a user-facing setting; prefers-reduced-motion collapses every motion.duration.* token to 0ms.

Correct — Keep the built-in transitions: Use the component as is; it reads --gd-motion-* through its own tokens.


## Anti-patterns

General:

- Do not show more than 5 circles.
- Do not change the overlap or the ring.
- Do not mix sizes in one group.

By rule (see /docs/avatar-group):

- `avatar-group-max` (STRICT) — 7 circles: Every member rendered in a long stack.
- `avatar-group-cutout` (STRICT) — White border ring: A 2 px white border that shows on a gray card.
- `avatar-group-high-contrast` (RECOMMENDATION) — A per-component contrast prop: Not rendered: AvatarGroup has no contrast prop, and local color overrides break the theme-level mode.
- `avatar-group-motion-tokens` (RECOMMENDATION) — A custom transition class: Not rendered: transition-all duration-700 on the component breaks the shared timing and ignores reduced motion.

## Agent instructions

Must:
- Give the group an aria-label.
- Pass Avatar children with names.

Must not:
- Render more than 5 circles.
- Fake the ring with a border.

Stop and ask when:
- A vertical or wrapped stack is requested (not designed).
