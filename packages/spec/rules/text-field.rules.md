# TextField rules for agents

> **What this file is.** The source of truth for how to use and place the TextField: what is allowed, what is forbidden (STRICT), recommendations, and anti-patterns. Give it to your coding agent.
> TextField **styles** (size, colors, states, typography) are not described here: they live in the tokens (`text-field.*`) and `components.json`.
> `packages/spec/examples/component-rules/text-field.rules.json` is the machine mirror of this file for MCP `check_violations` and the live showcase examples; `pnpm validate` fails if the two disagree.

Status: accepted rules come from Evgeny (t57u, t59u, t60u): the Button sizes, 13 px text with an 18 px icon, the paddings, icon sizes and radii per size, the 13 px label, the clear button; t74u: the larger clear x (7 px in the 14 px circle) stays. Everything marked **proposal** is derived from the accepted Button rules or from accessibility guidance and waits for review.

## When to use

- Single-line text entry in forms and settings: names, emails, IDs, URLs, search terms.
- When the user types a value rather than picking it from a list.

## When not to use

- Multi-line text such as comments or descriptions: use the Textarea (see text-area.rules.md).
- Choosing from a fixed list of options (no Select or ComboBox component yet, stop and ask).
- Dates, numbers with steppers, or passwords with a show / hide toggle (not designed yet, stop and ask).

## Choosing a size

| Size | Use for | Avoid | Status |
| --- | --- | --- | --- |
| 48 | Touch-first and mobile forms, a hero search field (proposal, as Button). |  | proposal |
| 44 | Large forms and dialogs on touch devices (proposal, as Button). |  | proposal |
| 40 | Default size for desktop forms, dialogs and settings (the sample). |  | accepted |
| 36 | Compact forms, cards and side panels (proposal, as Button). |  | proposal |
| 32 | Dense UI: toolbars, filters, table headers (proposal, as Button). |  | proposal |
| 28 | Very dense UI: inline edits in table rows (proposal, as Button). |  | proposal |

## Size dependencies

Shared with Button (`components.json` → `sizeScale`; `pnpm validate` checks the tokens against it). 13 px text pairs with an 18 px icon (Evgeny, t59u); Evgeny accepted the other icon pairs, paddings and radii (t60u). The text steps other than 13 and their line heights are still derived.

| Size | Text (size / line height) | Icon | Field padding | Text padding | Radius |
| --- | --- | --- | --- | --- | --- |
| 48 | body-primary 15/22 | 20 | 12 | 6 | 14 |
| 44 | body-primary 15/22 | 20 | 12 | 6 | 14 |
| 40 | body-secondary 13/20 | 18 | 10 | 6 | 12 |
| 36 | body-secondary 13/20 | 18 | 8 | 4 | 10 |
| 32 | body-secondary 13/20 | 18 | 8 | 4 | 10 |
| 28 | body-small 11/18 | 16 | 6 | 4 | 8 |

