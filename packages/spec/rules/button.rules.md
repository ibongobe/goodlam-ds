# Button rules for agents

> **What this file is.** The source of truth for how to place and combine buttons: what is allowed, what is forbidden (STRICT), recommendations, and anti-patterns. Give it to your coding agent.
> Button **styles** (types, sizes, colors, states, gap values) are not described here: they live in the tokens (`button.*`) and `components.json`.
> `packages/spec/examples/component-rules/button.rules.json` is the machine mirror of this file for MCP `check_violations` and the live showcase examples; `pnpm validate` fails if the two disagree.

Status: rules marked **accepted** come from Evgeny (t34u, t44u, t47u, t59u, t60u). Everything marked **proposal** is derived from UX heuristics and waits for review.

## When to use

- To start an action, submit a form, or confirm a dialog.
- As a group of related actions with one clear main action.

## When not to use

- Navigating to another page or URL: use a link (no link component in the approved set yet, stop and ask).
- Toggling a setting on or off (no switch or toggle component yet, stop and ask).

## Choosing a variant

| Variant | Use for | Avoid | Status |
| --- | --- | --- | --- |
| `accent` | The main action of a screen, form, or dialog in the neutral black/white style. | More than one per group; next to primary. | proposal |
| `primary` | The main action where the brand color should lead (onboarding, checkout, the hero call to action). | More than one per group; next to accent; decorative use without an action. | proposal |
| `secondary` | Supporting actions next to an emphasis button (Cancel, Back, Save draft); the default supporting style. | Mixing with outline or ghost in the same group. | proposal |
| `outline` | Supporting actions on busy or tinted surfaces where a filled grey would add weight. | Mixing with secondary or ghost in the same group. | proposal |
| `ghost` | Low-emphasis and repeated actions: toolbars, table rows, icon-only buttons, dismiss. | The only action of a form; mixing with secondary or outline in a group. | proposal |
| `danger` | Irreversible or destructive actions (delete, remove access), with a confirmation or undo. | Reversible actions; next to primary or accent; two danger buttons in one group. | proposal |

## Choosing a size

| Size | Use for | Avoid | Status |
| --- | --- | --- | --- |
| 48 | Touch-first and mobile layouts, full-width stacked actions, hero calls to action. |  | proposal |
| 44 | Large forms and dialogs on touch devices. |  | proposal |
| 40 | Default size for desktop forms, dialogs, and page actions. |  | accepted |
| 36 | Compact forms, cards, and side panels. |  | proposal |
| 32 | Dense UI: toolbars, filters, table headers. |  | proposal |
| 28 | Very dense UI: table rows, inline actions, chips next to text. | Primary touch targets (too small for touch). | proposal |

## Choosing a shape

| Shape | Use for | Status |
| --- | --- | --- |
| pill (default) | Buttons on their own: page actions, dialogs, toolbars. | accepted (t27u) |
| rounded | Anywhere: the same corner radius as the TextField at that size (Evgeny, t59u; "use anywhere", t60u). | accepted |

## Size dependencies

Shared with TextField (`components.json` → `sizeScale`; `pnpm validate` checks the tokens against it). 13 px text pairs with an 18 px icon (Evgeny, t59u). Evgeny accepted the other icon pairs, paddings and radii (t60u). The icon sits closer to the label since t60u: the distance is the gap plus the label padding, about 8 px at size 40 (was 14). Only the 40 value is Evgeny's; the other sizes keep the old ratio (8/14) and wait for review.

| Size | Text (size / line height) | Icon | Padding | Label padding | Gap | Icon to label (gap + label padding) | Rounded radius |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 48 | body-primary 15/22 | 20 | 16 | 6 | 2 | 8 (was 14) | 14 |
| 44 | body-primary 15/22 | 20 | 16 | 6 | 2 | 8 (was 14) | 14 |
| 40 | body-secondary 13/20 | 18 | 14 | 6 | 2 | 8 (was 14) | 12 |
| 36 | body-secondary 13/20 | 18 | 12 | 4 | 2 | 6 (was 10) | 10 |
| 32 | body-secondary 13/20 | 18 | 12 | 4 | 2 | 6 (was 10) | 10 |
| 28 | body-small 11/18 | 16 | 10 | 4 | 0 | 4 (was 8) | 8 |

## Allowed

- Icon-only buttons, in any variant and size.
- Use one emphasis button per group and put it at the trailing end.
- Use button.group.gap.{size} between buttons of that size.
- Label is a verb phrase that names the result (see button-label-verb-first).
- No placeholder or lorem labels in shipped UI or in state examples.

## Forbidden — STRICT (checked by MCP `check_violations`)

### `button-group-one-emphasis` — STRICT · accepted

A group has at most one emphasis button: one primary OR one accent, never two of either and never one of each.

Why: Evgeny (t34u). One clear main action per group.

Correct — One primary, the rest secondary: “Cancel” (secondary, 40) · “Save changes” (primary, 40)

### `button-group-emphasis-companions` — STRICT · accepted

If the group has a primary or accent button, every other button is secondary, outline, or ghost.

