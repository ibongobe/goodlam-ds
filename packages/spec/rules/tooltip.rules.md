# Tooltip rules for agents

> **What this file is.** The source of truth for how to use and place the Tooltip: what is allowed, what is forbidden (STRICT), recommendations, and anti-patterns. Give it to your coding agent.
> Tooltip **styles** (size, colors, states, typography, motion) are not described here: they live in the tokens (`tooltip.*`) and `components.json`.
> `packages/spec/examples/component-rules/tooltip.rules.json` is the machine mirror of this file for MCP `check_violations` and the docs showcase; `pnpm validate` fails if the two disagree.

Status: **proposal**. The requirement comes from Evgeny (t75u): two variants, plain text and custom content such as an image, a video or buttons. Everything else (look, sizes, delays, placement, keyboard and touch behavior) is derived within the DS and waits for review. The shared high contrast and motion rules are accepted.

## When to use

- Plain: name or explain an icon-only control ("Copy link", "Archive"), or show a truncated value in full.
- Plain: a keyboard shortcut next to the action name ("Bold ⌘B").
- Rich: a preview on hover or focus (a player card, a feature teaser with an image or a short video) with up to 2 follow-up actions.

## When not to use

- Information the user must read to finish a task: show it on the page (helper text, Label description).
- Errors and validation: use the field's danger helper text.
- A list of actions or choices: use a Popover menu (MenuTrigger + PopoverMenu).
- Forms, long text or more than 2 actions: use a Popover with PopoverDialog, or a dialog (not built yet).
- Disabled controls: they get no hover or focus; explain why next to the control instead.

## Choosing a variant

| Variant | Use for | Avoid | Status |
| --- | --- | --- | --- |
| plain | Default: one line of text (two at most) that names or explains the trigger. | Links, buttons, images or anything interactive inside. | proposal |
| rich | Media, a title, a body and up to 2 actions; the user can move onto it and Tab into it. | Plain hints dressed up with a title; content that must stay on screen. | proposal |

## Behavior

| | Plain | Rich |
| --- | --- | --- |
| Role | `tooltip`, `aria-describedby` on the trigger | non-modal `dialog`, named by TooltipTitle or `aria-label`; trigger gets `aria-expanded` / `aria-controls` |
| Opens | hover after `delay` (500 ms), keyboard focus at once | hover after `delay` (300 ms), keyboard focus at once, tap on touch |
| Stays open | while the pointer is on the trigger | while the pointer or focus is on the trigger or the panel (hover bridge over the gap) |
| Closes | Escape, blur, pointer leave (`closeDelay` 100 ms) | Escape (focus back to the trigger), focus leaving both, pointer leaving both (`closeDelay` 300 ms), tap outside |
| Touch | not shown | tap toggles |

Placement: `top` (default), `bottom`, `left`, `right`, each with `start` / `end` alignment. The panel flips to the other side and shifts along the edge to stay `tooltip.collision-padding` from the viewport; `data-placement` reports the side used, and the arrow keeps pointing at the trigger.

## Allowed

- Wrap exactly one focusable element (a Button, an icon Button, a link, or an element with tabIndex 0).
- Give icon-only triggers their own aria-label; the plain tooltip is a description, not the name.
- Put rich content in TooltipMedia, TooltipTitle, TooltipBody and TooltipActions, in that order.
- Name a rich tooltip with TooltipTitle, or aria-label when there is no title.
- Plain text is a fragment in sentence case without a final period, up to about 60 characters (one line, two at most): "Copy link", not "Click here to copy the link." (proposal).
- A rich tooltip has a short title (2–5 words) and a body of 1–3 lines; action labels are verbs ("Open profile", "Invite") (proposal).

## Forbidden — STRICT (checked by MCP `check_violations`)

### `tooltip-tokens-only` — STRICT · proposal

Tooltip comes in two variants, plain and rich, and 12 placements (top / bottom / left / right, each centered, start or end); every style comes from tooltip.* tokens (rich aliases popover.*). No other variants or style overrides.

