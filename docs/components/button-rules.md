# Button rules

> Generated from `packages/spec/examples/component-rules/button.rules.json`. Do not edit by hand.

Status: **proposal**. Button rules (t34u). Group rules marked accepted come from Evgeny (t34u): one emphasis per group, emphasis companions, single secondary style, 8 px gap at 40 px. All other entries are generated from UX heuristics and are PROPOSALS for Evgeny's review. Strict rules are enforced by MCP check_violations (input: group).

## Purpose

Triggers an action. Types set emphasis: primary (brand) and accent are the main action; secondary, outline, and ghost are supporting; danger is destructive.

- To start an action, submit a form, or confirm a dialog.
- As a group of related actions with one clear main action.

## When not to use

- Navigating to another page or URL: use a link (no link component in the approved set yet, stop and ask).
- Toggling a setting on or off (no switch or toggle component yet, stop and ask).

## Usage by variant

| Variant | Use for | Avoid | Status |
| --- | --- | --- | --- |
| `accent` | The main action of a screen, form, or dialog in the neutral black/white style. | More than one per group; next to primary. | proposal |
| `primary` | The main action where the brand color should lead (onboarding, checkout, the hero call to action). | More than one per group; next to accent; decorative use without an action. | proposal |
| `secondary` | Supporting actions next to an emphasis button (Cancel, Back, Save draft); the default supporting style. | Mixing with outline or ghost in the same group. | proposal |
| `outline` | Supporting actions on busy or tinted surfaces where a filled grey would add weight. | Mixing with secondary or ghost in the same group. | proposal |
| `ghost` | Low-emphasis and repeated actions: toolbars, table rows, icon-only buttons, dismiss. | The only action of a form; mixing with secondary or outline in a group. | proposal |
| `danger` | Irreversible or destructive actions (delete, remove access), with a confirmation or undo. | Reversible actions; next to primary or accent; two danger buttons in one group. | proposal |

## Usage by size

| Size | Use for | Avoid | Status |
| --- | --- | --- | --- |
| 48 px | Touch-first and mobile layouts, full-width stacked actions, hero calls to action. |  | proposal |
| 44 px | Large forms and dialogs on touch devices. |  | proposal |
| 40 px | Default size for desktop forms, dialogs, and page actions. |  | proposal |
| 36 px | Compact forms, cards, and side panels. |  | proposal |
| 32 px | Dense UI: toolbars, filters, table headers. |  | proposal |
| 28 px | Very dense UI: table rows, inline actions, chips next to text. | Primary touch targets (too small for touch). | proposal |

## Do

- Use one emphasis button per group and put it at the trailing end.
- Use button.group.gap.{size} between buttons of that size.
- Give icon-only buttons an aria-label.

## Don't (anti-patterns)

- Do not mix primary and accent in one group.
- Do not mix secondary, outline, and ghost in one group.
- Do not invent colors or sizes; use the six types and six sizes.

## Content rules

- `button-content-verb-label` (warning): Label is a verb phrase that names the result (see button-label-verb-first).
- `button-content-no-lorem` (error): No placeholder or lorem labels in shipped UI or in state examples.

## Anti-slop

- `use-tokens-not-raw-values`: Group gaps and every button style come from button.* tokens; no raw px or hex.
- `no-generic-lorem-in-states`: State examples use real verb labels.
- `stop-on-missing-data`: If a needed type, size, or icon is not in the system, stop and ask.

## Group spacing

| Button size | Gap | Token |
| --- | --- | --- |
| 48 px | 10 px | `{button.group.gap.48}` |
| 44 px | 8 px | `{button.group.gap.44}` |
| 40 px | 8 px | `{button.group.gap.40}` |
| 36 px | 8 px | `{button.group.gap.36}` |
| 32 px | 6 px | `{button.group.gap.32}` |
| 28 px | 6 px | `{button.group.gap.28}` |

## STRICT rules (prohibitions, checked by MCP `check_violations`)

### `button-group-one-emphasis` — STRICT · accepted

