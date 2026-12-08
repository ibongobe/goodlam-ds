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
 * Badge text on its fill (t62u). Filled badges: white text on a solid color;
 * tinted badges: colored text on a translucent tint over the page background.
 * Every pair must reach AA 4.5:1 except the pairs listed in BELOW_AA, which
 * keep Evgeny's solid orange / green look (white on orange 600 and green 600)
 * and are reported for review. High contrast fixes them (step 700).
 */
const VARIANTS = [
  "neutral",
  "danger",
  "warning",
  "success",
  "violet",
  "blue",
] as const;
const APPEARANCES = ["filled", "tinted"] as const;
const BELOW_AA = new Set([
  "light/base warning filled",
  "light/base success filled",
  "dark/base warning filled",
  "dark/base success filled",
]);

describe("badge text contrast (t62u)", () => {
  const doc = loadTokensDocument();
  for (const [theme, mode] of THEMES) {
    const table = merge(doc, theme, mode);
    const page = color("bg.color.default", table).rgb;
    for (const v of VARIANTS) {
      for (const a of APPEARANCES) {
        const key = `${theme}/${mode} ${v} ${a}`;
        it(`${key} ${BELOW_AA.has(key) ? "≥ 3:1 (reported below AA)" : "≥ 4.5:1"}`, () => {
          const fillTok = color(`badge.${v}.${a}.background`, table);
          const bg = mix(fillTok.rgb, fillTok.alpha, page);
          const fg = color(`badge.${v}.${a}.foreground`, table).rgb;
          const ratio = contrastRatio(fg, bg);
          if (BELOW_AA.has(key)) {
            expect(ratio).toBeGreaterThanOrEqual(3);
            expect(ratio).toBeLessThan(4.5);
          } else expect(ratio).toBeGreaterThanOrEqual(4.5);
        });
      }
    }
  }
});
