# How to set Figma up so it matches the JSON source of truth

This guide is for work in Figma: palettes, fonts, font pairings, typography, spacing, components. Collections, modes, and names must match the JSON. Values in the repository were assembled from the DS-for-agents Figma intake and the t16u decisions. Later edits in Figma enter the JSON only after review; on a conflict, JSON wins.

JSON format details are in [04 — JSON source of truth](04-json-source-of-truth.md). How CSS variables are produced from the JSON and how on-brand text is computed is in [05 — Codegen standard](05-codegen.md).

## JSON is primary, sync is bidirectional

Sync between Figma and JSON must go both ways, but **JSON is primary**. On a conflict, JSON wins. Changes made in Figma enter the repository only after review — not automatically and not by bypassing review.

Practical order:

1. The source of truth is the files in `@goodlam/spec` (`tokens.json` + `tokens/*.tokens.json` + `tokens/themes/*`).
2. Variables can be imported from the JSON into Figma (built-in DTCG import or a plugin) so the library matches the repository.
3. Edits in Figma (new modes, brand hover, typography values) are exported to DTCG files, checked against the manifest and collections, and merged into the JSON only after review.
4. If a Figma export and the current JSON diverge, keep the JSON until the divergence is accepted deliberately.

The **Component** collection in the Figma library must be **hidden from publishing**, so designers in project files do not see a mass of component variables. In the manifest this is `collections.component.figma.hiddenFromPublishing: true`.

## Three Variables collections

In Figma one variable collection = one set of modes. Two independent “theme” and “contrast” axes cannot live in one collection. Therefore contrast themes are better laid out as **four modes**, not as two collections crossed against each other.

Theme (light/dark, in Figma — day/night) and display mode (base / high-contrast) are different axes. High contrast in the JSON was generated automatically and is marked as a draft; it is not in Figma yet. System `prefers-contrast: more` is picked up in CSS if the page itself has not set a mode. Inclusive modes can later be added to the mode axis.

Role and component variable names are **long and specific**, in the Pajamas style: they are easier to search for in code. In Figma, groups are separated by `/`, in JSON by `.` (`text/color/default` → `text.color.default`).

### 1. Base (primitives)

One mode, for example `Default`. Here are the raw values that do not change with the light/dark theme:

- color: the neutral scale (`color/neutral/0` … `color/neutral/1000`), the brand seed (`color/accent`);
- spacing and size (`space/1`, `space/2`, …);
- radius (`radius/md`);
- atomic typography: size, line height, tracking, weight, family (`font/size/sm`, `font/line-height/default`, `font/letter-spacing/default`, `font/weight/medium`, `font/family/sans`, and a separate heading family if there is a font pairing).

In JSON this is the file `tokens/base.tokens.json`. `/` in Figma names is fine: on export to DTCG they usually become nested groups (`color.neutral.900`). Names must not use `{`, `}`, or `.`.

### 2. Role (meaning)

Four modes, left to right (the first is the default mode):

1. `Light`
2. `Light High` — high contrast
3. `Dark`
4. `Dark High` — high contrast

Here are the semantic colors and role proxies that components alias:

- background: `background/color/default`, `background/color/subtle`;
- text: `text/color/default`;
- border and focus: `border/color/default`, `focus/ring/color/default`;
- **brand and its hover**: `brand/color/default`, `brand/color/hover`;
- typography and controls (role proxies kept from the intake): `text/font/size/sm`, `control/border/radius`, and so on. Since 2026-12-03 components alias `base` or `role` variables; scenarios and screens use components or role variables, never `base`.

The brand variable: `brand/color/default`. This is the one that can later be changed in a product with a single setting. In JSON it corresponds to `brand.color.default` in the role collection, marked as editable.

Hover: a separate `brand/color/hover` variable **in all four modes**. You set it in Figma; the code does not compute it with a formula.

**Do not set by hand** the on-brand text color (`text/color/on-brand` or an equivalent) as a source of truth. In a product it is computed automatically: black or white, whichever contrasts better against the actual fill. If such a variable is needed for a Figma mock, it is only a preview; it is not a source of truth in the source of truth.

In the dark theme a product may slightly soften the user’s brand if it glows too brightly on a dark canvas (the rule and the numbers are in document 05). In High mode this softening is not applied. For the palette in Figma, draw the colors as they are; softening is runtime behaviour for a user color, not a replacement of your modes.

In JSON, light base lives in `tokens/role.tokens.json`; the other combinations live in `tokens/themes/dark-base.tokens.json`, `light-high-contrast.tokens.json`, `dark-high-contrast.tokens.json`.

### 3. Component (component bindings)

The same four modes as Role. The collection is **hidden from library publishing**.

For now only the button is described in JSON: radius, padding, font, and colors for `primary` / `secondary` / `ghost` in the default and hover states (`button/primary/background/color/hover`). Alias only Role variables, not Base and not “raw” hex.

## Typography, font pairings, scale

Keep atomic size tokens in Variables:

- font families — String type (one name, for example `Inter`). Official Figma import **does not accept an array** such as `["system-ui", "sans-serif"]`; a CSS fallback stack can be described separately in documentation, not in the variable;
- size, line height, tracking — Number / Dimension in `px`;
- weight — Number (400, 500, 700) or String.