A group has at most one emphasis button: one primary OR one accent, never two of either and never one of each.

Why: Evgeny (t34u). One clear main action per group.

- ✅ Do — One primary, the rest secondary: “Cancel” (secondary, 40) · “Save changes” (primary, 40)
- ❌ Don't — Primary and accent in one group: “Publish” (accent, 40) · “Save changes” (primary, 40)

### `button-group-emphasis-companions` — STRICT · accepted

If the group has a primary or accent button, every other button is secondary, outline, or ghost.

Why: Evgeny (t34u). Danger next to an emphasis button competes with it, so danger is not allowed beside primary or accent.

- ✅ Do — Accent with outline: “Back” (outline, 40) · “Continue” (accent, 40)
- ❌ Don't — Danger next to primary: “Delete” (danger, 40) · “Save changes” (primary, 40)

### `button-group-single-secondary-style` — STRICT · accepted

All non-emphasis buttons in a group share one style: all secondary, all outline, or all ghost. Once a style is chosen next to the emphasis button, a third button cannot use a different one.

Why: Evgeny (t34u): primary, then secondary, then the third button cannot be ghost or outline.

- ✅ Do — Primary + two secondary: “Cancel” (secondary, 40) · “Save draft” (secondary, 40) · “Publish” (primary, 40)
- ❌ Don't — Primary + secondary + ghost: “Cancel” (ghost, 40) · “Save draft” (secondary, 40) · “Publish” (primary, 40)

### `button-group-gap-token` — STRICT · accepted

The gap between buttons in a group is button.group.gap.{size} for the buttons' size: 48 → 10, 44 → 8, 40 → 8, 36 → 8, 32 → 6, 28 → 6 px. No raw or other spacing values.

Why: Evgeny (t34u): 40 px buttons have an 8 px gap. Other sizes are derived as height × 0.2, rounded to the nearest step of the 2-px part of the size scale (derivation is a proposal).

- ✅ Do — 40 px buttons, 8 px gap: “Cancel” (secondary, 40) · “Save” (primary, 40) — gap {button.group.gap.40}
- ❌ Don't — 40 px buttons, 24 px gap: “Cancel” (secondary, 40) · “Save” (primary, 40) — gap {size.24}

### `button-group-same-size` — STRICT · PROPOSAL for review

All buttons in one group use the same size.

Why: Mixed heights break the baseline and the gap token (which is chosen by size).

- ✅ Do — All 40: “Cancel” (secondary, 40) · “Save” (primary, 40)
- ❌ Don't — 40 next to 32: “Cancel” (secondary, 32) · “Save” (primary, 40)

### `button-group-one-danger` — STRICT · PROPOSAL for review

A group has at most one danger button.

Why: Two destructive actions side by side are easy to confuse.

- ✅ Do — One danger with secondary: “Keep” (secondary, 40) · “Delete project” (danger, 40)
- ❌ Don't — Two danger buttons: “Delete” (danger, 40) · “Delete all” (danger, 40)

### `button-group-one-loading` — STRICT · PROPOSAL for review

At most one button in a group is loading at a time; the others stay as they are (do not mark them loading).

Why: Only the action the user triggered is in progress.

- ✅ Do — Only the submitted action loads: “Cancel” (secondary, 40) · “Save” (primary, 40, loading)
- ❌ Don't — Every button loading: “Cancel” (secondary, 40, loading) · “Save” (primary, 40, loading)

### `button-icon-only-needs-label` — STRICT · PROPOSAL for review

An icon-only button must have an accessible name (aria-label).

Why: WCAG 4.1.2 Name, Role, Value.

- ✅ Do — Icon-only with aria-label: (ghost, 40, icon-only, aria-label "Close")
- ❌ Don't — Icon-only without a name: (ghost, 40, icon-only, no label)

## RECOMMENDATIONS (agent guidance)

### `button-group-emphasis-placement` — RECOMMENDATION · PROPOSAL for review

