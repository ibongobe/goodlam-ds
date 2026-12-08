# Form layout rules for agents

> **What this file is.** The source of truth for how groups are laid out in forms: input + button, input + text, and vertical forms with several inputs. It lists what is accepted (STRICT) and what is only a proposal, with rules and anti-patterns. Give it to your coding agent.
> Component **styles** are not described here: they live in the tokens and `components.json`. The layout tokens are `form.gap.vertical`, `form.gap.row`, `form.gap.input-text`, `form.gap.actions` and `form.gap.section`.
> `packages/spec/examples/component-rules/form-layout.rules.json` is the machine mirror of this file for MCP `check_violations` and the live showcase examples; `pnpm validate` fails if the two disagree.

Status: accepted by Evgeny (t60u, t66u): **16 px** vertical between stacked inputs and text, measured between whole field blocks including helper text; the input + button row gap = the button group gap (8 px at 40); input + text in a row at least 16 px; last field to form actions 32 px; sections 32 px; a button in a row always aligns to the field box (STRICT). Everything marked **proposal** is derived and waits for his answers.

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
| Vertical form: input → next input, input → text, text → input (whole field blocks, helper included) | 16 px | `form.gap.vertical` | accepted |
| Input + button in a row | button group gap of the size: 8 px at 40 (48: 10) | `form.gap.row` = `button.group.gap.N` | accepted |
| Input + text in a row | at least 16 px | `form.gap.input-text` | accepted |
| Label → field, field → helper | 8 px, owned by the field | `text-field.gap` | from Evgeny's sample |
| Last field → form actions | 32 px | `form.gap.actions` | accepted |
| Form section → next section | 32 px | `form.gap.section` | accepted |

## Allowed

- Use form.gap.vertical (16 px) between stacked inputs and text.
- Use one size for every field and button in the form (text-field-row-same-size).
- Take gap values from tokens; the accepted value is 16 px.
- Examples and designs use real labels and texts, not “Label” or lorem.

## Forbidden — STRICT (checked by MCP `check_violations`)

### `form-layout-vertical-gap` — STRICT · accepted

In a vertical form the space is 16 px from an input to the next input or to text, and from text to an input. Use the token form.gap.vertical (16 px) for every one of these gaps. The gap is measured between whole field blocks: label + field + helper text.

Why: Evgeny (t60u): in a form with several inputs stacked vertically, the spacing is 16 px from an input to the next input or to text, and from text to an input. t66u: the gap is measured between whole field blocks, including the helper text.

Correct — Inputs and text 16 px apart: column, gap 16 px: field “Full name” · field “Work email” · text “We send the invoice to this address.” · field “Organization ID”

### `form-layout-row-alignment` — STRICT · accepted

In a row, a button is always aligned with the field box (the bottom edge of the control), never with the label above it. Fields with and without labels in one row keep their boxes on one line.

Why: Evgeny (t66u): mandatory, align by the field. A field with a label is taller than a button; centering the button on the whole field block would misalign the control edges.

Correct — Button aligned to the field box: row, gap 8 px: field “Email” (size 40) · accent button “Subscribe” (size 40, rounded)


## Recommendations

### `form-layout-row-gap` — RECOMMENDATION · accepted

An input and a button in one row are separated by the button group gap of their size (form.gap.row = button.group.gap.N): 8 px at size 40 (48: 10, 44 and 36: 8, 32 and 28: 6). Use the same size for both.

Why: Evgeny (t66u): the row gap is the button group gap. He remembered it as 10; the existing token button.group.gap.40 is 8 (10 is the gap of 48 px button groups), so the existing value 8 is used.

Correct — Field and button in a row, 8 px apart at size 40: row, gap 8 px: field “Email” (size 40) · accent button “Subscribe” (size 40, rounded)

### `form-layout-input-text-row` — RECOMMENDATION · accepted

Text next to an input in one row (a unit, a connector word such as “to”) sits at least 16 px from the field (form.gap.input-text, 16 px).

Why: Evgeny (t66u): for input + text in a row, increase the minimum to 16 px.

Correct — Price range: field, text, field, 16 px apart: row, gap 16 px: field “From” (size 40) · text “to” · field “To” (size 40)

### `form-layout-label-gap-owned-by-field` — RECOMMENDATION · proposal

Do not add margin between a field and its own label or helper. The TextField owns that spacing (text-field.gap, 8 px).

