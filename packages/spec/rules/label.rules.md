# Label rules for agents

> **What this file is.** The source of truth for how to use and place the Label: what is allowed, what is forbidden (STRICT), recommendations, and anti-patterns. Give it to your coding agent.
> Label **styles** (size, colors, states, typography, motion) are not described here: they live in the tokens (`label.*`) and `components.json`.
> `packages/spec/examples/component-rules/label.rules.json` is the machine mirror of this file for MCP `check_violations` and the docs showcase; `pnpm validate` fails if the two disagree.

Status: all rules accepted by Evgeny (t60u, t62u and the t62u follow-up): a dark 13 px medium title, a gray 11 px description 2 px under it, a toggle for the description, fields that can hide the label, theme-level high contrast and the motion tokens.

## When to use

- On top of a TextField, Select, RadioGroup or CheckboxGroup to name the value and, when needed, explain it in one line.
- As the heading of a settings group (reference: “MCP tool usage” with a gray description).

## When not to use

- Page or section headings: use the typography heading roles, not Label.
- Validation errors: they belong in the field's error message, not in the label description.
- Long help text of more than one or two lines: stop and ask (a help pattern is not designed yet).

## Allowed

- Use one Label per field or group, above it.
- Take every style from label.* tokens; the component already does this.
- Turn the description off (showDescription=false) when the title says enough (Evgeny, t62u).
- Titles and descriptions come from the product copy. No lorem, no “Label” or “Description” in shipped UI.
- The title is a short noun phrase in sentence case without a trailing colon (Work email, MCP tool usage).

## Forbidden — STRICT (checked by MCP `check_violations`)

### `label-type-pairing` — STRICT · accepted

The title is 13 px body-secondary in the default text color; the description is 11 px body-small in the secondary (gray) color. Do not change sizes or colors.

Why: Evgeny (t62u): Label text dark 13, description gray 11.

Correct — Title and description: title “MCP tool usage”, description “Choose which projects can call Goodlam MCP tools.”


## Recommendations

### `label-one-per-control` — RECOMMENDATION · accepted

Each field or group has one visible Label, or an aria-label when the design hides the label. Do not stack two labels.

Why: One accessible name per control (WCAG 1.3.1, 4.1.2). Fields and groups can hide the visible label (Evgeny, t62u), then they need aria-label.

Correct — One label on a radio group: title “Access”, three radios under it.

### `label-description-short` — RECOMMENDATION · accepted

Keep the description to one short sentence that helps choose or fill the value. Hide it when it repeats the title.

Why: The 11 px gray line is for a hint, not documentation; long text there is hard to read.

Correct — One helpful sentence: title “Default project”, description “New chats open in this project.”

### `label-disabled-with-field` — RECOMMENDATION · accepted

Use isDisabled on the Label only together with the disabled field or group it names.

Why: The disabled colors signal that the whole control is unavailable; a disabled label on an enabled field is misleading.

Correct — Disabled group, disabled label: RadioGroup isDisabled; its Label follows.

### `label-high-contrast` — RECOMMENDATION · accepted

When high contrast mode is enabled (it applies to the whole theme at the top level), components use higher-contrast colors and harder shadows.

Why: Evgeny (t62u follow-up): high contrast is an accessibility mode set once on the root (data-mode="high-contrast" or prefers-contrast: more). Label has no own high-contrast switch: its tokens follow the role and theme values of the active mode.

Correct — Set the mode once on the root: `data-theme="light" data-mode="high-contrast"` on the html element, and every component switches together.

### `label-motion-tokens` — RECOMMENDATION · accepted

Label animates color changes (disabled) with the motion tokens (motion.duration.*, motion.easing.*): standard easing for color and state changes, emphasized easing for movement and appearance. Do not add other transitions or durations; reduced motion turns them off.

Why: Evgeny (t62u): components animate smoothly; motion tokens accepted (fast 120, base 200, slow 320 ms; standard and emphasized easing). They are design tokens, not a user-facing setting; prefers-reduced-motion collapses every motion.duration.* token to 0ms.

Correct — Keep the built-in transitions: Use the component as is; it reads --gd-motion-* through its own tokens.


## Anti-patterns

General:

- Do not restyle the title or description (size, weight, color).
- Do not put links, buttons or icons inside the title.
- Do not use the description for error messages.

By rule (see /docs/label):

- `label-type-pairing` (STRICT) — A 15 px bold title with a black description: Not rendered: the component has no size or color props; a class that changes them breaks the token contract.
- `label-one-per-control` (RECOMMENDATION) — A heading plus a Label for the same field: title “Email” above a field that also has label “Email”.
- `label-description-short` (RECOMMENDATION) — A paragraph in the description: Three lines of policy text under the title.
- `label-disabled-with-field` (RECOMMENDATION) — Gray label on an active field: isDisabled on the Label only.
- `label-high-contrast` (RECOMMENDATION) — A per-component contrast prop: Not rendered: Label has no contrast prop, and local color overrides break the theme-level mode.
- `label-motion-tokens` (RECOMMENDATION) — A custom transition class: Not rendered: transition-all duration-700 on the component breaks the shared timing and ignores reduced motion.

## Agent instructions

Must:
- Pass the title as children and the help line as description.
- Inside RAC fields and groups, render Label as a child so it is associated automatically; standalone, pass htmlFor.

Must not:
- Set a font size, weight or color on the Label.
- Use the Label as a page heading.

Stop and ask when:
- The design needs a required marker, an info icon or a link in the label: not designed yet.
- The copy for the title or description is not provided.
