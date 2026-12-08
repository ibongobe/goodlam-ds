# Avatar rules for agents

> **What this file is.** The source of truth for how to use and place the Avatar: what is allowed, what is forbidden (STRICT), recommendations, and anti-patterns. Give it to your coding agent.
> Avatar **styles** (size, colors, states, typography, motion) are not described here: they live in the tokens (`avatar.*`) and `components.json`.
> `packages/spec/examples/component-rules/avatar.rules.json` is the machine mirror of this file for MCP `check_violations` and the docs showcase; `pnpm validate` fails if the two disagree.

Status: accepted rules come from Evgeny (t62u): circle, sizes 20–128, types image / icon / text letter / crypto coin, accent or secondary background for icon and text, theme-level high contrast and the motion tokens. Everything marked **proposal** is derived and waits for review.

## When to use

- Next to a person's or team's name in lists, comments, headers.
- A coin or token next to its ticker (type crypto).
- A stack of people on a card: AvatarGroup.

## When not to use

- A status or count: use Badge.
- A generic product icon or logo that is not a person, team or coin: use the icon on its own.
- An action: wrap the avatar in a Button or link instead of adding behavior to it.

## Choosing a size

| Size | Use for | Avoid | Status |
| --- | --- | --- | --- |
| 20 | Inline in text and dense tables. | Profile headers. | proposal |
| 24 | Dense lists and chips. | Profile headers. | proposal |
| 28 | Compact list rows. |  | proposal |
| 32 | Default: list rows and comments. |  | proposal |
| 40 | Cards and menus with a name and a second line. | Dense tables. | proposal |
| 48 | Larger cards and conversation headers. | Dense tables. | proposal |
| 64 | Profile cards. | Lists. | proposal |
| 128 | Profile pages and settings. | Lists. | proposal |

## Allowed

- Pass name: it is the accessible name and the letter fallback.
- Use one size per list.
- Use crypto icons from one library (proposal: web3icons, MIT).
- Text avatars show one letter (the first letter of the name), uppercase (proposal).
- Use the real photo or coin; no stock faces or placeholder images in shipped UI.

## Forbidden — STRICT (checked by MCP `check_violations`)

### `avatar-tokens-only` — STRICT · accepted

Avatar is a circle in sizes 20, 24, 28, 32, 40, 48, 64 or 128 only, with the accent or secondary background for icon and text. No other sizes, shapes or colors.

Why: Evgeny (t62u): fixed sizes and two backgrounds.

Correct — Designed size: size="40" color="accent".

### `avatar-name` — STRICT · proposal

Every Avatar gets name (person or coin); a purely decorative avatar next to the visible name passes aria-hidden.

Why: WCAG 1.1.1: images need a text alternative.

Correct — Named: `<Avatar name="Anna Petrova" type="image" src=… />`.


## Recommendations

### `avatar-crypto-library` — RECOMMENDATION · proposal

Crypto avatars use coin icons from web3icons (@web3icons/react, MIT, 2,000+ tokens; the background variant fills the circle) passed as icon; the Avatar does not bundle a coin set. Coin logos remain the trademarks of their projects.

Why: One maintained, MIT-licensed source; tree-shakeable per icon so only used coins ship. Alternative: cryptocurrency-icons (CC0) but unmaintained since 2022.

Correct — Library coin: `<Avatar type="crypto" name="Bitcoin" icon={<TokenBTC variant="background" />} />`.

### `avatar-high-contrast` — RECOMMENDATION · accepted

When high contrast mode is enabled (it applies to the whole theme at the top level), components use higher-contrast colors and harder shadows.

Why: Evgeny (t62u follow-up): high contrast is an accessibility mode set once on the root (data-mode="high-contrast" or prefers-contrast: more). Avatar has no own high-contrast switch: its tokens follow the role and theme values of the active mode.

Correct — Set the mode once on the root: `data-theme="light" data-mode="high-contrast"` on the html element, and every component switches together.

### `avatar-motion-tokens` — RECOMMENDATION · accepted

Avatar animates the image fade-in when it loads (emphasized easing) with the motion tokens (motion.duration.*, motion.easing.*): standard easing for color and state changes, emphasized easing for movement and appearance. Do not add other transitions or durations; reduced motion turns them off.

Why: Evgeny (t62u): components animate smoothly; motion tokens accepted (fast 120, base 200, slow 320 ms; standard and emphasized easing). They are design tokens, not a user-facing setting; prefers-reduced-motion collapses every motion.duration.* token to 0ms.

Correct — Keep the built-in transitions: Use the component as is; it reads --gd-motion-* through its own tokens.


## Anti-patterns

General:

- Do not restyle the circle (size, radius, colors).
- Do not put two letters or a word in a text avatar.
- Do not mix accent and secondary in one list without a reason (proposal).

By rule (see /docs/avatar):

- `avatar-tokens-only` (STRICT) — Custom size or color: A 36 px avatar or a pink background set with classes.
- `avatar-name` (STRICT) — Unnamed image: An image avatar without name or alt.
- `avatar-crypto-library` (RECOMMENDATION) — Hand-drawn coin: A letter B on an orange circle.
- `avatar-high-contrast` (RECOMMENDATION) — A per-component contrast prop: Not rendered: Avatar has no contrast prop, and local color overrides break the theme-level mode.
- `avatar-motion-tokens` (RECOMMENDATION) — A custom transition class: Not rendered: transition-all duration-700 on the component breaks the shared timing and ignores reduced motion.

## Agent instructions

Must:
- Pass name to every Avatar.
- Use a designed size and color.

Must not:
- Set sizes or colors with classes.
- Invent coin icons.

Stop and ask when:
- A square or rounded-square avatar is requested.
- A status dot on the avatar is requested (not designed yet).
