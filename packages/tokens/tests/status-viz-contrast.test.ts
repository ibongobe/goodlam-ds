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

const mix = (top: Srgb, a: number, under: Srgb): Srgb =>
  [0, 1, 2].map(
    (i) => (top[i] ?? 0) * a + (under[i] ?? 0) * (1 - a),
  ) as unknown as Srgb;

/**
 * Status and data-viz tokens (t73u, proposals). Text colors must reach AA
 * (7:1 in high contrast) on every surface and on their own tint; solid marks
 * and categorical series must reach 3:1 (4.5:1 in high contrast) on every
 * surface, so charts and status dots stay visible without relying on hue.
 */
const KINDS = ["success", "warning", "danger", "info", "neutral"] as const;
/** Series with a lower floor in the light themes (t76u): measured about 2.4:1 (viz.3) and 1.5:1 (viz.6) on white. */
const LIGHT_VIZ_EXCEPTIONS: Record<number, number> = { 3: 2.3, 6: 1.4 };

const SURFACES = ["bg.color.index-0", "bg.color.index-1", "bg.color.index-2"];

describe("status and viz contrast (t73u)", () => {
  const doc = loadTokensDocument();
  for (const [theme, mode] of THEMES) {
    const table = merge(doc, theme, mode);
    const hc = mode === "high-contrast";
    const textMin = hc ? 7 : 4.5;
    const markMin = hc ? 4.5 : 3;
    for (const surf of SURFACES) {
      const page = color(surf, table).rgb;
      for (const k of KINDS) {
        it(`${theme}/${mode} status.${k} text >= ${textMin}:1 on ${surf} and its tint`, () => {
          const fg = color(`status.${k}.foreground`, table).rgb;
          const tint = color(`status.${k}.background`, table);
          const bg = mix(tint.rgb, tint.alpha, page);
          expect(contrastRatio(fg, page)).toBeGreaterThanOrEqual(textMin);
          expect(contrastRatio(fg, bg)).toBeGreaterThanOrEqual(textMin);
        });
        it(`${theme}/${mode} status.${k}.solid >= ${markMin}:1 on ${surf}`, () => {
          const s = color(`status.${k}.solid`, table).rgb;
          expect(contrastRatio(s, page)).toBeGreaterThanOrEqual(markMin);
        });
      }
      for (let i = 1; i <= 8; i++) {
        // t76u decision: the light themes use cleaner, saturated orange (viz.3)
        // and yellow (viz.6) steps that sit below 3:1; they need a label, a
        // direct value or a pattern. Their floors record the measured values.
        const relaxed =
          theme === "light" && LIGHT_VIZ_EXCEPTIONS[i] !== undefined;
        const min = (relaxed ? LIGHT_VIZ_EXCEPTIONS[i] : markMin) as number;
        it(`${theme}/${mode} viz.${i} >= ${min}:1 on ${surf}${relaxed ? " (t76u exception)" : ""}`, () => {
          const s = color(`viz.${i}`, table).rgb;
          expect(contrastRatio(s, page)).toBeGreaterThanOrEqual(min);
        });
      }
    }
  }
});
