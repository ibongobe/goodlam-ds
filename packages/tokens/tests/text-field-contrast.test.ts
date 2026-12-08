import { describe, expect, it } from "vitest";
import { contrastRatio, parseColor, type Srgb } from "../src/contrast.ts";
import {
  aliasPath,
  collectLayers,
  isAlias,
  loadTokensDocument,
  type TokenNode,
  type TokensDocument,
} from "../src/generate.ts";

/**
 * TextField (t57u) contrast in every theme × mode:
 * - typed value on the field fill (default and hover overlay): ≥ 4.5:1
 * - error message (danger helper) on the page background: ≥ 4.5:1
 * - focus and danger strokes against the field fill: ≥ 3:1 (non-text, WCAG 1.4.11)
 * Placeholder and helper text use the sampled fg.color.muted; their ratios are
 * reported for review, not enforced (see the Notion card for TextField).
 */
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

function rgb(path: string, table: Map<string, TokenNode>): Srgb {
  const v = resolve(path, table) as { hex?: string };
  if (!v || typeof v.hex !== "string") throw new Error(`${path}: not a color`);
  return parseColor(v.hex);
}

const mix = (top: Srgb, a: number, under: Srgb): Srgb =>
  [0, 1, 2].map(
    (i) => (top[i] ?? 0) * a + (under[i] ?? 0) * (1 - a),
  ) as unknown as Srgb;

describe("TextField contrast (t57u)", () => {
  const doc = loadTokensDocument();
  for (const [theme, mode] of THEMES) {
    const t = merge(doc, theme, mode);
    const page = rgb("bg.color.default", t);
    const fill = rgb("text-field.background.color.default", t);
    const hover = mix(
      rgb("text-field.state-layer.color", t),
      Number(resolve("text-field.state-layer.opacity.hover", t)),
      fill,
    );
    const value = rgb("text-field.value.color", t);
    it(`${theme}/${mode} value on fill and hover ≥ 4.5:1`, () => {
      expect(contrastRatio(value, fill)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(value, hover)).toBeGreaterThanOrEqual(4.5);
    });
    it(`${theme}/${mode} error message on the page ≥ 4.5:1`, () => {
      expect(
        contrastRatio(rgb("text-field.danger.helper.color", t), page),
      ).toBeGreaterThanOrEqual(4.5);
    });
    it(`${theme}/${mode} focus and danger strokes on the fill ≥ 3:1`, () => {
      expect(
        contrastRatio(rgb("text-field.border.color.focus", t), fill),
      ).toBeGreaterThanOrEqual(3);
      expect(
        contrastRatio(rgb("text-field.danger.border.color", t), fill),
      ).toBeGreaterThanOrEqual(3);
    });
  }
});
