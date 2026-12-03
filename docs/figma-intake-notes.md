# Figma intake notes — DS-for-agents

Intake date: 3 December 2026, Europe/Moscow (UTC+3).  
File: [DS-for-agents](https://www.figma.com/design/wVDQaEtzfyGyyr1sN6pUz5/DS-for-agents), fileKey `wVDQaEtzfyGyyr1sN6pUz5`.  
Pages: `Page 1` (0:1) and `CORE` (6:2). All requested nodes sit on `CORE`.  
Stage: read-only. Code, commits, and Notion were not changed, except for this file and the screenshots.

Screenshots: `figma-snapshots/19-460-palette.png`, `19-671-sizes.png`, `19-763-radii.png`, `19-809-opacity.png`, `19-842-shadows.png`, `19-87-type-group-gap.png`.

## How the file is structured

The file itself has **no local** variables, text styles, paint styles, or effect styles (`getLocal*Async` returned empty). Tokens and styles come from libraries. Through the bindings in use, three collections could be read:

| Collection | Modes | What is inside |
|---|---|---|
| `.base` | one mode, `Mode 1` | primitives: part of the palette, `opacity/*` as COLOR, plus `size/*` (values can be read; the full list of collection IDs returned by the API was incomplete) |
| `color` | `night` (default), `day` | role tokens `fg/*`, `bg/index-*`, `misc/brand/base` |
| `.typography` | `desktop`, `tablet`, `mobile` | 12 `size/*` type roles and 12 `line-height/*`, all aliases of `size/*` from `.base` |

There are no high-contrast modes in the file. There are no radius collections or variables.

On `Page 1` there is an “Idea card” component in Geist / Geist Mono. It is not related to the token frames on `CORE`.

---

## 19:460 — Color base tokens

Heading: “Base color tokens for use in role variables”.

Seven series. Labels on the left: Neutral, Green, Yellow, Orange, Red, Violet, Blue.  
Neutral steps: `0 25 50 75 100 150 200 300 400 Basic 600 700 750 800 850 900 925 950 975 1000`.  
The other series omit `0` and `1000`: from `25` to `975`, with the middle also labelled `Basic`.

### How the scale is drawn

This is not a set of separate fills for each step. Every swatch is an instance with a `Basic` base color (this is 500) and a `.Overlay`:

- `Type=Lighter` — white `#ffffff` over the base;
- `Type=Darker` — black `#000000` over the base;
- the `Opacity` variant sets the overlay opacity.

Overlay percentages:

- lighter than the base: 100, 95, 90, 85, 80, 70, 60, 40, 20, 0;
- darker than the base: 20, 40, 50, 60, 70, 80, 85, 90, 95, 100.

Neutral has the edges 0 (= 100% white) and 1000 (= 100% black). The hue series do not. On the light side there is no step with 50% white (it would sit between 200 and 300); on the dark side, step 750 is exactly 50% black.

The swatches are **not bound** to step variables. Only the `Basic` rectangle is bound, and not in every series.

### Bases (500 / Basic)

| Series | Hex | Variable |
|---|---|---|
| Neutral | `#66666e` | `color/neutral/500` |
| Green | `#00fb64` | `color/green/500` |
| Yellow | `#f4c900` | none, a literal fill |
| Orange | `#ff7f17` | `color/orange/500` |
| Red | `#da3737` | `color/red/500` |
| Violet | `#8700f5` | `color/violet/500` |
| Blue | `#473dff` | `color/blue/500` |

In `.base`, the hue series have only step 500. Yellow has no variable at all.

### Neutral: overlay on the canvas vs saved variables

Not every Neutral step is saved in `.base`, and some values **do not match** the overlay composite on the board (simple mixing in sRGB).

| Step | Overlay, % | Hex on the board (composite) | Variable `color/neutral/*` |
|---|---|---|---|
| 0 | Lighter 100 | `#ffffff` | `#ffffff` |
| 25 | Lighter 95 | `#f7f7f8` | `#f7f8f9` |
| 50 | Lighter 90 | `#f0f0f1` | `#f0f1f2` |
| 75 | Lighter 85 | `#e8e8e9` | `#e7e7e9` |
| 100 | Lighter 80 | `#e0e0e2` | none |
| 150 | Lighter 70 | `#d1d1d4` | none |
| 200 | Lighter 60 | `#c2c2c5` | none |
| 300 | Lighter 40 | `#a3a3a8` | `#a3a3a8` |
| 400 | Lighter 20 | `#85858b` | `#87878b` |
| 500 / Basic | 0 | `#66666e` | `#66666e` |
| 600 | Darker 20 | `#525258` | `#525258` |
| 700 | Darker 40 | `#3d3d42` | none |
| 750 | Darker 50 | `#333337` | none |
| 800 | Darker 60 | `#29292c` | `#29292c` |
| 850 | Darker 70 | `#1f1f21` | none |
| 900 | Darker 80 | `#141416` | `#131314` |
| 925 | Darker 85 | `#0f0f11` | `#0c0c0d` |
| 950 | Darker 90 | `#0a0a0b` | none |
| 975 | Darker 95 | `#050506` | `#050505` |
| 1000 | Darker 100 | `#000000` | `#000000` |

The discrepancies are most likely from a manual tweak or a different color space. Which source should be treated as canonical is a question for Evgeny.

### Hue series — overlay composite only

There are no separate step variables. The hex values below are the overlay computed in sRGB, with channels rounded to 8 bits.

**Green**, base `#00fb64`:

25 `#f2fff7`, 50 `#e5fff0`, 75 `#d9fee8`, 100 `#ccfee0`, 150 `#b2fed1`, 200 `#99fdc1`, 300 `#66fda2`, 400 `#33fc83`, 500 `#00fb64`, 600 `#00c950`, 700 `#00973c`, 750 `#007e32`, 800 `#006428`, 850 `#004b1e`, 900 `#003214`, 925 `#00260f`, 950 `#00190a`, 975 `#000d05`.

**Yellow**, base `#f4c900`:

25 `#fefcf2`, 50 `#fefae5`, 75 `#fdf7d9`, 100 `#fdf4cc`, 150 `#fcefb2`, 200 `#fbe999`, 300 `#f9df66`, 400 `#f6d433`, 500 `#f4c900`, 600 `#c3a100`, 700 `#937900`, 750 `#7a6400`, 800 `#625000`, 850 `#493c00`, 900 `#312800`, 925 `#251e00`, 950 `#181400`, 975 `#0c0a00`.

**Orange**, base `#ff7f17`:

25 `#fff9f3`, 50 `#fff2e8`, 75 `#ffecdc`, 100 `#ffe5d1`, 150 `#ffd9b9`, 200 `#ffcca2`, 300 `#ffb274`, 400 `#ff9945`, 500 `#ff7f17`, 600 `#cc6612`, 700 `#994c0e`, 750 `#803f0b`, 800 `#663309`, 850 `#4d2607`, 900 `#331905`, 925 `#261303`, 950 `#1a0d02`, 975 `#0d0601`.

**Red**, base `#da3737`:

25 `#fdf5f5`, 50 `#fbebeb`, 75 `#f9e1e1`, 100 `#f8d7d7`, 150 `#f4c3c3`, 200 `#f0afaf`, 300 `#e98787`, 400 `#e15f5f`, 500 `#da3737`, 600 `#ae2c2c`, 700 `#832121`, 750 `#6d1b1b`, 800 `#571616`, 850 `#411010`, 900 `#2c0b0b`, 925 `#210808`, 950 `#160505`, 975 `#0b0303`.

**Violet**, base `#8700f5`:

25 `#f9f2fe`, 50 `#f3e5fe`, 75 `#edd9fd`, 100 `#e7ccfd`, 150 `#dbb2fc`, 200 `#cf99fb`, 300 `#b766f9`, 400 `#9f33f7`, 500 `#8700f5`, 600 `#6c00c4`, 700 `#510093`, 750 `#43007a`, 800 `#360062`, 850 `#280049`, 900 `#1b0031`, 925 `#140025`, 950 `#0d0018`, 975 `#07000c`.

**Blue**, base `#473dff`:

25 `#f6f5ff`, 50 `#edecff`, 75 `#e3e2ff`, 100 `#dad8ff`, 150 `#c8c5ff`, 200 `#b5b1ff`, 300 `#908aff`, 400 `#6b64ff`, 500 `#473dff`, 600 `#3831cc`, 700 `#2a2499`, 750 `#231e80`, 800 `#1c1866`, 850 `#15124d`, 900 `#0e0c33`, 925 `#0b0926`, 950 `#07061a`, 975 `#04030d`.

### Role colors, `color` collection

In both modes the brand is an alias of `color/green/500` (`#00fb64`).

| Token | night | day |
|---|---|---|
| `fg/primary` | `color/neutral/50` → `#f0f1f2` | `color/neutral/975` → `#050505` |
| `fg/secondary` | `color/neutral/300` → `#a3a3a8` | `color/neutral/600` → `#525258` |
| `fg/muted` | `color/neutral/500` → `#66666e` | `color/neutral/400` → `#87878b` |
| `bg/index-0` | `color/neutral/1000` → `#000000` | `color/neutral/25` → `#f7f8f9` |
| `bg/index-1` | `color/neutral/925` → `#0c0c0d` | `color/neutral/0` → `#ffffff` |
| `bg/index-2` | `color/neutral/900` → `#131314` | `color/neutral/25` → `#f7f8f9` |
| `bg/index-4` | `color/neutral/800` → `#29292c` | `color/neutral/75` → `#e7e7e9` |
| `bg/index-inverse` | `color/neutral/25` → `#f7f8f9` | `color/neutral/975` → `#050505` |
| `misc/brand/base` | `color/green/500` → `#00fb64` | same |

In day, `bg/index-0` and `bg/index-2` point at the same `color/neutral/25`. In night the background scale goes up from black; in day `index-1` is whiter than `index-0`.

---

## 19:671 — Size base token

Heading: “Size tokens. Used absolutely everywhere: in type, in gap, paddings, and so on”.

29 labels. The bars are bound to `size/{n}` variables (except `size-0`). The bar fill is `misc/brand/base`.

| Name | Value, px | Variable |
|---|---|---|
| size-0 | 0, no bar | none |
| size-2 … size-24 | 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24 | `size/2` … `size/24` |
| size-28, size-32 | 28, 32 | yes |
| size-40 … size-80 | 40, 48, 56, 64, 72, 80 | yes |
| size-96 … size-160 | 96, 112, 128, 144, 160 | yes |
| size-192, size-224, size-256 | 192, 224, 256 | yes |

The actual math is piecewise arithmetic, not a single geometric progression:

- 0…24: step 2;
- 24…32: step 4 (28, 32);
- 32…80: step 8;
- 80…160: step 16;
- 160…256: step 32.

The step doubles after 24, 32, 80, and 160 (near powers of two). There are no deviations inside these ranges. `size-0` is on the board; there is no variable.

### Formula proposal

Keep the scale as it is and record a rule for future sizes:

`step(n) = 2` while `n < 24`; then 4 up to 32; 8 up to 80; 16 up to 160; 32 after that. A new value should land on the current step of its range.

A finer “for control” option (not approved): extend step 4 to 64 (add 36, 44, 52, 60) and step 8 to 128 (add 88, 104, 120). Leave the extremes 160, 192, 224, 256 alone. An even finer option is to keep step 2 until 32 (add 26, 30). By default I would take the first, more modest one.

---

## 19:763 — Radius

Heading: “Available rounding radii”.

15 samples at 160×160; the values match the labels and `cornerRadius`. There are **no variables**; the values are baked into the nodes. `cornerSmoothing` is **0** on all of them. Smooth corners are not enabled in the file.

Scale: `2, 4, 6, 8, 10, 12, 16, 20, 24, 32, 38, 48, 56, 64, 9999`.

Groups by the label frames (node coordinates):

- no group: `2`;
- Data dense UI: `4, 6, 8, 10, 12`;
- Modern UI: `16, 20, 24, 32, 38, 48, 56`;
- no group: `64`;
- Rounded: only `9999` (pill).

`64` sits between the end of the Modern UI frame and the start of Rounded. Visually the Modern UI bracket is close to it; by the frame width it is not in the group.

Math: 2…12 step 2; 12…24 step 4; after that it is uneven — 32 (step 8), **38 (step 6, an outlier)**, 48 (step 10), 56 and 64 (step 8), 9999 as full rounding.

### Formula proposal

Take this scale as the baseline. The only outlier is 38. An alignment option: replace 38 with 40, and if desired add 28 so that after 24 the step is 8. A finer step: 2…16 by 2, then 20, 24, 28, 32, 40, 48, 56, 64, pill. Default: keep Evgeny’s values, including 38, and introduce them as tokens, despite the absence of variables in the file.

---

## 19:809 — Opacity

Heading: “Opacity progression”.

13 steps. These are not float opacity tokens, but **COLOR** variables: black with alpha, named `opacity/{n}`. They are bound to the square fills. There is no separate node `opacity` binding. There is no 100% step on the scale.

| Name | Stated, % | alpha (float) | Hex (black + A) | Variable |
|---|---|---|---|---|
| 1 | 1 | 0.01 | `#00000003` | `opacity/1` |
| 3 | 3 | 0.03 | `#00000008` | `opacity/3` |
| 5 | 5 | 0.05 | `#0000000d` | `opacity/5` |
| 8 | 8 | 0.08 | `#00000014` | `opacity/8` |
| 13 | 13 | 0.13 | `#00000021` | `opacity/13` |
| 18 | 18 | 0.18 | `#0000002e` | `opacity/18` |
| 25 | 25 | 0.25 | `#00000040` | `opacity/25` |
| 40 | 40 | 0.40 | `#00000066` | `opacity/40` |
| 50 | 50 | 0.50 | `#00000080` | `opacity/50` |
| 66 | 66 | 0.66 | `#000000a8` | `opacity/66` |
| 77 | 77 | 0.77 | `#000000c4` | `opacity/77` |
| 85 | 85 | 0.85 | `#000000d9` | `opacity/85` |
| 95 | 95 | 0.95 | `#000000f2` | `opacity/95` |

Alpha in the file is a decimal fraction (0.01, 0.03, …); in hex it is rounded to 1/255. For example 1% → 3/255 ≈ 1.18%.

Increments: +2, +2, +3, +5, +5, +7, +15, +10, +16, +11, +8, +10. At the start it looks like Fibonacci (1, 3, 5, 8, 13), then it diverges (the next would be 21, here it is 18). This is a hand-drawn curve: finer at the edges, coarser in the middle. There is no constant coefficient.

Palette overlays use a different set of percentages (100, 90, 80, 70, 60, 20, and so on) and only partially overlap this scale (40, 50, 85, 95).

Proposal: keep the scale as it is. A finer “for control” option could add 30 and 35 in the 25→40 gap, and 100 as an opaque edge. By default do not add them; only introduce the current 13 values. For CSS it is more natural to store them both as COLOR (black with alpha, for shadows) and as a separate float `opacity.{n}` in fractions or percents.

---

## 19:842 — Shadow

Heading: “Various shadows”.

9 cards on a light fill `#f7f8f9` (`bg/index-inverse` in night / `color/neutral/25`). Card radius 48, `cornerSmoothing` 0. These are **Effect styles** from a library: `inner shadow/index-1` and `drop shadow/index-1` … `index-8`. Shadow colors are bound to `opacity/*`. Spread is 0 everywhere, X offset is 0 everywhere, `blendMode: NORMAL`.

### inner-shadow index-1

1. INNER_SHADOW, y=1, blur=2, `opacity/5` (`#0000000d`, a=0.05)
2. INNER_SHADOW, y=0, blur=1, `opacity/8` (`#00000014`, a=0.08)

There are no other inner-shadows in the file.

### drop-shadow index-1…8

Each has three layers: near, hairline 0/0/blur 1, far (ambient).

| Index | Near (y, blur, opacity) | Hairline (y, blur, opacity) | Far (y, blur, opacity) |
|---|---|---|---|
| 1 | 1, 2, 5 | 0, 1, 5 | 2, 6, 3 |
| 2 | 2, 4, 5 | 0, 1, 5 | 6, 12, 3 |
| 3 | 4, 8, 5 | 0, 1, 5 | 12, 24, 3 |
| 4 | 8, 16, 5 | 0, 1, 5 | 24, 48, 3 |
| 5 | 12, 24, 5 | 0, 1, 8 | 32, 64, 5 |
| 6 | 16, 32, 5 | 0, 1, 13 | 48, 96, 8 |
| 7 | 24, 48, 8 | 0, 1, 13 | 64, 128, 5 |
| 8 | no such layer; instead y=48, blur=96, 8 | 0, 1, 13 | 128, **250**, 8 |

Through index-4 the near layer doubles (y and blur). Far blur is almost always `2 * y`, except index-1 (6 instead of 4) and index-8 (250 instead of 256). On index-5…8 opacity gradually grows, but not monotonically: the index-7 far layer returns to `opacity/5`, even though index-6 already uses `opacity/8`.

Evgeny asked to keep the shadows soft, but slightly more contrasty. Proposal, not approved: do not touch y/blur/spread; raise alpha by one step on the scale (`3→5`, `5→8`, `8→13`, `13→18`). Do not raise hairline on the higher indexes above `opacity/13`, so the edge does not become hard. By default do that at the encoding stage, and keep the original Figma values nearby for comparison.

---

## 19:87 — Type group gap and typography

Frame heading: “Type group gap”. Subheading: “Recommended distance from a type style to the next element”.

This is not a pairing of different typefaces in the Google Fonts sense, but vertical gaps and an adaptive scale inside one family. The large section heading on the board is “Display”. Then come three Display columns (Desktop / Tablet / Mobile), three Heading columns (Desktop / Tablet / Mobile), and one Body row labelled “One size”.

Every card uses the same sample text “Watch live · This weekend”. Under the heading is body primary medium; at the bottom the same line appears as meta. The green bar between the heading and the text is the gap. Gaps are **not bound** to variables, but their heights match the `size/*` scale.

### Type on the board

The product scale on `CORE` is set in **Rooftop**, not Inter. The section labels Desktop/Tablet/Mobile/One size use the `heading md/regular` style in **Roobert PRO**.  
In t15u Evgeny asked for Inter variable as the default. Inter does appear in the file (the general font scan includes Inter Medium), but not as the system on these frames. The card on Page 1 is set in Geist variable and Geist Mono.

### Text styles found in the file

There are no local styles. Through the `textStyleId` values in use, 16 library styles were found. In Evgeny’s screenshot, the `display xl 80p` group shows the weights light, regular, medium, semibold, bold. On the canvas, only light is used from `display xl`. The other weights of this group and of most other groups do not appear in this file; their presence in the library cannot be confirmed from this environment.

Styles found (all `textCase: ORIGINAL`, `textDecoration: NONE`). Letter-spacing is in **percent** of the font size (in CSS this is `em`, for example −2.3% = `-0.023em`).

| Style | Family | Weight | Size / LH, desktop | Tracking | Description |
|---|---|---|---|---|---|
| display xl 80p/light | Rooftop Light | 300 | 80 / 96 | −2.3% | giant marketing hero |
| display lg 64p/light | Rooftop Light | 300 | 64 / 72 | −1.2% | hero statement |
| display lg 64p/medium | Rooftop Medium | 500 | 64 / 72 | −1.2% | hero statement |
| display md 48p/regular | Rooftop Regular | 400 | 48 / 56 | −1% | landing hero |
| display sm 40p/regular | Rooftop Regular | 400 | 40 / 48 | −0.8% | marketing section hero |
| heading xl 32p/regular | Rooftop Regular | 400 | 32 / 40 | −0.3% | page title |
| heading lg 24p/regular | Rooftop Regular | 400 | 24 / 32 | −0.2% | section title |
| heading lg 24p/bold | Rooftop Bold | 700 | 24 / 32 | −0.2% | section title |
| heading md 20p/regular | Rooftop Regular | 400 | 20 / 28 | 0 | card/header title |
| heading md/regular | Roobert PRO Regular | 400 | 20 / 28 | 0 | card/header title |
| body marketing 18p/regular | Rooftop Regular | 400 | 18 / 24 | 0 | marketing body |
| body primary 16p/regular | Rooftop Regular | 400 | 16 / 22 | 0 | default product body |
| body primary 16p/medium | Rooftop Medium | 500 | 16 / 22 | 0 | default product body |
| body regular 14p/regular | Rooftop Regular | 400 | 14 / 20 | 0 | secondary body |
| body small 12p/regular | Rooftop Regular | 400 | 12 / 18 | 0 | helper text |
| body micro 10p/regular | Rooftop Regular | 400 | 10 / 16 | +0.4% | captions |

Style names match the panel screenshot: display xl 80p, display lg 64p, display md 48p, display sm 40p, heading xl 32p, heading lg 24p, heading md 20p, body marketing 18p, body primary 16p, body regular 14p, body small 12p, body micro 10p.

For `body regular 14p` the size variable is named `size/body-secondary`, not `body-regular`.

### Line height

Values exist for all 12 roles; nothing had to be invented. On desktop:

| Role | Size | LH | LH / size |
|---|---|---|---|
| display xl | 80 | 96 | 1.20 |
| display lg | 64 | 72 | 1.125 |
| display md | 48 | 56 | 1.167 |
| display sm | 40 | 48 | 1.20 |
| heading xl | 32 | 40 | 1.25 |
| heading lg | 24 | 32 | 1.333 |
| heading md | 20 | 28 | 1.40 |
| body marketing | 18 | 24 | 1.333 |
| body primary | 16 | 22 | 1.375 |
| body regular | 14 | 20 | 1.429 |
| body small | 12 | 18 | 1.50 |
| body micro | 10 | 16 | 1.60 |

The “slightly tighter as the size grows” trend is generally there, but it is not monotonic: `display lg` (1.125) is tighter than its neighbours, and `body marketing` (1.333) is slightly looser than a continuation of the curve after heading md.

For possible intermediate sizes, without treating this as approved, one can aim at a ratio from ~1.60 at 10px to ~1.20 at 80px and round LH to 4px for display/heading and to 2px for body. It is better not to recompute the ready 12 pairs with a formula — the formula will not reproduce them exactly.

### Adaptive values, `.typography` collection

All `size/{role}` and `line-height/{role}` are aliases of `size/{px}` from `.base`. Modes: desktop / tablet / mobile. The Type group gap board shows exactly these three widths for Display and Heading.

| Role | Desktop size/LH | Tablet size/LH | Mobile size/LH |
|---|---|---|---|
| display xl | 80 / 96 | 64 / 72 | 48 / 56 |
| display lg | 64 / 72 | 48 / 56 | 40 / 48 |
| display md | 48 / 56 | 40 / 48 | 32 / 40 |
| display sm | 40 / 48 | 32 / 40 | 24 / 32 |
| heading xl | 32 / 40 | 28 / 32 | 24 / 32 |
| heading lg | 24 / 32 | 20 / 28 | 18 / 24 |
| heading md | 20 / 28 | 18 / 24 | 16 / 22 |
| body marketing | 18 / 24 | 18 / 24 | 16 / 22 |
| body primary | 16 / 22 | 16 / 22 | 14 / 20 |
| body secondary | 14 / 20 | 14 / 20 | 12 / 18 |
| body small | 12 / 18 | 12 / 18 | 10 / 16 |
| body micro | 10 / 16 | 10 / 16 | 8 / 12 |

On the board, body has only the “One size” column with desktop values. In the variables, body tablet = desktop, and mobile is already smaller. What to treat as the body rule — the board’s “one size” or the mobile step from the variables — needs to be asked.

On tablet/mobile the text style often stays the desktop one (for example `display xl 80p/light` at 64/72), and tracking also stays from the large style (−2.3% on the reduced display xl). This is a consequence of the style binding, not a separate tablet style.

### Gaps (distance to the next element)

Not tokens, only numbers on the canvas:

| Group | Gaps, px |
|---|---|
| Display / Desktop | xl 48, lg 40, md 32, sm 24 |
| Display / Tablet | xl 40, lg 32, md 24, sm 20 |
| Display / Mobile | xl 32, lg 24, md 20, sm 16 |
| Heading / Desktop | xl 16, lg 16, md 12 |
| Heading / Tablet | xl 16, lg 12, md 10 |
| Heading / Mobile | xl 16, lg 10, md 8 |
| Body / One size | marketing 16, primary 8, regular 6, small 2, micro has no bar |

---

## Smooth corners: support and fallback

In Figma the radii have `cornerSmoothing = 0`; a squircle is not designed into the mock. If it is still turned on in code:

- CSS: `corner-shape: squircle` with a non-zero `border-radius`. Per MDN, `squircle` = `superellipse(2)`. Spec: CSS Borders and Box Decorations Level 4. The property is not Baseline.
- Sources: [MDN `corner-shape`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/corner-shape), [MDN `superellipse()`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/superellipse), [Can I use: `corner-shape: squircle`](https://caniuse.com/mdn-css_properties_corner-shape_squircle), [Can I use: `superellipse()`](https://caniuse.com/mdn-css_types_corner-shape-value_superellipse). Caniuse data as of the intake date, December 2026.

Support per caniuse (December 2026):

- Chrome / Edge: from 139;
- Firefox: from 164;
- Safari: `corner-shape: squircle` from 27.3; the `superellipse()` function in the caniuse table is Technology Preview only, and Safari 27.3 is still marked no for it;
- Safari iOS: the caniuse table shows no support (there is only “no” through 27.2; there is no 27.3 row);
- Samsung Internet: from 30.

The Goodlam floor is Chrome 111+, Safari 16.4+, Firefox 128+. On all three lower bounds, `corner-shape` **does not work**. Fallback: a regular `border-radius` (that is also the initial value `corner-shape: round`). Progressive enhancement:

```css
border-radius: var(--gd-radius-24);
@supports (corner-shape: squircle) {
  corner-shape: squircle;
}
```

Without `@supports`, the look in supporting browsers will not break older ones: they will simply skip an unknown property. `@supports` is needed if different values for squircle and regular rounding appear later.

---

## Google Fonts, pairing logic

The article [Pairing typefaces](https://fonts.google.com/knowledge/choosing_type/pairing_typefaces) (Elliot Jay Stocks, Fonts Knowledge):

1. First squeeze the primary typeface: weights, styles, width, optical size, size, case, tracking.
2. Take a second typeface only if the first is not enough (a different tone, data vs text, a missing weight or language).
3. Look for kinship (x-height, contrast, width, mood), but do not set two too-similar grotesques.
4. If in doubt — sans + serif.
5. Give each typeface its own role.

Board 19:87 is exactly about the first point: one family, roles, sizes, tracking, vertical gaps. This is closer to [pairing within a family](https://fonts.google.com/knowledge/choosing_type/pairing_typefaces_within_a_family_superfamily) than to a pairing of two faces.

If Inter variable is the default, Google Fonts and Inter guides recommend a hierarchy in the same family: headings 600/700 with slightly negative tracking, body 400, optical size itself tidies up large sizes. A second face (for example mono for code) — only by role.

---

## What is stored as Variables / Styles, and what is only drawn

**Variables (library):** part of Neutral and the hue-series bases (except Yellow); `opacity/*`; `size/{2…256}` without zero; role tokens `fg/*`, `bg/index-*`, `misc/brand/base`; typographic `size/*` and `line-height/*` with desktop/tablet/mobile modes.

**Styles (library):** the 16 text styles listed above; 9 shadow effect styles.

**On the canvas only, with no variable/style:**

- palette steps other than the saved Neutral steps and the 500 bases;
- all of Yellow, including the `#f4c900` base;
- all radii, including 9999, and the Data dense / Modern / Rounded grouping;
- `size-0`;
- Type group gap gaps;
- `cornerSmoothing` is unused (0 everywhere);
- text-style weights that appear in the panel screenshot but do not occur in the file.

---

## Questions for Evgeny

Each question has a default if he does not answer otherwise.

1. **Canonical Neutral source.** On the board the colors are an overlay; in the variables some steps differ or are missing. What should go into the JSON? Default: the saved variables where they exist; missing steps from the overlay composite; show the discrepancies (25, 50, 75, 400, 900, 925, 975) explicitly and do not “fix” them silently.
2. **Should variables be filled in for every step of every series, including Yellow `#f4c900`?** Default: yes, in `base`, names `color.{hue}.{step}`, introduce Yellow as `color.yellow.500`.
3. **Brand.** Right now `misc/brand/base` = green `#00fb64` in night and day. Is this the Goodlam brand that the user will be able to change? Default: yes, that is the starting value; the role remains `brand.default` / `misc.brand.base`.
4. **Dark / light / high contrast.** In `color` there are only `night` and `day`; there is no high contrast. Default: transfer night/day as Dark/Light; do not invent Light High and Dark High; leave empty modes and ask for the palettes separately.
5. **Background roles in day.** `bg/index-0` and `bg/index-2` both alias `neutral/25`, and `index-1` is whiter (`neutral/0`). Should it be encoded that way? Default: yes, as in the file, without rearranging.
6. **Default font.** On the board it is Rooftop, in the task it is Inter variable, on Page 1 it is Geist. Default: Inter variable, as in t15u; do not transfer Rooftop and Roobert PRO unless you say otherwise. Are more faces needed (mono, Geist)? Default: Inter only; do not introduce mono until it appears in Goodlam Figma.
7. **Text style weights.** In the screenshot, display xl has five weights; in the file mostly one is visible. Build all five (light 300, regular 400, medium 500, semibold 600, bold 700) for each of the 12 groups, with shared size/lh/tracking? Default: yes.
8. **Body “One size” vs the mobile step in the variables.** On the board, body is one size; in `.typography` it shrinks on mobile (16→14, 10→8, and so on). Default: follow the variables, including mobile.
9. **How to name the scales in JSON / CSS.** Currently in Figma: `size/16`, `opacity/5`, `color/neutral/500`, `drop shadow/index-3`, `display xl 80p/light`. Default: long Goodlam names: `size.16`, `opacity.5`, `color.neutral.500`, `shadow.drop.index-3`, `text.display-xl.light`, CSS `--gd-…`.
10. **Radius 38 and the groups.** Keep 38? Where do 2 and 64 belong? Default: keep 38, treat 2 as a separate small radius outside the groups, include 64 in Modern UI, publish 9999 as `radius.full`.
11. **Slightly more contrasty shadows.** Agree to raise alpha by one step and leave the geometry alone? Default: yes, keep the original Figma values as a comment/alternative.
12. **Smooth corners in code**, even though the mock has `cornerSmoothing = 0`. Default: set `corner-shape: squircle` through `@supports` in supporting browsers; for Chrome 111 / Safari 16.4 / Firefox 128 keep a regular `border-radius`.
13. **Finer-step progressions.** Apply them now, or first encode the scales 1:1? Default: 1:1 as in the file; a finer step only as a rule for generating future values, without adding extra stops to the showcase.
