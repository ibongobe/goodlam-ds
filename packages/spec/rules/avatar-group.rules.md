# AvatarGroup rules for agents

> **What this file is.** The source of truth for how to use and place the AvatarGroup: what is allowed, what is forbidden (STRICT), recommendations, and anti-patterns. Give it to your coding agent.
> AvatarGroup **styles** (size, colors, states, typography, motion) are not described here: they live in the tokens (`avatar-group.*`) and `components.json`.
> `packages/spec/examples/component-rules/avatar-group.rules.json` is the machine mirror of this file for MCP `check_violations` and the docs showcase; `pnpm validate` fails if the two disagree.

## When to use

- Members of a project, chat or document on a card or header.
- Participants of an event in a list row.

## When not to use

- The full list of people matters: use a list with names.
- One person: use Avatar.

## Choosing a size

| Size | Use for | Avoid | Status |
| --- | --- | --- | --- |
| 20 | Rows and cards (32 is the default). | | proposal |
| 24 | Rows and cards (32 is the default). | | proposal |
| 28 | Rows and cards (32 is the default). | | proposal |
| 32 | Rows and cards (32 is the default). | | proposal |
| 40 | Headers and empty states. | Dense rows. | proposal |
| 48 | Headers and empty states. | Dense rows. | proposal |
| 64 | Headers and empty states. | Dense rows. | proposal |
| 128 | Headers and empty states. | Dense rows. | proposal |

## Allowed

- Pass the avatars in a meaningful order (owner first).
- Let the +N count the hidden people; link it to the full list when needed.
- The group has an aria-label that says who they are (“Project members”).

## Forbidden — STRICT (checked by MCP `check_violations`)

### `avatar-group-max` — STRICT · accepted

An AvatarGroup shows at most 5 circles; with more people the last circle is a gray +N.

: up to 5 avatars, the last one +N.

Correct — 4 avatars + “+3”: 7 members with max 5.

### `avatar-group-cutout` — STRICT · accepted

Overlap and cut-out ring come from tokens (overlap 4 / 6 / 6 / 8 / 10 / 12 / 16 / 32, ring 2 px, 4 px at 128); the ring is a mask, not a border in the page color.

. A mask keeps the cut-out correct on any background.

Correct — Token overlap: `<AvatarGroup size="32">`.

## Recommendations

### `avatar-group-motion-tokens` — RECOMMENDATION · accepted

AvatarGroup uses each Avatar fade ({motion.duration.slow}, {motion.easing.emphasized}). The overlap does not animate. prefers-reduced-motion collapses motion.duration.* to 0ms, and spatial transforms are dropped so only an instant opacity change remains. Do not override the transition with a custom duration, a bounce easing, or an ad-hoc keyframe.


AvatarGroup animates the image fade-in of each avatar (emphasized easing) with the motion tokens (motion.duration.*, motion.easing.*): standard easing for color and state changes, emphasized easing for movement and appearance. Do not add other transitions or durations; reduced motion turns them off.

: components animate smoothly; motion tokens accepted (fast 120, base 200, slow 320 ms; standard and emphasized easing). They are design tokens, not a user-facing setting; prefers-reduced-motion collapses every motion.duration.* token to 0ms.

Correct — Keep the built-in transitions: Use the component as is; it reads --gd-motion-* through its own tokens.
## Anti-patterns

General:

- Do not show more than 5 circles.
- Do not change the overlap or the ring.
- Do not mix sizes in one group.

By rule (see /docs/avatar-group):

- `avatar-group-max` (STRICT) — 7 circles: Every member rendered in a long stack.
- `avatar-group-cutout` (STRICT) — White border ring: A 2 px white border that shows on a gray card.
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
