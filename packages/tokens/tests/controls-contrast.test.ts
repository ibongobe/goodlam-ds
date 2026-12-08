import { describe, expect, it } from "vitest";
import {
  contrastRatio,
  parseColor,
  relativeLuminance,
  type Srgb,
} from "../src/contrast.ts";
import {
  aliasPath,
  collectLayers,
  isAlias,
  loadTokensDocument,
  type TokenNode,
  type TokensDocument,
} from "../src/generate.ts";

const THEMES: Array<["light" | "dark", "base" | "high-contrast"]> = [
  ["light", "base"],
  ["light", "high-contrast"],
  ["dark", "base"],
  ["dark", "high-contrast"],
];

function merge(
  doc: TokensDocument,
  theme: "light" | "dark",
  mode: "base" | "high-contrast",
): Map<string, TokenNode> {
  const defaults = collectLayers(doc.layers);
  if (theme === "light" && mode === "base") return defaults;
  const merged = new Map(defaults);
  for (const [p, t] of collectLayers(doc.themes[theme]?.[mode]?.layers))
    merged.set(p, t);
  return merged;
}

function resolve(path: string, table: Map<string, TokenNode>): unknown {
  let value: unknown = table.get(path)?.$value;
  if (value === undefined) throw new Error(`missing token ${path}`);
  let guard = 0;
  while (isAlias(value) && guard++ < 20) {
    const next = aliasPath(value);
    const target = table.get(next);
    if (!target) throw new Error(`${path}: unresolved alias {${next}}`);
    value = target.$value;
  }
  return value;
}

function color(
  path: string,
  table: Map<string, TokenNode>,
): { rgb: Srgb; alpha: number } {
  const v = resolve(path, table) as { hex?: string; alpha?: number };
  if (!v || typeof v.hex !== "string") throw new Error(`${path}: not a color`);
  return { rgb: parseColor(v.hex), alpha: v.alpha ?? 1 };
}

/**
 * Selection controls (t62u): non-text contrast (WCAG 1.4.11, 3:1). The
 * selected fill against the page, and the mark against the selected fill,
 * must reach 3:1 in every mode. The unselected stroke (the TextField stroke,
 * bg.color.index-4, Evgeny t70u) is below 3:1 in base light and dark and
 * is reported; high contrast must pass.
 */
const CONTROLS = ["checkbox", "radio"] as const;
const OUTLINE_BELOW_3 = new Set(["light/base", "dark/base"]);

describe("selection control contrast (t62u)", () => {
  const doc = loadTokensDocument();
  for (const [theme, mode] of THEMES) {
    const table = merge(doc, theme, mode);
    const page = color("bg.color.default", table).rgb;
    const key = `${theme}/${mode}`;
    for (const id of CONTROLS) {
      it(`${key} ${id}: selected fill vs page and mark vs fill ≥ 3:1`, () => {
        const fill = color(`${id}.checked.background`, table).rgb;
        expect(contrastRatio(fill, page)).toBeGreaterThanOrEqual(3);
        const mark = color(`${id}.checked.mark`, table).rgb;
        expect(contrastRatio(mark, fill)).toBeGreaterThanOrEqual(3);
      });
      it(`${key} ${id}: unselected outline ${OUTLINE_BELOW_3.has(key) ? "< 3:1 (reported)" : "≥ 3:1"}`, () => {
        const r = contrastRatio(
          color(`${id}.unchecked.border`, table).rgb,
          page,
        );
        if (OUTLINE_BELOW_3.has(key)) expect(r).toBeLessThan(3);
        else expect(r).toBeGreaterThanOrEqual(3);
      });
    }
  }
});

/**
 * Switch (t62u): the on track against the page and the thumb against the on
 * track must reach 3:1 in every mode. The off track (neutral 150 / dark 750)
 * is below 3:1 in base light and dark and is reported; high contrast passes
 * (track against the page and the thumb against the track).
 */
describe("switch contrast (t62u)", () => {
  const doc = loadTokensDocument();
  for (const [theme, mode] of THEMES) {
    const table = merge(doc, theme, mode);
    const page = color("bg.color.default", table).rgb;
    const key = `${theme}/${mode}`;
    it(`${key}: on track vs page and thumb vs on track ≥ 3:1`, () => {
      const track = color("switch.on.track", table).rgb;
      expect(contrastRatio(track, page)).toBeGreaterThanOrEqual(3);
      expect(
        contrastRatio(color("switch.on.thumb", table).rgb, track),
      ).toBeGreaterThanOrEqual(3);
    });
    it(`${key}: off track ${OUTLINE_BELOW_3.has(key) ? "< 3:1 (reported)" : "≥ 3:1"}`, () => {
      const track = color("switch.off.track", table).rgb;
      const r = Math.min(
        contrastRatio(track, page),
        contrastRatio(color("switch.off.thumb", table).rgb, track),
      );
      if (OUTLINE_BELOW_3.has(key)) expect(r).toBeLessThan(3);
      else expect(r).toBeGreaterThanOrEqual(3);
    });
  }
});

/**
 * t71u (Evgeny): an unselected Checkbox / Radio on hover and pressed is a
 * solid fill visibly darker than the default and subtle backgrounds, and
 * pressed is darker still. In dark themes the box is already the darkest step,
 * so hover and pressed must differ visibly from the rest fill and the
 * backgrounds (lighter), each step further away.
 */
describe("unselected hover / pressed fills (t71u)", () => {
  const doc = loadTokensDocument();
  for (const [theme, mode] of THEMES) {
    const table = merge(doc, theme, mode);
    for (const id of CONTROLS) {
      it(`${theme}/${mode} ${id}: hover and pressed stand out from the backgrounds`, () => {
        const lum = (p: string) => relativeLuminance(color(p, table).rgb);
        const hover = lum(`${id}.unchecked.hover.background`);
        const pressed = lum(`${id}.unchecked.pressed.background`);
        const bgs = [lum("bg.color.default"), lum("bg.color.subtle")];
        if (theme === "light") {
          for (const bg of bgs) expect(hover).toBeLessThan(bg * 0.9);
          expect(pressed).toBeLessThan(hover);
        } else {
          for (const bg of bgs) expect(hover).toBeGreaterThan(bg * 1.3);
          expect(pressed).toBeGreaterThan(hover);
        }
      });
    }
  }
});
