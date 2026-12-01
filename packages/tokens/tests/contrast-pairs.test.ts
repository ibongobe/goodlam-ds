import { describe, expect, it } from "vitest";
import { contrastRatio, parseColor } from "../src/contrast.ts";
import {
  aliasPath,
  collectLayers,
  isAlias,
  loadTokensDocument,
  type TokenNode,
  type TokensDocument,
} from "../src/generate.ts";

/**
 * Scaffold for contrast-pair checks. Thresholds follow WCAG 2 AA for normal
 * text (4.5:1). Values are still placeholders, not the Goodlam brand.
 * Add more pairs here as typography and surfaces land in Figma.
 */
const CONTRAST_PAIRS: Array<{
  foreground: string;
  background: string;
  minimum: number;
}> = [
  {
    foreground: "text.color.default",
    background: "background.color.default",
    minimum: 4.5,
  },
  {
    foreground: "text.color.default",
    background: "background.color.subtle",
    minimum: 4.5,
  },
  {
    foreground: "text.color.on-brand",
    background: "brand.color.default",
    minimum: 4.5,
  },
  {
    foreground: "button.primary.foreground.color.default",
    background: "button.primary.background.color.default",
    minimum: 4.5,
  },
];

const THEMES: Array<{
  theme: "light" | "dark";
  contrast: "standard" | "high";
}> = [
  { theme: "light", contrast: "standard" },
  { theme: "light", contrast: "high" },
  { theme: "dark", contrast: "standard" },
  { theme: "dark", contrast: "high" },
];

function mergeTheme(
  doc: TokensDocument,
  theme: "light" | "dark",
  contrast: "standard" | "high",
): Map<string, TokenNode> {
  const defaults = collectLayers(doc.layers);
  if (theme === "light" && contrast === "standard") return defaults;
  const overlay = collectLayers(doc.themes[theme]?.[contrast]?.layers);
  const merged = new Map(defaults);
  for (const [path, token] of overlay) merged.set(path, token);
  return merged;
}

function resolveHex(path: string, table: Map<string, TokenNode>): string {
  const token = table.get(path);
  if (!token) throw new Error(`missing token ${path}`);
  let value: unknown = token.$value;
  const stack = [path];
  while (isAlias(value)) {
    const next = aliasPath(value);
    if (stack.includes(next)) {
      throw new Error(`circular alias: ${[...stack, next].join(" -> ")}`);
    }
    const target = table.get(next);
    if (!target) throw new Error(`${path}: unresolved alias {${next}}`);
    stack.push(next);
    value = target.$value;
  }
  if (value && typeof value === "object" && "hex" in value) {
    const hex = (value as { hex?: string }).hex;
    if (typeof hex === "string") return hex;
  }
  throw new Error(`${path}: resolved value is not a color with hex`);
}

describe("contrast pairs (scaffold)", () => {
  const doc = loadTokensDocument();

  for (const { theme, contrast } of THEMES) {
    describe(`${theme}/${contrast}`, () => {
      const table = mergeTheme(doc, theme, contrast);
      for (const pair of CONTRAST_PAIRS) {
        it(`${pair.foreground} on ${pair.background} is at least ${pair.minimum}:1`, () => {
          const fg = parseColor(resolveHex(pair.foreground, table));
          const bg = parseColor(resolveHex(pair.background, table));
          expect(contrastRatio(fg, bg)).toBeGreaterThanOrEqual(pair.minimum);
        });
      }
    });
  }
});
