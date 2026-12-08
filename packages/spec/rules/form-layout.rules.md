# Form layout rules for agents

> **What this file is.** The source of truth for how groups are laid out in forms: input + button, input + text, and vertical forms with several inputs. It lists what is accepted (STRICT) and what is only a proposal, with rules and anti-patterns. Give it to your coding agent.
> Component **styles** are not described here: they live in the tokens and `components.json`. The only layout token so far is `form.gap.vertical`.
> `packages/spec/examples/component-rules/form-layout.rules.json` is the machine mirror of this file for MCP `check_violations` and the live showcase examples; `pnpm validate` fails if the two disagree.

Status: only the vertical gap is accepted (Evgeny, t60u): **16 px** from an input to the next input or to text, and from text to an input. Everything marked **proposal** is derived and waits for his answers.

## When to use

- Placing several inputs and text in a vertical form.
- Placing an input next to a button or text in one row.
- Placing form sections and form actions.

## When not to use

- Spacing inside one component (label to field, icon to label, icon to text): the component owns it.
- Gaps between buttons in a button group (see the Button rules).
- Page layouts, cards and grids (no layout rules yet, stop and ask).

## Gap table

| Case | Gap | Token | Status |
| --- | --- | --- | --- |
| Vertical form: input → next input, input → text, text → input | 16 px | `form.gap.vertical` | accepted |
| Input + button in a row | 8 px at size 40 (button group gap of the size) | `button.group.gap.N` | proposal |
| Input + text in a row | 8 px | `button.group.gap.N` | proposal |
| Label → field, field → helper | 8 px, owned by the field | `text-field.gap` | from Evgeny's sample |
| Last input → form actions | 16 px | `form.gap.vertical` | proposal |
| Form section → next section | 32 px | `size.32` | proposal |

## Allowed

- Use form.gap.vertical (16 px) between stacked inputs and text.
- Use one size for every field and button in the form (text-field-row-same-size).
- Take gap values from tokens; the accepted value is 16 px.
- Examples and designs use real labels and texts, not “Label” or lorem.

## Forbidden — STRICT (checked by MCP `check_violations`)

### `form-layout-vertical-gap` — STRICT · accepted

In a vertical form the space is 16 px from an input to the next input or to text, and from text to an input. Use the token form.gap.vertical (16 px) for every one of these gaps.

Why: Evgeny (t60u): in a form with several inputs stacked vertically, the spacing is 16 px from an input to the next input or to text, and from text to an input.

Correct — Inputs and text 16 px apart: column, gap 16 px: field “Full name” · field “Work email” · text “We send the invoice to this address.” · field “Organization ID”


## Recommendations

### `form-layout-row-gap` — RECOMMENDATION · proposal

An input and a button in one row are separated by the button group gap of their size (8 px at 40: button.group.gap.N). Use the same size for both.

Why: No value from Evgeny yet. The accepted button-group gap (8 px at 40, t34u) and the accepted same-size rule are the nearest values.

Correct — Field and button in a row, 8 px apart: row, gap 8 px: field “Email” (size 40) · accent button “Subscribe” (size 40, rounded)

### `form-layout-input-text-row` — RECOMMENDATION · proposal

Text next to an input in one row (a unit, a connector word such as “to”) sits 8 px from the field, the same as the row gap.

Why: No value from Evgeny for the horizontal input-and-text gap. Proposal: reuse the row gap.

Correct — Price range: field, text, field: row, gap 8 px: field “From” (size 40) · text “to” · field “To” (size 40)

### `form-layout-label-gap-owned-by-field` — RECOMMENDATION · proposal

Do not add margin between a field and its own label or helper. The TextField owns that spacing (text-field.gap, 8 px).

Why: text-field.gap comes from Evgeny's sample. A second margin on top of it breaks the 16 px form rhythm (proposal).

Correct — Label and helper spaced by the field: column, gap 16 px: field “Work email” · field “Phone”

### `form-layout-actions-after-fields` — RECOMMENDATION · proposal

Form actions (submit, cancel) sit below the last input, 16 px from it, in a row with the button gap. Use one size for all fields and buttons in the form.