Put the emphasis button at the trailing end of a row (right in LTR, left in RTL). In a vertical stack, put it first (top).

Why: Follows reading order and the common platform convention for dialogs and forms.

- ✅ Do — Emphasis last in LTR: “Cancel” (secondary, 40) · “Save” (primary, 40)
- ❌ Don't — Emphasis first in LTR: “Save” (primary, 40) · “Cancel” (secondary, 40)

### `button-danger-needs-confirmation` — RECOMMENDATION · PROPOSAL for review

Use danger only for irreversible or destructive actions, confirm them (dialog or undo), and keep danger in its own group, apart from the main flow.

Why: Prevents accidental destructive clicks.

- ✅ Do — Danger with a safe exit: “Keep project” (secondary, 40) · “Delete project” (danger, 40)
- ❌ Don't — Danger for a reversible action: “Hide” (danger, 40)

### `button-label-verb-first` — RECOMMENDATION · PROPOSAL for review

Labels start with a verb and name the result, in sentence case, up to about three words. Avoid OK, Yes, Submit, or Click here.

Why: Specific labels tell the user what will happen.

- ✅ Do — Specific verbs: “Discard draft” (secondary, 40) · “Publish post” (primary, 40)
- ❌ Don't — Vague labels: “No” (secondary, 40) · “OK” (primary, 40)

### `button-disabled-needs-reason` — RECOMMENDATION · PROPOSAL for review

Do not disable a button without telling the user why. Prefer an enabled button that shows validation, or add a hint next to it.

Why: Disabled controls are not focusable and give no feedback.

- ✅ Do — Enabled, validation on press: “Create account” (primary, 40)
- ❌ Don't — Disabled with no explanation: “Create account” (primary, 40, disabled)

### `button-group-max-three` — RECOMMENDATION · PROPOSAL for review

Show at most three buttons in a group. Move the rest into a menu.

Why: More choices slow the decision (Hick's law).

- ✅ Do — Three actions: “Cancel” (secondary, 40) · “Save draft” (secondary, 40) · “Publish” (primary, 40)
- ❌ Don't — Five actions: “Cancel” (secondary, 40) · “Preview” (secondary, 40) · “Duplicate” (secondary, 40) · “Save draft” (secondary, 40) · “Publish” (primary, 40)

### `button-full-width-on-mobile` — RECOMMENDATION · PROPOSAL for review

Below the md breakpoint (768 px), form and sheet actions stretch to full width and stack vertically, emphasis on top, with the same gap token.

Why: Larger touch targets and no cramped rows on narrow screens.

- ✅ Do — Stacked, full width: “Save” (primary, 48, full width) · “Cancel” (secondary, 48, full width) — stacked, gap {button.group.gap.48}
- ❌ Don't — Cramped row on mobile: “Cancel” (secondary, 28) · “Save” (primary, 28)

### `button-loading-keeps-label` — RECOMMENDATION · PROPOSAL for review

While loading, keep the button width and the original label for screen readers (aria-busy); do not swap the label for Loading….

Why: Prevents layout shift and keeps the action's name.

- ✅ Do — Width kept, spinner: “Save changes” (primary, 40, loading)
- ❌ Don't — Label replaced: “Loading…” (primary, 40)

### `button-skeleton-only-for-content` — RECOMMENDATION · PROPOSAL for review

Use skeleton only while the surrounding content is loading, never to show that an action is in progress (use loading).

Why: Skeleton means not yet loaded; loading means working.

- ✅ Do — Skeleton while the card loads: (secondary, 40, skeleton) · (primary, 40, skeleton)
- ❌ Don't — Skeleton after pressing Save: “Cancel” (secondary, 40) · (primary, 40, skeleton)

## Agent instructions

Must:
- Run MCP check_violations with group before returning a button group.
- Pick the gap token by size.

Must not:
- Place two emphasis buttons in one group.
- Mix supporting styles in one group.

Stop and ask when:
- The design needs a button type, size, or icon that is not in components.json.
- A label is not provided and cannot be taken from the product copy.
