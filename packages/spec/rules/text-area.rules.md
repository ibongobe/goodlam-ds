# Textarea rules for agents

> **What this file is.** The source of truth for how to use and place the Textarea: what is allowed, what is forbidden (STRICT), recommendations, and anti-patterns. Give it to your coding agent.
> Textarea **styles** (size, colors, states, typography, height range, handle, counter, motion) are not described here: they live in the tokens (`text-area.*`) and `components.json`.
> `packages/spec/examples/component-rules/text-area.rules.json` is the machine mirror of this file for MCP `check_violations` and the live showcase examples; `pnpm validate` fails if the two disagree.

Status: accepted rules come from Evgeny (t60u, t62u, t68u): the TextField states, sizes, paddings, radius and type, the 13 px label and 11 px helper, high contrast, the counter in the helper row, motion through the motion tokens; t74u: the custom resize grip stays (Tabler has no such icon). Everything marked **proposal** (the height range, the handle, the soft limit, the keyboard step, the label and motion rules) is derived from the accepted TextField rules or from accessibility guidance and waits for review.

## When to use

- Text that runs over more than one line: comments, descriptions, messages, feedback, notes.
- When the user may need room to write a long answer and to make the field larger.

## When not to use

- A single line such as a name, an email, an ID or a search term: use the TextField.
- Rich text, mentions or formatting (no editor component yet, stop and ask).
- A field that grows with its content without limit (auto-grow is not designed yet, stop and ask).

## Choosing a size

| Size | Use for | Avoid | Status |
| --- | --- | --- | --- |
| 48 | Touch-first and mobile forms (proposal, as TextField). |  | proposal |
| 44 | Large forms and dialogs on touch devices (proposal, as TextField). |  | proposal |
| 40 | Default size for desktop forms, dialogs and settings. |  | accepted |
| 36 | Compact forms, cards and side panels (proposal, as TextField). |  | proposal |
| 32 | Dense UI: comment boxes in tables and side panels (proposal, as TextField). |  | proposal |
| 28 | Very dense UI: inline notes in table rows (proposal, as TextField). |  | proposal |

## Size dependencies

The same as the TextField (`components.json` → `sizeScale`; every `text-area.size.N` token aliases `text-field.size.N`, and `pnpm validate` checks it). The block padding is new and equals the field padding, so the text sits the same distance from every edge.

| Size | Text (size / line height) | Field padding (inline and block) | Text padding (inline) | Radius |
| --- | --- | --- | --- | --- |
| 48 | body-primary 15/22 | 12 | 6 | 14 |
| 44 | body-primary 15/22 | 12 | 6 | 14 |
| 40 | body-secondary 13/20 | 10 | 6 | 12 |
| 36 | body-secondary 13/20 | 8 | 4 | 10 |
| 32 | body-secondary 13/20 | 8 | 4 | 10 |
| 28 | body-small 11/18 | 6 | 4 | 8 |

The label is 13/20 and the helper 11/18 at every size (the same as the TextField). The counter uses the helper type and sits at the right of the helper row.

## Height, handle and counter (proposals)

- Height range: the field starts at `text-area.height.min` (80 px, three lines at size 40) and the user drags the handle up to `text-area.height.max` (256 px, about 11 lines). Beyond it the text scrolls inside the field. One range for every size; `minHeight`, `maxHeight` and `defaultHeight` (px) override it per field.
- Handle: two diagonal strokes, 12 px, in a 24 x 24 px hit area at the bottom-right, in the icon color (`fg.color.muted`); it takes the active color (`fg.color.secondary`) on hover, drag and keyboard focus. It is a focusable separator: ArrowDown / ArrowUp change the height by one line, Home / End jump to the minimum / maximum. Hidden while disabled or skeleton.
- Counter: shown when `maxLength` is set, at the right of the helper row (for example `42/200`), in the helper type and color. `maxLength` is a soft limit: typing is not blocked, and when the text is longer the counter and the field turn danger (`text-area.counter.color.exceeded`). `isLimitEnforced` also sets the native limit. Screen readers read the counter as a description, “42 of 200 characters”, on focus.
- Label: optional. `isLabelHidden` hides it visually and keeps it for assistive tech; without a label pass `aria-label`.
- Motion: colors and strokes change over `text-area.transition.duration` (motion.duration.fast, 120 ms) and `text-area.transition.easing` (motion.easing.standard). Height changes by the handle are not animated. prefers-reduced-motion collapses the durations to 0 ms.

## Allowed

- Put a visible label above the field, or hide it with isLabelHidden and keep the accessible name (proposal).
- Show a character limit with maxLength; keep the helper text for guidance (proposal).
- Leave the height range and the handle to the component; pass minHeight, maxHeight or defaultHeight only when the content needs another range (proposal).
- Take every style from text-area.* tokens; the component already does this.
- Labels, placeholders, helper and error texts come from the product copy. No lorem, no “Placeholder” or “Label” in shipped UI or in state examples.
- Set maxLength to the real limit of the product or the API, not to a round number that looks good (proposal).