The label is 13/20 (body-secondary, the same as the body text) at every size, including 48 and 44 (input text 15) and 28 (input text 11); the helper stays 11/18 (Evgeny's Figma mock). Inside the field, in this order (Figma node 111:578): icon before, slot before, text, clear, slot after, icon after. While loading the spinner takes the icon-after place; slot after and clear stay available. The clear button is a light gray 14 px circle (solid color.neutral.150; dark: neutral.700; high contrast: fg.color.muted. Evgeny t66u: the nearest solid gray, no transparency, to the Figma mock, which draws bg.color.inverse at 20% layer opacity) with a 24 x 24 px hit area.

## Allowed

- Put a visible label above every field (proposal).
- Show the error message in the helper slot while isInvalid (proposal).
- Take every style from text-field.* tokens; the component already does this.
- Labels, placeholders, helper and error texts come from the product copy. No lorem, no “Placeholder” or “Label” in shipped UI or in state examples.
- The label names the value in sentence case (Work email, Organization ID), without a trailing colon (proposal).

## Forbidden — STRICT (checked by MCP `check_violations`)

### `text-field-designed-sizes` — STRICT · accepted

Use one of the TextField sizes 48, 44, 40, 36, 32 or 28 (the Button heights). Do not set another height or restyle the field to look smaller or larger.

Why: Evgeny (t59u): TextField has the same sizes as Button. Paddings, text, icon and radius come with the size (components.json sizeScale).

Correct — A 36 px field in a compact panel: label “Email”, placeholder “name@company.com”, size 36

### `text-field-icon-size-follows-text` — STRICT · accepted

Icons in the field use the icon size of the field size: 18 px with 13 px text (sizes 40, 36, 32). Do not resize icons inside the field.

Why: Evgeny (t59u): 13 pt text pairs with an 18 px icon. The 16 px (11 px text, size 28) and 20 px (15 px text, sizes 48 and 44) pairs keep the same ratio; Evgeny accepted them (t60u).

Correct — 18 px icon in a 40 px field: label “Website”, placeholder “example.com”, icon before: world, size 40

### `text-field-row-same-size` — STRICT · proposal

Fields in one form row, and the buttons in that row, use one size.

Why: Mixed heights in a row look broken and misalign the text baselines. Direct analogue of the accepted button-group-same-size rule.

Correct — Field and button at 40: label “Email”, placeholder “name@company.com”, size 40 · accent button “Subscribe”, size 40, shape rounded

### `text-field-high-contrast` — STRICT · accepted

When high contrast mode is enabled (it applies to the whole theme at the top level), components use higher-contrast colors and harder shadows. The TextField follows the theme: never set colors, borders or shadows on it to fake or to switch off high contrast.

Why: Evgeny (t60u): high contrast is an accessibility mode of the whole theme (data-mode=high-contrast on the root), not a per-component prop. In the theme the field stroke becomes fg.color.muted (3:1 or more), the clear circle becomes the solid fg.color.muted (the x then reads at 3:1 or more), and the roles for text, helper and placeholder follow the HC theme. The exact HC values are derived (t60u) and wait for review.

Correct — Plain field; the theme switches it to high contrast: label “Email”, placeholder “name@company.com”


## Recommendations

### `text-field-clear-when-filled` — RECOMMENDATION · accepted

A filled field shows the clear (x) button while it is focused or hovered, and only when there is a value to erase. Keep it on (isClearable, default true); turn it off only where clearing makes no sense, such as a read-only value (proposal).

Why: Evgeny (t59u, t60u): the clear button sits after the text, appears when there is something to erase (on focus or hover), is a light gray 14 px circle with a 24 x 24 px hit area, and is a plain button with aria-label Clear.

Correct — Filled and focused: clear button visible: label “Search”, value “invoice 2024”, focus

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

iconBefore and iconAfter are decorative hints (for example, a globe for a website, an arrow at the end). Slot before and slot after take any node; for an action in a slot or in the trailing icon (for example, the arrow as a submit button), stop and ask.

Why: iconBefore and iconAfter are hidden from assistive tech and have no press behavior. Whether the sample's trailing arrow is an action is still open.

Correct — Globe icon for a website field: label “Website”, placeholder “example.com”, icon before: world

### `text-field-icon-after-vs-slot-after` — RECOMMENDATION · proposal

Use iconAfter for a decorative trailing icon (arrow, chevron) and slotAfter for content (unit text, a badge, a small control). Do not put a plain icon in slotAfter, and do not put a unit or a badge in iconAfter.

Why: Evgeny (t60u) split them in Figma (node 111:578): slot after is a slot after the clear button, icon after is the last element and is sized by the field icon size. The split of roles is derived and waits for review.

Correct — Unit in slot after, arrow as icon after: label “Amount”, value “120”, icon after: arrow, slot after: USD


## Anti-patterns

General:

- Do not use the placeholder as the label (proposal).
- Do not override the field height, padding, radius, colors, font or icon size.
- Do not invent field sizes or add a second clear button.

By rule (live examples on /docs/text-field):

- `text-field-designed-sizes` (STRICT) — Field squeezed to 30 px with a custom class: Not rendered: 30 is not a TextField size, and a class that changes the height breaks the token contract.
- `text-field-icon-size-follows-text` (STRICT) — 24 px icon forced into a 40 px field: Not rendered: the component sizes icons from text-field.size.N.icon.size; a larger icon breaks the text-to-icon pairing.
- `text-field-row-same-size` (STRICT) — Field at 40, button at 32: label “Email”, placeholder “name@company.com”, size 40 · accent button “Subscribe”, size 32, shape rounded
- `text-field-clear-when-filled` (RECOMMENDATION) — A custom x icon in slot after: label “Search”, value “invoice 2024”, slot after: x
- `text-field-visible-label` (RECOMMENDATION) — Placeholder as the only label: no visible label (aria-label “Work email”), placeholder “Work email”
- `text-field-error-message` (RECOMMENDATION) — Red stroke, no message: label “Work email”, value “anna@”, danger
- `text-field-loading-for-checks` (RECOMMENDATION) — Loading used as a skeleton before the form loads: label “Username”, placeholder “Loading…”, loading
- `text-field-skeleton-only-for-content` (RECOMMENDATION) — Skeleton after the user typed: label “Username”, value “anna.k”, skeleton
- `text-field-disabled-needs-reason` (RECOMMENDATION) — Disabled with no explanation: label “Organization ID”, value “org-4821”, disabled
- `text-field-icons-decorative` (RECOMMENDATION) — Arrow in slot after used as an unlabeled submit button: label “Website”, placeholder “example.com”, slot after: arrow
- `text-field-high-contrast` (STRICT) — A hard-coded border color or shadow to make one field look high contrast: Not rendered: a class or style that sets colors or shadows on the field breaks the token contract; set data-mode=high-contrast on the theme root instead.
- `text-field-icon-after-vs-slot-after` (RECOMMENDATION) — Arrow in slot after: label “Amount”, value “120”, slot after: arrow

## Agent instructions

Must:
- Give every field an accessible name: a visible label, or aria-label when the design has no visible label.
- Pass isInvalid together with an errorMessage that says how to fix the value (proposal).
- Use Tabler icons in iconBefore, iconAfter, slotBefore and slotAfter.
- Pick the field size from the row: the same size as the other fields and buttons in it (proposal).

Must not:
- Set a height, padding, radius, color or font on the field.
- Use the placeholder as the only label (proposal).

Stop and ask when:
- The design needs a size outside 48-28 or an action inside the field (other than clear).
- Spacing between stacked fields is needed beyond the accepted 16 px (see form-layout.rules.md); the other gaps are proposals.
- The label, helper or error copy is not provided and cannot be taken from the product copy.
