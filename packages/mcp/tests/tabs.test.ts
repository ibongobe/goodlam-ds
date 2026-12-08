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

describe("tabs", () => {
  it("returns the rules MD, JSON mirror, API contract and the Button size scale", () => {
    const r = getComponentRules(catalog, "tabs");
    if (r.stop) throw new Error("stop");
    expect(r.rulesJson?.componentId).toBe("tabs");
    expect(r.api?.id).toBe("tabs");
    expect(r.sizeScale).not.toBeNull();
    expect(r.rulesMarkdown).toContain(
      "When high contrast mode is enabled (it applies to the whole theme at the top level), components use higher-contrast colors and harder shadows.",
    );
    for (const id of [
      "tabs-high-contrast",
      "tabs-motion-tokens",
      "tabs-max-five",
      "tabs-indicator-slide",
    ])
      expect(r.rulesMarkdown).toContain(`\`${id}\``);
    const ids = new Set(
      ((r.rulesJson?.prohibitions ?? []) as Array<{ id: string }>).map(
        (p) => p.id,
      ),
    );
    const c = STRICT_CHECKS.tabs ?? {};
    for (const rule of [
      ...Object.values(c.axes ?? {}),
      ...(c.overrides ? [c.overrides] : []),
    ])
      expect(ids.has(rule)).toBe(true);
  });

  it("STRICT: underline or pills, Button sizes only, no style overrides", () => {
    expect(
      checkViolations(catalog, {
        component: { id: "tabs", props: { variant: "pills", size: "36" } },
      }).violations,
    ).toEqual([]);
    const bad = checkViolations(catalog, {
      component: {
        id: "tabs",
        props: { variant: "boxed", size: "38" },
        overrides: ["color"],
      },
    });
    expect(bad.violations.map((v) => v.rule)).toEqual([
      "tabs-tokens-only",
      "tabs-tokens-only",
      "tabs-tokens-only",
    ]);
  });

  it("tabs tokens alias Button for sizes and pill colors; popover.tabs alias tabs", () => {
    const byPath = new Map(catalog.tokens.map((x) => [x.path, x]));
    const tokens = listTokens(catalog, "component").filter((t) =>
      t.path.startsWith("tabs."),
    );
    expect(tokens.length).toBeGreaterThan(60);
    for (const t of tokens) {
      const target = String(t.value).replace(/[{}]/g, "");
      const hit = byPath.get(target);
      expect(hit).toBeTruthy();
      if (hit?.layer === "component") expect(target).toMatch(/^button\./);
    }
    expect(byPath.get("tabs.size.40.height")?.value).toBe(
      "{button.size.40.height}",
    );
    expect(byPath.get("tabs.pills.background.color.selected")?.value).toBe(
      "{button.accent.background.color.default}",
    );
    for (const t of listTokens(catalog, "component").filter((x) =>
      x.path.startsWith("popover.tabs."),
    ))
      expect(String(t.value)).toMatch(/^\{tabs\./);
  });
});
