import { describe, expect, it } from "vitest";
import {
  adjustBrandForDarkBackground,
  applyBrand,
  BRAND_DARK_MAX_CONTRAST_RATIO,
  BRAND_USED_VAR,
  BRAND_VAR,
  contrastRatio,
  formatHex,
  ON_BRAND_VAR,
  onBrandForeground,
  parseColor,
  resolveBrand,
} from "../src/contrast.ts";

const WHITE = parseColor("#ffffff");
const BLACK = parseColor("#000000");
const DARK_CANVAS = parseColor("#171717");
const ACCENT_PLACEHOLDER = parseColor("#171717");

describe("WCAG 2 contrast helpers", () => {
  it("gives 21:1 for black and white", () => {
    expect(contrastRatio(WHITE, BLACK)).toBeCloseTo(21, 5);
  });

  it("picks black or white by the higher contrast ratio", () => {
    expect(onBrandForeground("#ffd200")).toBe("#000000");
    expect(onBrandForeground("#001f3f")).toBe("#ffffff");
    expect(onBrandForeground(WHITE)).toBe("#000000");
    expect(onBrandForeground(BLACK)).toBe("#ffffff");
    // Tie at relative luminance ≈ 0.179 prefers black.
    expect(onBrandForeground("#888888")).toBe("#000000");
  });

  it("leaves a brand under the dark-cap untouched", () => {
    const adjusted = adjustBrandForDarkBackground(
      ACCENT_PLACEHOLDER,
      DARK_CANVAS,
    );
    expect(formatHex(adjusted)).toBe("#171717");
    expect(contrastRatio(ACCENT_PLACEHOLDER, DARK_CANVAS)).toBeLessThanOrEqual(
      BRAND_DARK_MAX_CONTRAST_RATIO,
    );
  });

  it("softens a too-contrasty brand on a dark canvas down to the cap", () => {
    const used = adjustBrandForDarkBackground(WHITE, DARK_CANVAS);
    expect(formatHex(used)).not.toBe("#ffffff");
    expect(contrastRatio(WHITE, DARK_CANVAS)).toBeGreaterThan(
      BRAND_DARK_MAX_CONTRAST_RATIO,
    );
    expect(contrastRatio(used, DARK_CANVAS)).toBeLessThanOrEqual(
      BRAND_DARK_MAX_CONTRAST_RATIO + 0.05,
    );
    expect(contrastRatio(used, DARK_CANVAS)).toBeGreaterThan(
      BRAND_DARK_MAX_CONTRAST_RATIO - 0.2,
    );
  });

  it("softens only in dark + standard contrast", () => {
    const darkStandard = resolveBrand({
      brand: "#ffffff",
      background: "#171717",
      theme: "dark",
      contrast: "standard",
    });
    expect(darkStandard.softened).toBe(true);
    expect(darkStandard.used).not.toBe("#ffffff");
    expect(darkStandard.onBrand).toBe(
      onBrandForeground(parseColor(darkStandard.used)),
    );

    const high = resolveBrand({
      brand: "#ffffff",
      background: "#171717",
      theme: "dark",
      contrast: "high",
    });
    expect(high.softened).toBe(false);
    expect(high.used).toBe("#ffffff");
    expect(high.onBrand).toBe("#000000");

    const light = resolveBrand({
      brand: "#ffffff",
      background: "#ffffff",
      theme: "light",
      contrast: "standard",
    });
    expect(light.softened).toBe(false);
    expect(light.used).toBe("#ffffff");
    expect(light.onBrand).toBe("#000000");
  });

  it("writes source, used, and on-brand CSS variables", () => {
    const props = new Map<string, string>();
    const target = {
      style: {
        setProperty(name: string, value: string) {
          props.set(name, value);
        },
      },
    };
    applyBrand(target, {
      brand: "#ffffff",
      background: "#171717",
      theme: "dark",
      contrast: "standard",
    });
    expect(props.get(BRAND_VAR)).toBe("#ffffff");
    expect(props.get(BRAND_USED_VAR)).not.toBe("#ffffff");
    expect(
      props.get(ON_BRAND_VAR) === "#000000" ||
        props.get(ON_BRAND_VAR) === "#ffffff",
    ).toBe(true);
  });
});
