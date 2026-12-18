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
 * Rule text-on-tinted-fill-aa (t34u): the label of every button type must reach
 * WCAG 2 AA (4.5:1) on its default fill and on the hover / pressed fill, which
 * is the state-layer overlay composited over the default fill (over the page
 * background for transparent types), in every theme × mode. Disabled and
 * skeleton are exempt (WCAG 1.4.3 exempts inactive controls).
 */
const TYPES = [
  "accent",
  "primary",
  "tinted",
  "secondary",
  "ghost",
  "danger",
  "danger-tinted",
] as const;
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

describe("button labels on tinted fills (text-on-tinted-fill-aa)", () => {
  const doc = loadTokensDocument();
  // Brand (primary) buttons: fixed white label by Evgeny's decision (t57u).
  // White on Aqua 500 is 3.05:1, below AA 4.5:1 for normal text; recorded as an
  // accepted trade-off in reasoning.json (brand-button-fixed-white-2026-12-08).
  const AA_TYPES = TYPES.filter((type) => type !== "primary");
  for (const [theme, mode] of THEMES) {
    const table = merge(doc, theme, mode);
    const page = color("bg.color.default", table).rgb;
    for (const type of AA_TYPES) {
      const p = `button.${type}`;
      const fillTok = color(`${p}.background.color.default`, table);
      const fill = mix(fillTok.rgb, fillTok.alpha, page);
      const overlay = color(`${p}.state-layer.color`, table).rgb;
      for (const state of ["default", "hover", "pressed"] as const) {
        it(`${theme}/${mode} ${type} ${state} ≥ 4.5:1`, () => {
          const a =
            state === "default"
              ? 0
              : Number(resolve(`state-layer.opacity.${state}`, table));
          const bg = mix(overlay, a, fill);
          const fgPath = table.has(`${p}.foreground.color.${state}`)
            ? `${p}.foreground.color.${state}`
            : `${p}.foreground.color.default`;
          const fg = color(fgPath, table).rgb;
          expect(contrastRatio(fg, bg)).toBeGreaterThanOrEqual(4.5);
        });
      }
    }
  }
});

describe("brand (primary) button label is fixed white (t57u)", () => {
  const doc = loadTokensDocument();
  for (const [theme, mode] of THEMES) {
    it(`${theme}/${mode} primary foreground and spinner alias fixed.color.light`, () => {
      const table = merge(doc, theme, mode);
      for (const path of [
        "button.primary.foreground.color.default",
        "button.primary.spinner.color.default",
      ]) {
        const fg = color(path, table).rgb;
        const white = color("fixed.color.light", table).rgb;
        expect(fg).toEqual(white);
      }
    });
  }
});
