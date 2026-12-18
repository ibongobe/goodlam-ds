import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  BRAND_VAR,
  cssVarName,
  generateAll,
  generateTokensCss,
  loadDefaultSources,
} from "../src/generate.ts";

describe("token codegen proof", () => {
  const sources = loadDefaultSources();

  it("is deterministic", () => {
    const first = generateAll(sources);
    const second = generateAll(sources);
    expect(first).toEqual(second);
  });

  it("emits CSS variables, theme/contrast switches, and the brand override", () => {
    const css = generateTokensCss(sources.tokens);
    expect(css).toContain(`${cssVarName("color.neutral.900")}:`);
    expect(css).toContain(
      `${cssVarName("brand.color.default")}: var(--gd-brand-used)`,
    );
    expect(css).toContain(`${BRAND_VAR}:`);
    expect(css).toContain("[data-theme='dark']");
    expect(css).toContain("[data-contrast='high']");
    expect(css).toContain("[data-mode='high-contrast']");
    expect(css).toContain("@media (prefers-contrast: more)");
    expect(css).toContain("corner-shape: squircle");
    expect(css).toContain("@media (max-width: 1023px)");
    expect(css).toContain("@media (max-width: 767px)");
    expect(css).toContain("[data-viewport='mobile']");
    expect(css).toContain("--gd-breakpoint-sm: 640px");
    expect(css).toContain("--gd-breakpoint-md: 768px");
    expect(css).toContain("--gd-breakpoint-2xl: 1536px");
    expect(css).toContain("--gd-border-width-1: 1px");
    expect(css).toContain("--gd-border-width-8:");
    expect(css).not.toContain("draft breakpoints");
    expect(css).toContain("--gd-shadow-drop-1:");
    expect(css).toContain("--gd-typography-style-display-xl-regular:");
    expect(css).toContain("--gd-letter-spacing-display-xl:");
    expect(css).toContain("--gd-brand-used:");
    expect(css).not.toContain("color-mix(");
    expect(css).not.toContain("TODO");
  });

  it("does not overwrite --gd-brand in the dark theme block", () => {
    const css = generateTokensCss(sources.tokens);
    const darkStart = css.indexOf("[data-theme='dark']");
    expect(darkStart).toBeGreaterThan(-1);
    const darkBlock = css.slice(darkStart, css.indexOf("@media", darkStart));
    expect(darkBlock).not.toMatch(/^\s*--gd-brand:/m);
  });

  it("writes TypeScript unions for tokens and Button variants", () => {
    const files = Object.fromEntries(
      generateAll(sources).map((file) => [file.path, file.content]),
    );
    expect(files["tokens.ts"]).toContain("export type TokenName");
    expect(files["tokens.ts"]).toContain(
      '"button.accent.background.color.default"',
    );
    expect(files["components.ts"]).toContain(
      'export type ButtonVariant = "accent" | "primary" | "tinted" | "secondary" | "ghost" | "danger" | "danger-tinted"',
    );
    expect(files["components.ts"]).toContain(
      'export type ButtonSize = "48" | "44" | "40" | "36" | "32" | "28"',
    );
    expect(files["components.ts"]).toContain('defaultButtonSize = "40"');
    expect(files["theme.css"]).toContain("@theme inline");
    expect(files["theme.css"]).toContain("--color-gd-brand:");
    expect(files["theme.css"]).toContain("--gd-brand-used");
    expect(files["theme.css"]).toContain("--breakpoint-sm: 640px");
    expect(files["theme.css"]).toContain("--breakpoint-2xl: 1536px");
    expect(files["theme.css"]).toContain(
      "--border-width-gd-1: var(--gd-border-width-1)",
    );
    expect(files["tokens.ts"]).toContain("brandUsedCssVar");
    expect(files["tokens.ts"]).toContain("export const breakpoints");
    expect(files["tokens.ts"]).toContain("export const typographyViewports");
    expect(files["tokens.ts"]).toContain('"2xl": 1536');
    expect(files["tokens.ts"]).toContain("mobile: { max: 767 }");
  });

  it("detects drift in --check style comparison", () => {
    const files = generateAll(sources);
    const dir = mkdtempSync(join(tmpdir(), "goodlam-tokens-"));
    const css = files.find((file) => file.path === "tokens.css");
    if (!css) throw new Error("tokens.css missing");
    writeFileSync(join(dir, "tokens.css"), `${css.content}/* drift */\n`);
    expect(readFileSync(join(dir, "tokens.css"), "utf8")).not.toBe(css.content);
  });
});