## Forbidden — STRICT (checked by MCP `check_violations`)

### `text-area-designed-sizes` — STRICT · accepted

Use one of the Textarea sizes 48, 44, 40, 36, 32 or 28 (the TextField and Button sizes). The size sets text, paddings and radius; do not restyle the field to look smaller or larger.

Why: Evgeny (t68u): the Textarea has the same sizes, paddings, radius and type as the TextField. The height is not part of the size: it comes from the height range and the handle.

Correct — A 36 px Textarea in a compact panel: label “Comment”, placeholder “Add a comment”, size 36

### `text-area-height-range` — STRICT · proposal

Set the height only through the minHeight, maxHeight and defaultHeight props (px) or the text-area.height.* tokens. Never set height, min-height, max-height, rows or CSS resize on the field, and keep minHeight not larger than maxHeight.

Why: The field starts at text-area.height.min (80 px) and the user drags the handle up to text-area.height.max (256 px); beyond that the text scrolls inside. A second height mechanism fights the handle and the tokens. Defaults are a proposal.

Correct — A taller field for long answers: label “Describe the problem”, placeholder “What happened?”, minHeight 120, maxHeight 320

### `text-area-accessible-name` — STRICT · proposal

Give every Textarea an accessible name: a visible label, a visually hidden label (isLabelHidden), or aria-label. The placeholder is never the only name.

Why: Evgeny (t67u) wants the label to be optional, so the name has to come from somewhere else when it is hidden (WCAG 1.3.1, 4.1.2). The placeholder disappears as soon as the user types.

Correct — Hidden label that is still named: label “Reply”, label hidden, placeholder “Write a reply”

### `text-area-counter-from-max-length` — STRICT · proposal

Show a character limit with the maxLength prop. The counter at the right of the helper row, the danger color past the limit and the screen-reader text come with it. Do not build a separate counter or put the count in the helper text.

Why: Evgeny (t68u): the counter sits in the description row at the right, like 42/200, and turns danger when exceeded. One counter keeps the format, the colors and the announcement the same everywhere.

Correct — Counter from maxLength: label “Bio”, value “Product designer in Berlin.”, maxLength 200, helper “Shown on your public profile.”

### `text-area-high-contrast` — STRICT · accepted

When high contrast mode is enabled (it applies to the whole theme at the top level), components use higher-contrast colors and harder shadows. The Textarea follows the theme: never set colors, borders or shadows on it to fake or to switch off high contrast.

Why: Evgeny (t60u): high contrast is an accessibility mode of the whole theme (data-mode=high-contrast on the root), not a per-component prop. The Textarea tokens alias the TextField tokens, so the stroke, handle, counter and text colors follow the HC theme with no extra override.

Correct — Plain Textarea; the theme switches it to high contrast: label “Comment”, placeholder “Add a comment”

### `text-area-motion-tokens` — STRICT · accepted

Animate only through the text-area.transition.* tokens (motion.duration.fast with motion.easing.standard). Do not add transition, animation, duration or easing classes, and do not animate the height.

Why: Evgeny (t62u): components animate only through the motion tokens; standard easing is for color and state changes. The tokens are design tokens, not a user setting. The handle changes the height directly, so the field follows the pointer.

Correct — Plain Textarea; hover, focus and danger fade by the tokens: label “Comment”, placeholder “Add a comment”, focus


## Recommendations

### `text-area-multi-line-only` — RECOMMENDATION · proposal

Use the Textarea for text that runs over more than one line (comments, descriptions, messages). A name, an email or a search term is a TextField.

Why: A tall box for a one-word answer wastes space and suggests a long answer is expected.

Correct — A comment is multi-line: label “Comment”, placeholder “Add a comment”

### `text-area-keep-handle` — RECOMMENDATION · proposal

Keep the resize handle on (isResizable, default true). Turn it off only where the layout fixes the height, for example a composer docked to the bottom of a chat.

Why: People type longer answers than a designer expects, and the handle lets them see all of it. A fixed height with the handle off hides text behind a scrollbar.

Correct — Handle on for a free-form answer: label “Feedback”, placeholder “Tell us more”, value “The export button is hard to find.”

### `text-area-soft-limit` — RECOMMENDATION · proposal

Prefer the soft limit (maxLength alone): the counter and the field turn danger when the text is too long and the user decides what to cut. Add isLimitEnforced only when the server cuts the text anyway.

Why: With the native limit, a long paste is cut silently and the counter never shows the overflow. The soft limit keeps the whole text visible and says by how much it is over.

Correct — Soft limit: the overflow is visible: label “Summary”, value “A short summary that is a little too long for the field.”, maxLength 40, danger, error “Cut the summary to 40 characters.”

### `text-area-hide-label-sparingly` — RECOMMENDATION · proposal

Hide the label only where the surrounding UI names the field (a reply box under a comment, a chat composer). Keep the visible label in forms.

