import { createRequire } from "node:module";
import { dirname } from "node:path";
import { describe, expect, it } from "vitest";
import {
  checkViolations,
  findComponent,
  findToken,
  listTokens,
  loadCatalog,
  resolveOrStop,
} from "../src/catalog";

const examplesDir = dirname(
  createRequire(import.meta.url).resolve("@goodlam/spec/examples/tokens.json"),
);

const catalog = loadCatalog(examplesDir);

describe("loadCatalog", () => {
  it("loads tokens, components, rules, and anti-slop from @goodlam/spec", () => {
    expect(catalog.tokens.length).toBeGreaterThan(100);
    expect(
      listTokens(catalog, "role").some(
        (token) => token.path === "brand.color.default",
      ),
    ).toBe(true);
    expect(findComponent(catalog, "button")?.id).toBe("button");
    expect(catalog.rules.length).toBeGreaterThan(0);
    expect(
      catalog.antiSlop.some((rule) => rule.id === "stop-on-missing-data"),
    ).toBe(true);
  });
});

describe("stop-on-missing-data", () => {
  it("returns the token when it exists", () => {
    const result = resolveOrStop(catalog, "token", "brand.color.default");
    expect(result.stop).toBe(false);
    if (!result.stop) {
      expect(findToken(catalog, "brand.color.default")?.layer).toBe("role");
      expect(result.data).toMatchObject({
        path: "brand.color.default",
        layer: "role",
      });
    }
  });

  it("stops and does not invent a missing token", () => {
    const result = resolveOrStop(catalog, "token", "brand.color.hover");
    expect(result.stop).toBe(true);
    if (result.stop) {
      expect(result.reason).toBe("missing-data");
      expect(result.requested).toEqual({
        type: "token",
        id: "brand.color.hover",
      });
      expect(result.message).toContain("Do not invent");
    }
  });

  it("stops for a missing component", () => {
    const result = resolveOrStop(catalog, "component", "accordion");
    expect(result.stop).toBe(true);
  });
});

describe("checkViolations", () => {
  it("accepts a proposed component alias to a base token (decision 2026-12-03)", () => {
    const result = checkViolations(catalog, {
      tokenPath: "button.accent.background.color.default",
      alias: "{color.green.500}",
    });
    expect(result.missing).toBeUndefined();
    expect(
      result.violations.some(
        (item) => item.rule === "scenarios-must-not-use-base",
      ),
    ).toBe(false);
  });

  it("reports base token use in a scenario", () => {
    const result = checkViolations(catalog, {
      alias: "{color.green.500}",
      scope: "scenario",
    });
    expect(
      result.violations.some(
        (item) => item.rule === "scenarios-must-not-use-base",
      ),
    ).toBe(true);
  });

  it("allows a role token in a scenario", () => {
    const result = checkViolations(catalog, {
      alias: "{brand.color.default}",
      scope: "scenario",
    });
    expect(result.violations).toEqual([]);
  });

  it("accepts a role alias and does not invent a missing token when the alias exists", () => {
    const result = checkViolations(catalog, {
      tokenPath: "button.accent.background.color.default",
      alias: "brand.color.default",
    });
    expect(result.missing).toBeUndefined();
    expect(
      result.violations.filter(
        (item) => item.path === "button.accent.background.color.default",
      ),
    ).toEqual([]);
  });

  it("stops when a proposed alias is not in the source of truth", () => {
    const result = checkViolations(catalog, {
      tokenPath: "button.accent.background.color.default",
      alias: "{brand.color.hover}",
    });
    expect(result.missing?.stop).toBe(true);
    expect(result.missing?.requested).toEqual({
      type: "token",
      id: "brand.color.hover",
    });
  });

  it("flags a raw hex or px value", () => {
    const hex = checkViolations(catalog, { rawValue: "#00ff00" });
    const px = checkViolations(catalog, { rawValue: "16px" });
    expect(
      hex.violations.some((item) => item.rule === "use-tokens-not-raw-values"),
    ).toBe(true);
    expect(
      px.violations.some((item) => item.rule === "use-tokens-not-raw-values"),
    ).toBe(true);
  });
});