Why: Evgeny (t75u): tooltips have a plain text variant and a variant with custom content (image / video, buttons and so on). One look per variant keeps hints recognizable; sizes and colors are derived (proposal).

Correct — Built-in variants: `<Tooltip content="Copy link">` and `<Tooltip variant="rich" content={…}>`.

### `tooltip-plain-not-interactive` — STRICT · proposal

A plain tooltip holds text only (a Hotkey for a shortcut is allowed; it is not interactive): no links, Buttons, inputs, images or video. Anything interactive or visual goes in the rich variant.

Why: role tooltip must not contain interactive content (WAI-ARIA), and the plain tooltip closes as soon as the pointer leaves the trigger, so its content cannot be reached. Derived.

Correct — Rich for actions: `<Tooltip variant="rich" content={<TooltipActions>…</TooltipActions>}>`.

### `tooltip-trigger-focusable` — STRICT · proposal

The trigger is one focusable element with its own accessible name, so the tooltip opens on keyboard focus too. An icon-only Button keeps its aria-label; the plain tooltip only describes it.

Why: Hover-only tooltips exclude keyboard and screen reader users (WCAG 1.4.13, 2.1.1). Derived.

Correct — Named icon Button: `<Tooltip content="Archive"><Button aria-label="Archive" iconBefore={<IconArchive />} /></Tooltip>`.

### `tooltip-rich-actions-max` — STRICT · proposal

A rich tooltip has at most 2 actions: Goodlam Buttons size 32 in TooltipActions, at most one of them primary (accent or brand), aligned to the end.

Why: Evgeny (t75u): tooltips have a plain text variant and a variant with custom content (image / video, buttons and so on). A hover card is a glance, not a form; more actions belong in a Popover or a page. Derived.

Correct — Two actions: "Open profile" (secondary) and "Invite" (accent).

### `tooltip-rich-dismissible` — STRICT · proposal

A rich tooltip opens without moving focus, never traps focus, stays open while the pointer or focus is on the trigger or the panel, and closes on Escape (focus returns to the trigger) and when both are left.

Why: WCAG 1.4.13 (content on hover or focus: dismissible, hoverable, persistent). A non-modal dialog that does not steal focus keeps reading order for screen readers. Derived.

Correct — Built-in behavior: Use the component; it renders the panel right after the trigger, so Tab moves into it.


## Recommendations

### `tooltip-placement` — RECOMMENDATION · proposal

Use top (default) for hints on controls in a row and bottom for controls at the top edge (top bars, table headers); left / right for vertical rails and icon sidebars. Let the component flip and shift; do not pick a side to dodge a clipping container.

Why: One default side makes hints predictable; collision handling covers the edges. Derived.

Correct — Rail hint: `placement="right"` on the collapsed sidebar icons.

### `tooltip-arrow` — RECOMMENDATION · proposal

Keep the arrow on (hasArrow, default) when the trigger is small (icons, avatars, badges); turn it off for rich cards on large triggers where it points at nothing in particular. One choice per screen.

Why: Evgeny (t75u brief): the arrow is optional. When to use it is derived.

Correct — Icon hint: A plain tooltip with an arrow on a 32 px icon Button.

### `tooltip-delays` — RECOMMENDATION · proposal

Keep the default delays: plain opens after 500 ms of hover and closes after 100 ms; rich opens after 300 ms and closes 300 ms after the pointer leaves both. Keyboard focus opens at once, and after one tooltip closes the next opens at once for 500 ms (warm-up).

Why: Short enough to feel responsive, long enough not to flash while the pointer passes over a toolbar. Derived (proposal values).

Correct — Defaults: No delay props: the component uses the shared timing.

### `tooltip-rich-media` — RECOMMENDATION · proposal

Rich media is one image or one muted, looping, short video (no sound, up to about 10 s) at the top, full width, in TooltipMedia; give images alt text (or alt="" when the title says it all).

Why: Evgeny (t75u): tooltips have a plain text variant and a variant with custom content (image / video, buttons and so on). One visual keeps the card readable at 320 px; autoplay with sound is hostile on hover. Derived.