Why: Evgeny (t34u). Danger next to an emphasis button competes with it, so danger is not allowed beside primary or accent.

Correct — Accent with outline: “Back” (outline, 40) · “Continue” (accent, 40)

### `button-group-single-secondary-style` — STRICT · accepted

All non-emphasis buttons in a group share one style: all secondary, all outline, or all ghost. Once a style is chosen next to the emphasis button, a third button cannot use a different one.

Why: Evgeny (t34u): primary, then secondary, then the third button cannot be ghost or outline.

Correct — Primary + two secondary: “Cancel” (secondary, 40) · “Save draft” (secondary, 40) · “Publish” (primary, 40)

### `button-group-gap-token` — STRICT · accepted

The gap between buttons in a group is the token button.group.gap.{size} for the buttons' size. No raw or other spacing values.

Why: Evgeny (t34u): 40 px buttons have an 8 px gap. Other sizes are derived as height × 0.2, rounded to the nearest step of the 2-px part of the size scale (derivation is a proposal).

Correct — 40 px buttons, 8 px gap: “Cancel” (secondary, 40) · “Save” (primary, 40) — gap `{button.group.gap.40}`

### `button-group-same-size` — STRICT · accepted

All buttons in one group use the same size.

Why: Evgeny (t44u): buttons in a group use one size. Mixed heights also break the baseline and the gap token (chosen by size).

Correct — All 40: “Cancel” (secondary, 40) · “Save” (primary, 40)

### `button-group-one-danger` — STRICT · proposal

A group has at most one danger button.

Why: Two destructive actions side by side are easy to confuse.

Correct — One danger with secondary: “Keep” (secondary, 40) · “Delete project” (danger, 40)

### `button-group-one-loading` — STRICT · proposal

At most one button in a group is loading at a time; the others stay as they are (do not mark them loading).

Why: Only the action the user triggered is in progress.

Correct — Only the submitted action loads: “Cancel” (secondary, 40) · “Save” (primary, 40, loading)


### `button-icon-size-follows-text` — STRICT · accepted

Icons in a Button use the icon size of the button size: 18 px with 13 px text (sizes 40, 36, 32). Do not resize icons.

Why: Evgeny (t59u): 13 pt text pairs with an 18 px icon. The 16 px (11 px text, size 28) and 20 px (15 px text, sizes 48 and 44) pairs keep the same ratio (proposal).

Correct — 18 px icon at 40: “Add item” (secondary, 40, icon before)

### `button-high-contrast` — STRICT · accepted

When high contrast mode is enabled (it applies to the whole theme at the top level), components use higher-contrast colors and harder shadows. The Button follows the theme: never set colors, borders or shadows on it to fake or to switch off high contrast.

Why: Evgeny (t60u): high contrast is an accessibility mode of the whole theme (data-mode=high-contrast on the root), not a per-component prop. In the theme the outline button border becomes fg.color.muted (hover fg.color.secondary, pressed fg.color.default); the other button colors follow the HC roles. The exact HC values are derived (t60u) and wait for review.

Correct — Plain buttons; the theme switches them to high contrast: “Cancel” (outline, 40) · “Save” (accent, 40)

## Recommendations

### `button-group-emphasis-placement` — RECOMMENDATION · proposal

Put the emphasis button at the trailing end of a row (right in LTR, left in RTL). In a vertical stack, put it first (top).

Why: Follows reading order and the common platform convention for dialogs and forms.

Correct — Emphasis last in LTR: “Cancel” (secondary, 40) · “Save” (primary, 40)

### `button-danger-needs-confirmation` — RECOMMENDATION · proposal

Use danger only for irreversible or destructive actions, confirm them (dialog or undo), and keep danger in its own group, apart from the main flow.

Why: Prevents accidental destructive clicks.

Correct — Danger with a safe exit: “Keep project” (secondary, 40) · “Delete project” (danger, 40)

### `button-label-verb-first` — RECOMMENDATION · proposal

Labels start with a verb and name the result, in sentence case, up to about three words. Avoid OK, Yes, Submit, or Click here.

Why: Specific labels tell the user what will happen.

Correct — Specific verbs: “Discard draft” (secondary, 40) · “Publish post” (primary, 40)

### `button-disabled-needs-reason` — RECOMMENDATION · proposal

Do not disable a button without telling the user why. Prefer an enabled button that shows validation, or add a hint next to it.

Why: Disabled controls are not focusable and give no feedback.

Correct — Enabled, validation on press: “Create account” (primary, 40)

### `button-group-max-three` — RECOMMENDATION · proposal

Show at most three buttons in a group. Move the rest into a menu.