Why: Evgeny (t67u): the label can be turned off. A visible label stays the best name for a field in a form (WCAG 3.3.2); a hidden one still needs isLabelHidden or aria-label.

Correct — Reply box under a comment, label hidden: label “Reply”, label hidden, placeholder “Write a reply”

### `text-area-error-message` — RECOMMENDATION · proposal

In the danger state, say what is wrong and how to fix it in errorMessage under the field. Do not rely on the red stroke or the red counter alone.

Why: Color alone does not explain the error (WCAG 1.4.1, 3.3.1). errorMessage is announced with the field.

Correct — Specific error message: label “Comment”, value “ok”, danger, error “Write at least 20 characters so we can act on it.”

### `text-area-disabled-needs-reason` — RECOMMENDATION · proposal

Do not disable a Textarea without saying why. Put the reason in the helper text.

Why: Disabled fields are not focusable and give no feedback. Same rule as TextField.

Correct — Disabled with a reason: label “Notes”, value “Reviewed by finance.”, disabled, helper “Locked after approval.”

### `text-area-skeleton-only-for-content` — RECOMMENDATION · proposal

Use skeleton only while the surrounding form is loading, never to show that a value is being checked (use loading).

Why: Skeleton means not yet loaded; loading means working. Same rule as TextField and Button.

Correct — Skeleton while the form loads: label “Notes”, skeleton, helper “Shown while the profile loads.”


## Anti-patterns

General:

- Do not use the placeholder as the label (proposal).
- Do not override the field height, padding, radius, colors, font, transition or handle.
- Do not invent sizes, a second resize handle or a second counter.

By rule (live examples on /docs/textarea):

- `text-area-designed-sizes` (STRICT) — Textarea squeezed to a 30 px size with a custom class: Not rendered: 30 is not a Textarea size, and a class that changes the text, paddings or radius breaks the token contract.
- `text-area-height-range` (STRICT) — Fixed height set with a class, handle dragged past it: Not rendered: a class such as h-[300px] or an inline height breaks the handle range and ignores the tokens.
- `text-area-accessible-name` (STRICT) — No label, no aria-label: placeholder “Write a reply”
- `text-area-counter-from-max-length` (STRICT) — Count typed into the helper text: label “Bio”, value “Product designer in Berlin.”, helper “27 of 200 characters”
- `text-area-high-contrast` (STRICT) — A hard-coded border color or shadow to make one field look high contrast: Not rendered: a class or style that sets colors or shadows on the field breaks the token contract; set data-mode=high-contrast on the theme root instead.
- `text-area-motion-tokens` (STRICT) — A custom 500 ms ease-in-out transition on the field: Not rendered: a class that sets its own duration or easing bypasses the motion tokens and ignores prefers-reduced-motion.
- `text-area-multi-line-only` (RECOMMENDATION) — A first name in a Textarea: label “First name”, value “Anna”
- `text-area-keep-handle` (RECOMMENDATION) — Handle off on a long free-form answer: label “Feedback”, value “The export button is hard to find.”, handle off
- `text-area-soft-limit` (RECOMMENDATION) — Hard limit that silently cuts a pasted text: label “Summary”, value “A short summary that is a little too long for”, maxLength 40, isLimitEnforced
- `text-area-hide-label-sparingly` (RECOMMENDATION) — Form field with the label hidden: label “Shipping notes”, label hidden, placeholder “Shipping notes”
- `text-area-error-message` (RECOMMENDATION) — Red stroke, no message: label “Comment”, value “ok”, danger
- `text-area-disabled-needs-reason` (RECOMMENDATION) — Disabled with no explanation: label “Notes”, value “Reviewed by finance.”, disabled
- `text-area-skeleton-only-for-content` (RECOMMENDATION) — Skeleton after the user typed: label “Notes”, value “Call back on Friday.”, skeleton

## How the Textarea relates to other components

- Label primitive: the Textarea has its own RAC label slot with the TextField label tokens. When the Label primitive (feat/primitives) lands, replace that slot by `<Label>` (it renders a RAC Label and an optional description, so the field wiring stays); no token or rule changes (proposal).
- Motion tokens: `motion.*` come with feat/primitives; this branch carries the identical base tokens so the two merge without a conflict.

## Agent instructions

Must:
- Give every Textarea an accessible name: a visible label, isLabelHidden with a label, or aria-label (proposal).
- Pass isInvalid together with an errorMessage that says how to fix the text (proposal).
- Use maxLength for a character limit and let the component show the counter (proposal).
- Pick the size from the row: the same size as the other fields and buttons around it (proposal).

Must not:
- Set a height, padding, radius, color, font, transition or resize on the field.
- Use the placeholder as the only label (proposal).
- Build a custom counter, handle or high-contrast style.

Stop and ask when:
- The design needs a size outside 48-28, a field that grows without limit (auto-grow), rich text or an action inside the field.
- Spacing between stacked fields is needed beyond the accepted 16 px (see form-layout.rules.md); the other gaps are proposals.
- The label, helper, counter limit or error copy is not provided and cannot be taken from the product copy.
