# Hotkey rules for agents

> **What this file is.** The source of truth for how to use and place the Hotkey: what is allowed, what is forbidden (STRICT), recommendations, and anti-patterns. Give it to your coding agent.
> Hotkey **styles** (size, colors, states, typography, motion) are not described here: they live in the tokens (`hotkey.*`) and `components.json`.
> `packages/spec/examples/component-rules/hotkey.rules.json` is the machine mirror of this file for MCP `check_violations` and the docs showcase; `pnpm validate` fails if the two disagree.

## When to use

- Next to a menu item that also has a shortcut (inside ListItem: pass hotkey).
- In a tooltip or help text that names a shortcut.

## When not to use

- A status, count or tag: use Badge.
- A shortcut the app does not handle: do not show it.

## Choosing a size

| Size | Use for | Avoid | Status |
| --- | --- | --- | --- |
| 24 | With list items 40. | Dense menus. | proposal |
| 22 | Default: with list items 36 and in text 15. | | proposal |
| 20 | With list items 32 and in text 13. | | proposal |
| 18 | With list items 28 and in text 11. | Large menus. | proposal |

## Allowed

- Pass keys as an array: ["⌘", "K"].
- Inside a ListItem pass hotkey and let the item size the plates.
- Use the platform symbols for modifiers (⌘ ⌥ ⇧ ⌃ on macOS; Ctrl, Alt, Shift on Windows) and one key per plate.
- Show only shortcuts the app really handles.

## Forbidden — STRICT (checked by MCP `check_violations`)

### `hotkey-plates` — STRICT · accepted

One light-gray plate per key with gray text, from hotkey.* tokens; sizes 24 / 22 / 20 / 18 only.

: light-gray keycap plates with gray text; sizes match the list item sizes.

Correct — Plates per key: `<Hotkey keys={["⌘", "K"]} />`.

### `hotkey-item-size` — STRICT · proposal

Inside a ListItem the Hotkey takes the item size (40 → 24, 36 → 22, 32 → 20, 28 → 18); do not pass a different size.

: sizes match the list item sizes. Mapping derived.

Correct — Item sizes it: `<ListItem hotkey={["⌘", "S"]}>Save</ListItem>`.

## Recommendations

### `hotkey-spoken` — RECOMMENDATION · proposal

The Hotkey reads as words (Command K) for assistive tech; add new symbols to the spoken map instead of an aria-label on each use.

Screen readers skip or mispronounce ⌘ ⌥ ⇧.

Correct — Built-in spoken form: Keys from the map: ⌘ ⌥ ⇧ ⌃ ↵ ⌫ ⎋.

### `hotkey-motion-tokens` — RECOMMENDATION · accepted

Hotkey animates plate color when the parent row is disabled, with {motion.duration.fast} and {motion.easing.standard}. Plates do not move. prefers-reduced-motion collapses motion.duration.* to 0ms, and spatial transforms are dropped so only an instant opacity change remains. Do not override the transition with a custom duration, a bounce easing, or an ad-hoc keyframe.


Hotkey animates plate colors when the item is disabled (standard easing) with the motion tokens (motion.duration.*, motion.easing.*): standard easing for color and state changes, emphasized easing for movement and appearance. Do not add other transitions or durations; reduced motion turns them off.

: components animate smoothly; motion tokens accepted (fast 120, base 200, slow 320 ms; standard and emphasized easing). They are design tokens, not a user-facing setting; prefers-reduced-motion collapses every motion.duration.* token to 0ms.

Correct — Keep the built-in transitions: Use the component as is; it reads --gd-motion-* through its own tokens.
## Anti-patterns

General:

- Do not put the whole shortcut on one plate ("⌘K").
- Do not recolor the plates.
- Do not make the Hotkey a button.

By rule (see /docs/hotkey):

- `hotkey-plates` (STRICT) — One plate or a custom color: Not rendered: "⌘K" on one plate, or a dark plate set with classes.
- `hotkey-item-size` (STRICT) — Mismatched size: A 24 Hotkey in a 28 item.
- `hotkey-spoken` (RECOMMENDATION) — Symbols only: A custom kbd with ⌘ and no text alternative.
- `hotkey-motion-tokens` (RECOMMENDATION) — A custom transition class: Not rendered: transition-all duration-700 on the component breaks the shared timing and ignores reduced motion.

## Agent instructions

Must:
- Use one plate per key.
- Let ListItem size the Hotkey.

Must not:
- Recolor or resize plates with classes.
- Show shortcuts the app does not handle.

Stop and ask when:
- A pressed or active keycap state is requested (not designed).
