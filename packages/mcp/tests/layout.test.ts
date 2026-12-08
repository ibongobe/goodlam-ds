import { createRequire } from "node:module";
import { dirname } from "node:path";
import { describe, expect, it } from "vitest";
import {
  checkViolations,
  getComponentRules,
  type LayoutInput,
  loadCatalog,
} from "../src/catalog";

const examplesDir = dirname(
  createRequire(import.meta.url).resolve("@goodlam/spec/examples/tokens.json"),
);
const catalog = loadCatalog(examplesDir);
const rules = (layout: LayoutInput) =>
  checkViolations(catalog, { layout }).violations;

describe("layout rules (t72u)", () => {
  it("are served by get_component_rules", () => {
    const r = getComponentRules(catalog, "layout") as unknown as {
      rules?: { groupRules?: unknown[] };
    };
    expect(JSON.stringify(r)).toContain("layout-sidebar-behavior");
  });
  it("passes a correct phone and desktop screen", () => {
    expect(
      rules({
        width: 390,
        columns: 4,
        gutter: 16,
        sidebar: "drawer",
        hasMenuButton: true,
        minTarget: 44,
        controlSizes: ["44", "44"],
        table: "list",
        breakpoints: [768, 1024],
      }),
    ).toEqual([]);
    expect(
      rules({
        width: 1280,
        density: "compact",
        columns: 12,
        gutter: 16,
        sidebar: "expanded",
        controlSizes: [32, "32"],
        minTarget: 28,
        styles: ["sharp"],
      }),
    ).toEqual([]);
  });
  it("flags breakpoints, columns and gutters outside the tokens", () => {
    const v = rules({
      width: 900,
      breakpoints: [900],
      columns: 12,
      gutter: 20,
    });
    expect(v.map((x) => x.rule)).toEqual([
      "layout-breakpoints-from-tokens",
      "layout-grid-columns",
      "layout-grid-columns",
    ]);
    expect(v.every((x) => x.severity === "warning")).toBe(true);
  });
  it("flags the expanded sidebar on a phone and missing menu button", () => {
    const v = rules({ width: 390, sidebar: "expanded" });
    expect(v[0]?.rule).toBe("layout-sidebar-behavior");
    expect(
      rules({ width: 390, sidebar: "hidden", hasMenuButton: false })[0]
        ?.message,
    ).toContain("menu button");
  });
  it("flags small touch targets, mixed control sizes and styles, sideways tables and faked HC", () => {
    const ids = rules({
      width: 390,
      minTarget: 32,
      controlSizes: ["40", "32"],
      styles: ["rounded", "sharp"],
      table: "scroll",
      fakesHighContrast: true,
      overrides: ["border-radius"],
    }).map((x) => x.rule);
    expect(ids).toEqual([
      "layout-touch-targets",
      "layout-density-control-size",
      "layout-style-from-tokens",
      "layout-style-from-tokens",
      "layout-tables-become-lists",
      "layout-high-contrast",
    ]);
  });
  it("checks the density control size on desktop", () => {
    expect(
      rules({ width: 1440, density: "compact", controlSizes: ["40"] })[0]
        ?.message,
    ).toContain("32");
  });
});