Why: Evgeny gave 16 px for inputs and text only. Buttons below the last input are not covered; the same 16 px is the nearest value (proposal).

Correct — Buttons 16 px below the last field: column, gap 16 px: field “Full name” · field “Work email” · accent button “Save” (size 40, rounded)

### `form-layout-section-gap` — RECOMMENDATION · proposal

Separate sections of a long form (for example “Profile” and “Billing”) with a larger gap than 16 px: 32 px, with the section title above its inputs.

Why: Not stated by Evgeny. Twice the input gap keeps sections readable (proposal).

Correct — Two sections, 32 px apart: column, gap 32 px: field “Full name” · field “Card number”

### `form-layout-high-contrast` — RECOMMENDATION · proposal

When high contrast mode is enabled (it applies to the whole theme at the top level), components use higher-contrast colors and harder shadows. A form keeps the same gaps in high contrast; do not add colors, borders or shadows to a form to compensate.

Why: Evgeny (t60u): high contrast is a theme-level accessibility mode. Components switch through theme tokens; spacing does not change with it. That the gaps stay the same is derived (proposal).

Correct — Same 16 px gaps in the HC theme; fields switch by themselves: column, gap 16 px: field “Full name” · field “Work email” · text “We send the invoice to this address.”

### `form-layout-row-alignment` — RECOMMENDATION · proposal

In a row, align a button with the field box (the bottom edge of the control), not with the label above it. Fields with and without labels in one row keep their boxes on one line.

Why: A field with a label is taller than a button; centering the button on the whole field block would misalign the control edges (proposal).

Correct — Button aligned to the field box: row, gap 8 px: field “Email” (size 40) · accent button “Subscribe” (size 40, rounded)


## Anti-patterns

General:

- Do not use any gap other than 16 px between stacked inputs and text.
- Do not add margins to fields, labels or helper text to fake spacing.
- Do not mix different gaps between neighbours in one form.

By rule (live examples on /docs/form-layout):

- `form-layout-vertical-gap` (STRICT) — Mixed gaps: 8, 24 and 16: column, gap 24 px: field “Full name” · field “Work email” · text “We send the invoice to this address.” · field “Organization ID”
- `form-layout-row-gap` (RECOMMENDATION) — Row with a 24 px gap: row, gap 24 px: field “Email” (size 40) · accent button “Subscribe” (size 40, rounded)
- `form-layout-input-text-row` (RECOMMENDATION) — Text glued to the field: row, gap 0 px: field “From” (size 40) · text “to” · field “To” (size 40)
- `form-layout-label-gap-owned-by-field` (RECOMMENDATION) — Extra margin pushing the label away from the field: Not rendered: a wrapper class that adds margin between the label and the field overrides the component spacing.
- `form-layout-actions-after-fields` (RECOMMENDATION) — Buttons stuck to the last field: column, gap 4 px: field “Full name” · field “Work email” · accent button “Save” (size 40, rounded)
- `form-layout-section-gap` (RECOMMENDATION) — Sections with the same 16 px gap as inputs: column, gap 16 px: field “Full name” · field “Card number”
- `form-layout-high-contrast` (RECOMMENDATION) — A hand-made border or shadow on a form block to look high contrast: Not rendered: the theme (data-mode=high-contrast) already changes the component colors and shadows; per-form overrides break the token contract.
- `form-layout-row-alignment` (RECOMMENDATION) — Button centered on label + field + helper: Not rendered: align-items center on a row with a labeled field moves the button up and off the field box.

## Agent instructions

Must:
- Use 16 px (form.gap.vertical) from an input to the next input or text, and from text to an input, in a vertical form.
- Treat every rule marked proposal as a suggestion; say so when you use one.

Must not:
- Invent a gap, for example 12, 20 or 24, between stacked inputs and text.
- Add margin to a field, label or helper to adjust spacing.

Stop and ask when:
- The layout needs a gap that is not 16 px between inputs and text and is not listed here as a proposal.
- The layout is not a form (cards, page grids): there are no layout rules for it yet.
