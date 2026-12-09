import { createRequire } from "node:module";
import { dirname } from "node:path";
import { describe, expect, it } from "vitest";
import {
  checkViolations,
  getComponentRules,
  listTokens,
  loadCatalog,
  STRICT_CHECKS,
} from "../src/catalog";

const examplesDir = dirname(
  createRequire(import.meta.url).resolve("@goodlam/spec/examples/tokens.json"),
);
const catalog = loadCatalog(examplesDir);

describe("tooltip", () => {
  it("returns the rules MD, JSON mirror and API contract; STRICT_CHECKS use real prohibitions", () => {
    const r = getComponentRules(catalog, "tooltip");
    if (r.stop) throw new Error("stop");
    expect(r.rulesJson?.componentId).toBe("tooltip");
    expect(r.api?.id).toBe("tooltip");
    expect(r.sizeScale).toBeNull();
    for (const id of [
      "tooltip-plain-not-interactive",
      "tooltip-trigger-focusable",
      "tooltip-rich-dismissible",
      "tooltip-high-contrast",
      "tooltip-motion-tokens",
    ])
      expect(r.rulesMarkdown).toContain(`\`${id}\``);
    const ids = new Set(
      ((r.rulesJson?.prohibitions ?? []) as Array<{ id: string }>).map(
        (p) => p.id,
      ),
    );
    const c = STRICT_CHECKS.tooltip ?? {};
    for (const rule of [
      ...Object.values(c.axes ?? {}),
      ...(c.overrides ? [c.overrides] : []),
      ...(c.maxCount ? [c.maxCount[1]] : []),
    ])
      expect(ids.has(rule)).toBe(true);
  });

  it("STRICT: plain or rich, 12 placements, no overrides, at most 2 actions", () => {
    expect(
      checkViolations(catalog, {
        component: {
          id: "tooltip",
          props: { variant: "rich", placement: "bottom start" },
          count: 2,
        },
      }).violations,
    ).toEqual([]);
    const bad = checkViolations(catalog, {
      component: {
        id: "tooltip",
        props: { variant: "fancy", placement: "center" },
        overrides: ["background-color"],
        count: 3,
      },
    });
    expect(bad.violations.map((v) => v.rule)).toEqual([
      "tooltip-tokens-only",
      "tooltip-tokens-only",
      "tooltip-tokens-only",
      "tooltip-rich-actions-max",
    ]);
    expect(bad.violations[3]?.message).toContain("TooltipActions");
  });

  it("tooltip tokens alias existing tokens; rich surface follows Popover", () => {
    const byPath = new Map(catalog.tokens.map((x) => [x.path, x]));
    const tokens = listTokens(catalog, "component").filter((t) =>
      t.path.startsWith("tooltip."),
    );
    expect(tokens.length).toBeGreaterThan(30);
    for (const t of tokens) {
      const target = String(t.value).replace(/[{}]/g, "");
      expect(byPath.get(target), t.path).toBeTruthy();
    }
    expect(String(byPath.get("tooltip.rich.background.color")?.value)).toMatch(
      /^\{popover\./,
    );
  });
});
