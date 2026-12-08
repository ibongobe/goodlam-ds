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

/** Primitives built after TextField: Label, Badge, Checkbox, Radio, Switch, Avatar, Hotkey, ListItem, Popover. */
const PRIMITIVES = [
  "label",
  "badge",
  "checkbox",
  "radio",
  "switch",
  "avatar",
  "avatar-group",
  "hotkey",
  "list-item",
  "popover",
];
/** Token prefix per component (AvatarGroup tokens live under avatar.group.*). */
const PREFIX: Record<string, string> = { "avatar-group": "avatar.group." };
/** Documented component-to-component aliases: popover.tabs.* alias the Tabs tokens. */
const COMPONENT_ALIAS: Record<string, string> = { popover: "tabs." };

describe.each(PRIMITIVES)("%s (primitives)", (id) => {
  it("returns the rules MD, JSON mirror and API contract", () => {
    const result = getComponentRules(catalog, id);
    expect(result.stop).toBe(false);
    if (result.stop) return;
    expect(result.rulesMarkdown).toContain("rules for agents");
    expect(result.rulesJson?.componentId).toBe(id);
    expect(result.api?.id).toBe(id);
  });

  it("has the theme-level high contrast rule and the motion rule", () => {
    const result = getComponentRules(catalog, id);
    if (result.stop) throw new Error("stop");
    expect(result.rulesMarkdown).toContain(
      "When high contrast mode is enabled (it applies to the whole theme at the top level), components use higher-contrast colors and harder shadows.",
    );
    expect(result.rulesMarkdown).toContain(`\`${id}-high-contrast\``);
    expect(result.rulesMarkdown).toContain(`\`${id}-motion-tokens\``);
  });

  it("component tokens alias base, role or typography (or a documented component)", () => {
    const tokens = listTokens(catalog, "component").filter((t) =>
      t.path.startsWith(PREFIX[id] ?? `${id}.`),
    );
    expect(tokens.length).toBeGreaterThan(5);
    for (const t of tokens) {
      const target = String(t.value).replace(/[{}]/g, "");
      const layer = catalog.tokens.find((x) => x.path === target)?.layer;
      const allowed = COMPONENT_ALIAS[id];
      if (layer === "component" && allowed && target.startsWith(allowed))
        continue;
      expect(["base", "role", "typography"]).toContain(layer);
    }
  });

  it("every STRICT check id is a prohibition in the rules JSON", () => {
    const result = getComponentRules(catalog, id);
    if (result.stop) throw new Error("stop");
    const ids = new Set(
      ((result.rulesJson?.prohibitions ?? []) as Array<{ id: string }>).map(
        (p) => p.id,
      ),
    );
    const c = STRICT_CHECKS[id] ?? {};
    for (const rule of [
      ...Object.values(c.axes ?? {}),
      ...(c.overrides ? [c.overrides] : []),
      ...(c.maxCount ? [c.maxCount[1]] : []),
    ])
      expect(ids.has(rule)).toBe(true);
  });
});

describe("check_violations component input", () => {
  it("label: flags style overrides (label-type-pairing)", () => {
    const ok = checkViolations(catalog, { component: { id: "label" } });
    expect(ok.violations).toEqual([]);
    const bad = checkViolations(catalog, {
      component: { id: "label", overrides: ["font-size"] },
    });
    expect(bad.violations[0]?.rule).toBe("label-type-pairing");
  });

  it("badge: flags undesigned sizes, colors and overrides (badge-tokens-only)", () => {
    const ok = checkViolations(catalog, {
      component: {
        id: "badge",
        props: { variant: "warning", appearance: "tinted", size: "20" },
      },
    });
    expect(ok.violations).toEqual([]);
    const bad = checkViolations(catalog, {
      component: { id: "badge", props: { size: "22", variant: "pink" } },
    });
    expect(bad.violations.map((v) => v.rule)).toEqual([
      "badge-tokens-only",
      "badge-tokens-only",
    ]);
  });

  it.each(["checkbox", "radio"])(
    "%s: size follows the text (11, 13, 15)",
    (id) => {
      const ok = checkViolations(catalog, {
        component: { id, props: { size: "15" } },
      });
      expect(ok.violations).toEqual([]);
      const bad = checkViolations(catalog, {
        component: { id, props: { size: "24" } },
      });
      expect(bad.violations[0]?.rule).toBe(`${id}-size-follows-text`);
    },
  );

  it("switch: sizes 16, 20, 24 only (switch-size-follows-text)", () => {
    const ok = checkViolations(catalog, {
      component: { id: "switch", props: { size: "20" } },
    });
    expect(ok.violations).toEqual([]);
    const bad = checkViolations(catalog, {
      component: { id: "switch", props: { size: "32" }, overrides: ["width"] },
    });
    expect(bad.violations.map((v) => v.rule)).toEqual([
      "switch-size-follows-text",
      "switch-size-follows-text",
    ]);
  });

  it("avatar: designed sizes, types and colors only (avatar-tokens-only)", () => {
    const ok = checkViolations(catalog, {
      component: {
        id: "avatar",
        props: { size: "40", type: "crypto", color: "accent" },
      },
    });
    expect(ok.violations).toEqual([]);
    const bad = checkViolations(catalog, {
      component: { id: "avatar", props: { size: "36", color: "pink" } },
    });
    expect(bad.violations.map((v) => v.rule)).toEqual([
      "avatar-tokens-only",
      "avatar-tokens-only",
    ]);
  });

  it("avatar-group: at most 5 circles (avatar-group-max)", () => {
    const ok = checkViolations(catalog, {
      component: { id: "avatar-group", props: { size: "32" }, count: 5 },
    });
    expect(ok.violations).toEqual([]);
    const bad = checkViolations(catalog, {
      component: { id: "avatar-group", count: 7 },
    });
    expect(bad.violations[0]?.rule).toBe("avatar-group-max");
  });

  it("hotkey / list-item / popover: designed sizes and variants only", () => {
    const ok = checkViolations(catalog, {
      component: { id: "list-item", props: { size: "36", variant: "danger" } },
    });
    expect(ok.violations).toEqual([]);
    const bad = checkViolations(catalog, {
      component: { id: "list-item", props: { size: "48", variant: "warning" } },
    });
    expect(bad.violations.map((v) => v.rule)).toEqual([
      "list-item-states",
      "list-item-danger",
    ]);
    const hk = checkViolations(catalog, {
      component: { id: "hotkey", props: { size: "30" } },
    });
    expect(hk.violations[0]?.rule).toBe("hotkey-plates");
    const po = checkViolations(catalog, {
      component: {
        id: "popover",
        props: { size: "36" },
        overrides: ["border-radius"],
      },
    });
    expect(po.violations.map((v) => v.rule)).toEqual(["popover-tokens-only"]);
  });

  it("unknown component stops", () => {
    const r = checkViolations(catalog, { component: { id: "carousel" } });
    expect(r.violations[0]?.rule).toBe("stop-on-missing-data");
  });
});