Why: More choices slow the decision (Hick's law).

Correct — Three actions: “Cancel” (secondary, 40) · “Save draft” (secondary, 40) · “Publish” (primary, 40)

### `button-full-width-on-mobile` — RECOMMENDATION · proposal

Below the md breakpoint (768 px), form and sheet actions stretch to full width and stack vertically, emphasis on top, with the same gap token.

Why: Larger touch targets and no cramped rows on narrow screens.

Correct — Stacked, full width: “Save” (primary, 48, full width) · “Cancel” (secondary, 48, full width) — stacked, gap `{button.group.gap.48}`

### `button-loading-keeps-label` — RECOMMENDATION · proposal

While loading, keep the button width and the original label for screen readers (aria-busy); do not swap the label for Loading….

Why: Prevents layout shift and keeps the action's name.

Correct — Width kept, spinner: “Save changes” (primary, 40, loading)

### `button-skeleton-only-for-content` — RECOMMENDATION · proposal

Use skeleton only while the surrounding content is loading, never to show that an action is in progress (use loading).

Why: Skeleton means not yet loaded; loading means working.

Correct — Skeleton while the card loads: (secondary, 40, skeleton) · (primary, 40, skeleton)


### `button-shape-rounded-option` — RECOMMENDATION · accepted

shape="rounded" (corners = the TextField radius at the button size) is a general option and may be used anywhere, with or without a field. The default stays pill.

Why: Evgeny (t60u): rounded buttons can be used anywhere. When a rounded button sits in a row with a field, take the field size so heights and corners line up (proposal).

Correct — Rounded buttons on their own, in a dialog footer: “Cancel” (secondary, 40, rounded) · “Save” (accent, 40, rounded)

## Anti-patterns

General:

- Do not mix primary and accent in one group.
- Do not mix secondary, outline, and ghost in one group.
- Do not invent colors or sizes; use the six types and six sizes.

By rule (live examples on /docs/button):

- `button-group-one-emphasis` (STRICT) — Primary and accent in one group: “Publish” (accent, 40) · “Save changes” (primary, 40)
- `button-group-emphasis-companions` (STRICT) — Danger next to primary: “Delete” (danger, 40) · “Save changes” (primary, 40)
- `button-group-single-secondary-style` (STRICT) — Primary + secondary + ghost: “Cancel” (ghost, 40) · “Save draft” (secondary, 40) · “Publish” (primary, 40)
- `button-group-gap-token` (STRICT) — 40 px buttons, 24 px gap: “Cancel” (secondary, 40) · “Save” (primary, 40) — gap `{size.24}`
- `button-group-same-size` (STRICT) — 40 next to 32: “Cancel” (secondary, 32) · “Save” (primary, 40)
- `button-group-one-danger` (STRICT) — Two danger buttons: “Delete” (danger, 40) · “Delete all” (danger, 40)
- `button-group-one-loading` (STRICT) — Every button loading: “Cancel” (secondary, 40, loading) · “Save” (primary, 40, loading)
- `button-group-emphasis-placement` (RECOMMENDATION) — Emphasis first in LTR: “Save” (primary, 40) · “Cancel” (secondary, 40)
- `button-danger-needs-confirmation` (RECOMMENDATION) — Danger for a reversible action: “Hide” (danger, 40)
- `button-label-verb-first` (RECOMMENDATION) — Vague labels: “No” (secondary, 40) · “OK” (primary, 40)
- `button-disabled-needs-reason` (RECOMMENDATION) — Disabled with no explanation: “Create account” (primary, 40, disabled)
- `button-group-max-three` (RECOMMENDATION) — Five actions: “Cancel” (secondary, 40) · “Preview” (secondary, 40) · “Duplicate” (secondary, 40) · “Save draft” (secondary, 40) · “Publish” (primary, 40)
- `button-full-width-on-mobile` (RECOMMENDATION) — Cramped row on mobile: “Cancel” (secondary, 28) · “Save” (primary, 28)
- `button-loading-keeps-label` (RECOMMENDATION) — Label replaced: “Loading…” (primary, 40)
- `button-skeleton-only-for-content` (RECOMMENDATION) — Skeleton after pressing Save: “Cancel” (secondary, 40) · (primary, 40, skeleton)
- `button-icon-size-follows-text` (STRICT) — 24 px icon forced into a 40 px button: not rendered; the component sizes icons from button.size.N.icon.size.
- `button-high-contrast` (STRICT) — A hard-coded border color or shadow to make one button look high contrast: Not rendered: a class or style that sets colors or shadows on the button breaks the token contract; set data-mode=high-contrast on the theme root instead.
- `button-shape-rounded-option` (RECOMMENDATION) — Custom corner radius on a button: Not rendered: a class that sets another radius breaks the token contract; use shape="pill" or shape="rounded".

## Agent instructions

Must:
- Run MCP check_violations with group before returning a button group.
- Pick the gap token by size.
- Leave high contrast to the theme: when data-mode=high-contrast is set, buttons use higher-contrast colors and harder shadows by themselves.
- Use shape="rounded" wherever the design asks for corners like the inputs; it is allowed anywhere (Evgeny, t60u). In a row with a field, use the field size (proposal).

Must not:
- Place two emphasis buttons in one group.
- Mix supporting styles in one group.
- Resize icons inside a button; the size sets the icon (18 px with 13 px text).
- Set colors, borders or shadows on a button to fake or switch off high contrast; the theme does it.

Stop and ask when:
- The design needs a button type, size, or icon that is not in components.json.
- A label is not provided and cannot be taken from the product copy.