Build the scale itself (Heading L, Body, Caption, and so on) as **Text styles** that reference these variables. That way a “heading” style will pick up the family, size, and weight.

Font pairings and the distances between them (for example, the gap between a heading and body text) are described as rules in `rules.json`. You set the concrete families, sizes, and gap amounts in Figma; the repository currently has only the structure of example rules for them, without invented numbers.

A font pairing in Variables: two family variables (for example `font/family/heading` and `font/family/body`, or semantic `text/font/family/*`) plus Text styles and a pairing rule in `rules.json`. Figma has no separate “font pairing” type.

## Spacing, radius, “elevation”

- Spacing and grid live in the Base collection, as logical steps (`space/1`, `space/2`, …), without separate “left/right”: in the product this will go into padding-inline / padding-block (we have RTL).
- Radius is also Base (`radius/md` and further as they appear); components alias a role proxy (`control/border/radius`).
- Shadows and elevation: in Figma these are usually **Effect styles**. Our examples do not have elevation yet — when it appears in a mock, we will add it to the JSON, not earlier. The composite shadow format is DTCG `shadow`.

## Components in Figma

Variant property names should already match `components.json`.

For Button (the only component described so far):

- component name: `Button`;
- property `variant`: `primary`, `secondary`, `ghost` (as in the code and in the JSON);
- property `size`: you set this in Figma. There is no size axis in the JSON or in the code yet — when sizes appear in the mock, we will transfer the names one-to-one, without pre-invented sm/md/lg.

States (hover, pressed, disabled, focus, pending) are better shown explicitly and, where possible, tied to the same variables as in the JSON. Primary fill hover should rest on `brand/color/hover` (via `button/primary/background/color/hover`).

## How to sync Figma and JSON

Checked against official pages on 30 November 2026 (Europe/Paris). The Figma help dates were not revisited in this update.

### Method 1. Built-in Figma export and import

Available on Professional, Education, Organization, Government, and Enterprise plans. Help: [Modes for variables](https://help.figma.com/hc/en-us/articles/15343816063383-Modes-for-variables).

Export:

1. Open the Variables panel.
2. One mode: right-click the mode → **Export mode**.
3. The whole collection: right-click the collection → **Export modes** (usually an archive, one file per mode).

Import into Figma officially accepts JSON in the Design Tokens Community Group (DTCG) format: `$value`, `$type`, color as an object with `colorSpace` / `components` / `hex`, dimension as `{ "value": 16, "unit": "px" }`. Export is official modes JSON; open the file and check that the format is the same.

Figma import limits (important to know in advance):

- color — only sRGB or HSL (not oklch in the import file);
- dimension — only the `px` unit;
- font family — a single string, not a list;
- duration — the `s` unit.

**What Variables export will not capture:** Text styles and Effect styles. They need to be exported separately or through a plugin (below), otherwise the scale, pairings, and shadows will not reach the JSON / rules.

After export you will have several DTCG files (per mode and collection). Our source of truth is the manifest plus three collections and theme files, not one giant `tokens.json` with every tree. We do not yet promise automated assembly of a Figma export into these files: first the names and modes must match, then a converter can be written. Until a converter is written, the transfer is a manual check and review, with the current JSON taking priority on a conflict.

### Method 2. Tokens Studio (optional)

The [Tokens Studio for Figma](https://docs.tokens.studio/manage-settings/token-format) plugin can store tokens in the W3C DTCG format (`$value`, `$type`, `$description`) or in its older (“legacy”) format. DTCG must be turned on explicitly.

It is useful if you want to maintain typography as well (composite typography tokens → Text styles) and sync with the repository. But:

- full support for every DTCG 2025.10 type is not yet promised in the plugin (the documentation says additional types will come “in future releases”);
- the exported JSON still needs to be checked (sometimes it is an earlier form of DTCG, not a color object);
- export *into* Figma (Styles & Variables) is the reverse direction: from JSON/the plugin into variables and styles. That is exactly the “JSON → Figma” path; the “Figma → JSON” path still goes through review after that.

For a start, built-in Figma export and import are enough. Tokens Studio is for when styles are not enough or a more convenient two-way sync is needed (with the same rule: JSON is primary).

## Short name cheat sheet

| In Figma | In JSON |
| --- | --- |
| Base collection, Default mode | `tokens/base.tokens.json` |
| Role collection, Light mode | `tokens/role.tokens.json` |
| Role, Light High Contrast / Dark Base / Dark High Contrast | `tokens/themes/light-high-contrast.tokens.json` / `dark-base.tokens.json` / `dark-high-contrast.tokens.json` |
| Component collection, hidden from publishing | `tokens/components.tokens.json` |
| `color/neutral/900` | `color.neutral.900` |
| `text/color/default` | `text.color.default` |
| `background/color/subtle` | `background.color.subtle` |
| `brand/color/default` | `brand.color.default` (swappable brand) |
| `brand/color/hover` | `brand.color.hover` (you set it, in every mode) |
| `button/primary/background/color/hover` | `button.accent.background.color.hover` |
| Text on brand | not a source from Figma: the code chooses black or white |
| Text styles + pairing and gap rules | atomic typography tokens + `rules.json` |
| Button component, variant=primary | `components.json` → Button, variant `primary` |
| Button component, size | will appear in the JSON after the mock, names as in Figma |