Correct — Feature teaser: A 16:9 muted loop above the title "Live scoreboard".

### `tooltip-high-contrast` — RECOMMENDATION · accepted

When high contrast mode is enabled (it applies to the whole theme at the top level), components use higher-contrast colors and harder shadows.

Why: Evgeny (t62u follow-up): high contrast is an accessibility mode set once on the root (data-mode="high-contrast" or prefers-contrast: more). Tooltip has no own high-contrast switch: its tokens follow the role and theme values of the active mode.

Correct — Set the mode once on the root: `data-theme="light" data-mode="high-contrast"` on the html element, and every component switches together.

### `tooltip-motion-tokens` — RECOMMENDATION · accepted

Tooltip animates the panel appearance (fade + short slide from the trigger side) with the motion tokens (motion.duration.*, motion.easing.*): standard easing for color and state changes, emphasized easing for movement and appearance. Do not add other transitions or durations; reduced motion turns them off.

Why: Evgeny (t62u): components animate smoothly; motion tokens accepted (fast 120, base 200, slow 320 ms; standard and emphasized easing). They are design tokens, not a user-facing setting; prefers-reduced-motion collapses every motion.duration.* token to 0ms.

Correct — Keep the built-in transitions: Use the component as is; it reads --gd-motion-* through its own tokens.


## Anti-patterns

General:

- Do not put links, Buttons, inputs or images in a plain tooltip.
- Do not put the only copy of important information in a tooltip.
- Do not open tooltips on click on desktop (except the rich tap toggle on touch).
- Do not nest tooltips or show more than one at a time.
- Do not put a tooltip on a disabled control.

By rule (see /docs/tooltip):

- `tooltip-tokens-only` (STRICT) — Custom tooltip: Not rendered: an aqua tooltip, a 14 px text size or a w-[480px] panel set with classes.
- `tooltip-plain-not-interactive` (STRICT) — A button in a hint: Not rendered: "Copied! Undo" with an Undo link inside a plain tooltip.
- `tooltip-trigger-focusable` (STRICT) — A plain span: Not rendered: a tooltip on a non-focusable icon or a disabled Button.
- `tooltip-rich-actions-max` (STRICT) — A toolbar in a tooltip: Not rendered: four Buttons and a menu in one rich tooltip.
- `tooltip-rich-dismissible` (STRICT) — A focus trap: Not rendered: a rich tooltip that grabs focus on hover or keeps Tab inside it.
- `tooltip-placement` (RECOMMENDATION) — Random sides: Not rendered: neighbouring icon Buttons with top, left and bottom tooltips.
- `tooltip-arrow` (RECOMMENDATION) — Mixed arrows: Not rendered: arrows on some toolbar tooltips and not on others.
- `tooltip-delays` (RECOMMENDATION) — Instant flicker: Not rendered: `delay={0}` on every Button of a toolbar.
- `tooltip-rich-media` (RECOMMENDATION) — A gallery: Not rendered: three images and a carousel in one tooltip.
- `tooltip-high-contrast` (RECOMMENDATION) — A per-component contrast prop: Not rendered: Tooltip has no contrast prop, and local color overrides break the theme-level mode.
- `tooltip-motion-tokens` (RECOMMENDATION) — A custom transition class: Not rendered: transition-all duration-700 on the component breaks the shared timing and ignores reduced motion.

## Agent instructions

Must:
- Use the Goodlam Tooltip from @goodlam/react/tooltip (not RAC Tooltip, title attributes or a hand-made hover box).
- Use variant="rich" for anything with media or actions; keep plain tooltips to short text.
- Give the trigger its own accessible name.

Must not:
- Put interactive content or media in a plain tooltip.
- Restyle the tooltip with classes or set its width.
- Use a tooltip for information the user must see.

Stop and ask when:
- A tooltip size, color or third variant is requested (only plain and rich exist).
- A rich tooltip needs more than 2 actions, a form or scrolling content (use a Popover or a dialog).
- A plain tooltip must work on touch (not designed).