Why: text-field.gap comes from Evgeny's sample. A second margin on top of it breaks the 16 px form rhythm (proposal).

Correct — Label and helper spaced by the field: column, gap 16 px: field “Work email” · field “Phone”

### `form-layout-actions-after-fields` — RECOMMENDATION · accepted

Form actions (submit, cancel) sit below the last field, 32 px from its whole block (form.gap.actions, 32 px), in a row with the button group gap. Use one size for all fields and buttons in the form.

Why: Evgeny (t66u): last field to form actions = 32 px.

Correct — Buttons 32 px below the last field: column, gap 32 px: field “Full name” · field “Work email” · accent button “Save” (size 40, rounded)

### `form-layout-section-gap` — RECOMMENDATION · accepted

Separate sections of a long form (for example “Profile” and “Billing”) with a larger gap than 16 px: 32 px (form.gap.section), with the section title above its inputs.

Why: Evgeny (t66u): gap between form sections = 32 px.

Correct — Two sections, 32 px apart: column, gap 32 px: field “Full name” · field “Card number”

### `form-layout-high-contrast` — RECOMMENDATION · proposal

When high contrast mode is enabled (it applies to the whole theme at the top level), components use higher-contrast colors and harder shadows. A form keeps the same gaps in high contrast; do not add colors, borders or shadows to a form to compensate.

Why: Evgeny (t60u): high contrast is a theme-level accessibility mode. Components switch through theme tokens; spacing does not change with it. That the gaps stay the same is derived (proposal).

Correct — Same 16 px gaps in the HC theme; fields switch by themselves: column, gap 16 px: field “Full name” · field “Work email” · text “We send the invoice to this address.”


## Anti-patterns

General:

- Do not use any gap other than 16 px between stacked inputs and text.
- Do not add margins to fields, labels or helper text to fake spacing.
- Do not mix different gaps between neighbours in one form.

By rule (live examples on /docs/form-layout):

- `form-layout-vertical-gap` (STRICT) — Mixed gaps: 8, 24 and 16: column, gap 24 px: field “Full name” · field “Work email” · text “We send the invoice to this address.” · field “Organization ID”
- `form-layout-row-gap` (RECOMMENDATION) — Row with a 24 px gap: row, gap 24 px: field “Email” (size 40) · accent button “Subscribe” (size 40, rounded)
- `form-layout-input-text-row` (RECOMMENDATION) — Text glued to the field (8 px or less): row, gap 8 px: field “From” (size 40) · text “to” · field “To” (size 40)
- `form-layout-label-gap-owned-by-field` (RECOMMENDATION) — Extra margin pushing the label away from the field: Not rendered: a wrapper class that adds margin between the label and the field overrides the component spacing.
- `form-layout-actions-after-fields` (RECOMMENDATION) — Buttons stuck to the last field: column, gap 4 px: field “Full name” · field “Work email” · accent button “Save” (size 40, rounded)
- `form-layout-section-gap` (RECOMMENDATION) — Sections with the same 16 px gap as inputs: column, gap 16 px: field “Full name” · field “Card number”
- `form-layout-high-contrast` (RECOMMENDATION) — A hand-made border or shadow on a form block to look high contrast: Not rendered: the theme (data-mode=high-contrast) already changes the component colors and shadows; per-form overrides break the token contract.
- `form-layout-row-alignment` (STRICT) — Button centered on label + field + helper: Not rendered: align-items center on a row with a labeled field moves the button up and off the field box.

## Agent instructions

Must:
- Use 16 px (form.gap.vertical) from an input to the next input or text, and from text to an input, in a vertical form, measured between whole field blocks including helper text.
- Use the button group gap (form.gap.row) between an input and a button in a row; at least 16 px (form.gap.input-text) between an input and text in a row; 32 px (form.gap.actions) from the last field to the form actions; 32 px (form.gap.section) between sections.
- Align a button in a row to the field box, never to the label (STRICT).
- Treat every rule marked proposal as a suggestion; say so when you use one.

Must not:
- Invent a gap, for example 12, 20 or 24, between stacked inputs and text.
- Add margin to a field, label or helper to adjust spacing.

Stop and ask when:
- The layout needs a gap that is not one of the form.gap.* values.
- The layout is not a form (cards, page grids): there are no layout rules for it yet.
