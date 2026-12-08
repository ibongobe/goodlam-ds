# TextField rules for agents

> **What this file is.** The source of truth for how to use and place the TextField: what is allowed, what is forbidden (STRICT), recommendations, and anti-patterns. Give it to your coding agent.
> TextField **styles** (size, colors, states, typography) are not described here: they live in the tokens (`text-field.*`) and `components.json`.
> `packages/spec/examples/component-rules/text-field.rules.json` is the machine mirror of this file for MCP `check_violations` and the live showcase examples; `pnpm validate` fails if the two disagree.

Status: the one-size rule comes from Evgeny (t57u). Everything marked **proposal** is derived from the accepted Button rules or from accessibility guidance and waits for review.

## When to use

- Single-line text entry in forms and settings: names, emails, IDs, URLs, search terms.
- When the user types a value rather than picking it from a list.

## When not to use

- Multi-line text such as comments or descriptions (no TextArea component yet, stop and ask).
- Choosing from a fixed list of options (no Select or ComboBox component yet, stop and ask).
- Dates, numbers with steppers, or passwords with a show / hide toggle (not designed yet, stop and ask).

## Choosing a size

| Size | Use for | Avoid | Status |
| --- | --- | --- | --- |
| 40 | The only TextField size for now (t57u): forms, dialogs, settings. |  | accepted |

## Allowed

- Put a visible label above every field (proposal).
- Show the error message in the helper slot while isInvalid (proposal).
- Take every style from text-field.* tokens; the component already does this.
- Labels, placeholders, helper and error texts come from the product copy. No lorem, no “Placeholder” or “Label” in shipped UI or in state examples.
- The label names the value in sentence case (Work email, Organization ID), without a trailing colon (proposal).

## Forbidden — STRICT (checked by MCP `check_violations`)

### `text-field-single-size` — STRICT · accepted

Use the one TextField size, 40. Do not set another height or restyle the field to look smaller or larger.

Why: Evgeny (t57u): one size for now. Other sizes are not designed.

Correct — The 40 px field: label “Email”, placeholder “name@company.com”


## Recommendations

### `text-field-visible-label` — RECOMMENDATION · proposal

Give every field a visible label above it. The placeholder is a hint or an example, never the only label.

Why: The placeholder disappears as soon as the user types, and low-contrast placeholder text is hard to read (WCAG 3.3.2).

Correct — Label plus an example placeholder: label “Work email”, placeholder “name@company.com”

### `text-field-error-message` — RECOMMENDATION · proposal

In the danger state, say what is wrong and how to fix it in errorMessage under the field. Do not rely on the red stroke alone.

Why: Color alone does not explain the error (WCAG 1.4.1, 3.3.1). errorMessage is announced with the field.

Correct — Specific error message: label “Work email”, value “anna@”, danger, error “Add the domain after @, for example anna@company.com.”

### `text-field-loading-for-checks` — RECOMMENDATION · proposal

Use loading only while the value is being checked or fetched (for example, availability). Keep the field editable and the value visible.

Why: Loading is a background check, not a lock. Blocking input while waiting makes the form feel frozen.

Correct — Checking a username: label “Username”, value “anna.k”, loading, helper “Checking availability.”

### `text-field-skeleton-only-for-content` — RECOMMENDATION · proposal

Use skeleton only while the surrounding form is loading, never to show that a value is being checked (use loading).

Why: Skeleton means not yet loaded; loading means working. Same rule as Button.

Correct — Skeleton while the form loads: label “Username”, skeleton, helper “Shown while the profile loads.”

### `text-field-disabled-needs-reason` — RECOMMENDATION · proposal

Do not disable a field without saying why. Put the reason in the helper text.

Why: Disabled fields are not focusable and give no feedback. Same rule as Button.

Correct — Disabled with a reason: label “Organization ID”, value “org-4821”, disabled, helper “Set by your administrator.”

### `text-field-icons-decorative` — RECOMMENDATION · proposal

Icon slots are decorative hints (for example, a globe for a website). They are not buttons; for an action inside the field, stop and ask.

Why: The icons are hidden from assistive tech and have no press behavior. An in-field action is not designed yet.

Correct — Globe icon for a website field: label “Website”, placeholder “example.com”, icon before: world


## Anti-patterns

General:

- Do not use the placeholder as the label (proposal).
- Do not override the field height, padding, radius, colors or font.
- Do not invent field sizes, prefixes, suffixes or in-field buttons.

By rule (live examples on /docs/text-field):

- `text-field-single-size` (STRICT) — Field squeezed to 32 px with a custom class: Not rendered: the component has no 32 size, and a class that changes its height breaks the token contract.
- `text-field-visible-label` (RECOMMENDATION) — Placeholder as the only label: no visible label (aria-label “Work email”), placeholder “Work email”
- `text-field-error-message` (RECOMMENDATION) — Red stroke, no message: label “Work email”, value “anna@”, danger
- `text-field-loading-for-checks` (RECOMMENDATION) — Loading used as a skeleton before the form loads: label “Username”, placeholder “Loading…”, loading
- `text-field-skeleton-only-for-content` (RECOMMENDATION) — Skeleton after the user typed: label “Username”, value “anna.k”, skeleton
- `text-field-disabled-needs-reason` (RECOMMENDATION) — Disabled with no explanation: label “Organization ID”, value “org-4821”, disabled
- `text-field-icons-decorative` (RECOMMENDATION) — Arrow icon used as a submit button: label “Website”, placeholder “example.com”, icon after: arrow

## Agent instructions

Must:
- Give every field an accessible name: a visible label, or aria-label when the design has no visible label.
- Pass isInvalid together with an errorMessage that says how to fix the value (proposal).
- Use Tabler icons in iconBefore / iconAfter.

Must not:
- Set a height, padding, radius, color or font on the field.
- Use the placeholder as the only label (proposal).

Stop and ask when:
- The design needs another field size, a multi-line field, a prefix or suffix, or an action inside the field.
- Spacing between stacked fields is needed: there is no token for it yet.
- The label, helper or error copy is not provided and cannot be taken from the product copy.
