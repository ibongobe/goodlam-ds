// Idempotent patch: Button size axis (48/44/40/36/32/28) and accent colors.
// Reason: Figma node 27:6062 (Evgeny, t26u). Edits JSON tokens in place; safe to re-run.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const EX = join(dirname(fileURLToPath(import.meta.url)), "../examples");
const rd = (p) => JSON.parse(readFileSync(join(EX, p), "utf8"));
const wr = (p, d) =>
  writeFileSync(join(EX, p), `${JSON.stringify(d, null, 2)}\n`);

/** Per-size progression. fontRole picks existing typography roles (size + line-height). */
export const SIZES = [
  { n: 48, font: "body-primary", pi: 16, lpi: 6, gap: 8, icon: 22 },
  { n: 44, font: "body-primary", pi: 16, lpi: 6, gap: 8, icon: 22 },
  { n: 40, font: "body-secondary", pi: 14, lpi: 6, gap: 8, icon: 20 },
  { n: 36, font: "body-secondary", pi: 12, lpi: 4, gap: 6, icon: 20 },
  { n: 32, font: "body-secondary", pi: 12, lpi: 4, gap: 6, icon: 18 },
  { n: 28, font: "body-small", pi: 10, lpi: 4, gap: 4, icon: 16 },
];
const GENERATED = new Set([36, 44]);
const px = (v) => ({ value: v, unit: "px" });
const tok = (type, value, description, layer, extra = {}) => ({
  $type: type,
  $value: value,
  $description: description,
  $extensions: { "com.goodlam": { layer, ...extra } },
});
const set = (obj, path, val) => {
  let o = obj;
  for (const k of path.slice(0, -1)) o = o[k] ??= {};
  o[path.at(-1)] = val;
};
const hex = (h) => ({
  colorSpace: "srgb",
  components: [1, 2, 3].map(
    (i) => Number.parseInt(h.slice(i * 2 - 1, i * 2 + 1), 16) / 255,
  ),
  hex: h,
});

// ---- base: generated 36 and 44 steps ----
const base = rd("tokens/base.tokens.json");
for (const n of GENERATED) {
  base.size[String(n)] = tok(
    "dimension",
    px(n),
    `Size ${n}px. Generated: needed for Button heights.`,
    "base",
    {
      source: "generated",
      generated: true,
      pendingApproval: true,
      generatedBecause: `Button height ${n}px was requested by Evgeny (t26u) and is not on the approved size scale (…32, 40, 48…). Reversible: remove and pick another Button height.`,
    },
  );
}
// keep numeric key order for readability
base.size = Object.fromEntries(
  Object.entries(base.size).sort(([a], [b]) => Number(a) - Number(b) || 0),
);
wr("tokens/base.tokens.json", base);

// ---- role ----
const role = rd("tokens/role.tokens.json");
const src = { source: "figma-component", figma: "component/control/accent/*" };
set(
  role,
  ["control", "border", "radius-full"],
  tok(
    "dimension",
    "{radius.full}",
    "Pill radius for controls. Figma button 27:6062 used a 256px radius, which renders as a full pill at control heights; full (9999) is the same shape.",
    "role",
    {
      source: "figma-component",
      note: "Figma bound size/256; mapped to radius.full.",
    },
  ),
);
set(
  role,
  ["control", "border", "width"],
  tok(
    "dimension",
    "{border-width.1}",
    "Control hairline border width.",
    "role",
    { source: "figma-component" },
  ),
);
set(
  role,
  ["control", "accent", "background", "color", "default"],
  tok(
    "color",
    "{color.neutral.975}",
    "Accent control fill. Light theme #050505 (Figma component/control/accent/bg-default). Dark theme override inverts it.",
    "role",
    { ...src, userEditable: false },
  ),
);
set(
  role,
  ["control", "accent", "foreground", "color", "default"],
  tok(
    "color",
    "{color.neutral.25}",
    "Accent control text #f7f8f9 (Figma fg/inverse, neutral 25). Dark theme override inverts it.",
    "role",
    src,
  ),
);
for (const s of SIZES) {
  const g = GENERATED.has(s.n)
    ? { generated: true, pendingApproval: true }
    : {};
  const ext = { source: "button-size-progression", ...g };
  const p = ["control", "size", String(s.n)];
  set(
    role,
    [...p, "height"],
    tok("dimension", `{size.${s.n}}`, `Control height ${s.n}px.`, "role", ext),
  );
  set(
    role,
    [...p, "padding-inline"],
    tok(
      "dimension",
      `{size.${s.pi}}`,
      `Control horizontal padding for the ${s.n}px size.`,
      "role",
      {
        ...ext,
        generated: true,
        generatedBecause: "Derived progression; only 48 comes from Figma (16).",
      },
    ),
  );
  set(
    role,
    [...p, "label-padding-inline"],
    tok(
      "dimension",
      `{size.${s.lpi}}`,
      `Label horizontal inset for the ${s.n}px size.`,
      "role",
      {
        ...ext,
        generated: true,
        generatedBecause: "Derived progression; only 48 comes from Figma (6).",
      },
    ),
  );
  set(
    role,
    [...p, "gap"],
    tok(
      "dimension",
      `{size.${s.gap}}`,
      `Gap between items inside an icon slot (Figma slot itemSpacing) for the ${s.n}px size.`,
      "role",
      {
        ...ext,
        generated: true,
        generatedBecause: "Derived progression; only 48 comes from Figma (8).",
      },
    ),
  );
  set(
    role,
    [...p, "icon-size"],
    tok(
      "dimension",
      `{size.${s.icon}}`,
      `Icon size for the ${s.n}px size, equal to the label line height or less.`,
      "role",
      {
        ...ext,
        generated: true,
        generatedBecause: "Derived progression; only 48 comes from Figma (22).",
      },
    ),
  );
  set(
    role,
    [...p, "font-size"],
    tok(
      "dimension",
      `{typography.size.${s.font}}`,
      `Label font size for the ${s.n}px size (typography role ${s.font}).`,
      "role",
      {
        ...ext,
        generated: true,
        generatedBecause:
          "Role chosen from the existing typography scale; only 48 (body-primary) comes from Figma.",
      },
    ),
  );
  set(
    role,
    [...p, "line-height"],
    tok(
      "dimension",
      `{typography.line-height.${s.font}}`,
      `Label line height for the ${s.n}px size (typography role ${s.font}).`,
      "role",
      {
        ...ext,
        generated: true,
        generatedBecause: "Same typography role as font-size.",
      },
    ),
  );
}
wr("tokens/role.tokens.json", role);

// ---- themes: dark inversion of accent ----
for (const f of ["dark-base", "dark-high-contrast"]) {
  const t = rd(`tokens/themes/${f}.tokens.json`);
  t.layers.role = t.layers.role ?? {};
  const r = t.layers.role;
  set(
    r,
    ["control", "accent", "background", "color", "default"],
    tok(
      "color",
      "{color.neutral.25}",
      "Accent control fill in dark: inverted.",
      "role",
      src,
    ),
  );
  set(
    r,
    ["control", "accent", "foreground", "color", "default"],
    tok(
      "color",
      "{color.neutral.975}",
      "Accent control text in dark: inverted.",
      "role",
      src,
    ),
  );
  wr(`tokens/themes/${f}.tokens.json`, t);
}

// ---- component ----
const comp = rd("tokens/components.tokens.json");
const b = comp.button;
delete b["padding-inline"];
delete b["padding-block"];
delete b.font.size;
const c = { source: "mapped" };
b.border.radius = tok(
  "dimension",
  "{control.border.radius-full}",
  "Button radius: full pill (Figma 27:6062).",
  "component",
  c,
);
b.border.width = tok(
  "dimension",
  "{control.border.width}",
  "Button hairline border width.",
  "component",
  c,
);
b.primary.background.color.default = tok(
  "color",
  "{control.accent.background.color.default}",
  "Primary button fill (Figma component/control/accent/bg-default).",
  "component",
  c,
);
b.primary.foreground.color.default = tok(
  "color",
  "{control.accent.foreground.color.default}",
  "Primary button text (Figma fg/inverse).",
  "component",
  c,
);
b.size = {};
for (const s of SIZES) {
  const r = `control.size.${s.n}`;
  const g = GENERATED.has(s.n)
    ? { generated: true, pendingApproval: true }
    : {};
  const m = (d, v) =>
    tok("dimension", `{${r}.${v}}`, d, "component", { ...c, ...g });
  b.size[String(s.n)] = {
    height: m(`Button height, size ${s.n}.`, "height"),
    "padding-inline": m(
      `Button horizontal padding, size ${s.n}.`,
      "padding-inline",
    ),
    label: {
      "padding-inline": m(`Label inset, size ${s.n}.`, "label-padding-inline"),
    },
    gap: m(`Icon slot gap, size ${s.n}.`, "gap"),
    icon: { size: m(`Icon size, size ${s.n}.`, "icon-size") },
    font: { size: m(`Label font size, size ${s.n}.`, "font-size") },
    "line-height": m(`Label line height, size ${s.n}.`, "line-height"),
  };
}
wr("tokens/components.tokens.json", comp);
void hex;

// ---- components.json: size axis + per-size bindings ----
const cj = rd("components.json");
const btn = cj.components.find((x) => x.id === "button");
btn.variants.size = {
  values: SIZES.map((s) => String(s.n)),
  default: "48",
  status: "proposal",
  notes:
    "Heights in px. 44 and 36 use generated base sizes pending Evgeny's approval. Per-size padding, gap, icon, and font are a derived progression.",
};
const keep = btn.tokenBindings.filter(
  (x) =>
    !["padding-inline", "padding-block", "font-size"].includes(x.property) ||
    x.variant,
);
const perSize = SIZES.flatMap((s) => {
  const t = (k) => `{button.size.${s.n}.${k}}`;
  const row = (property, token) => ({
    part: "root",
    variant: { size: String(s.n) },
    property,
    token,
    status: "proposal",
  });
  return [
    row("height", t("height")),
    row("padding-inline", t("padding-inline")),
    row("font-size", t("font.size")),
    row("line-height", t("line-height")),
    row("gap", t("gap")),
  ];
});
btn.tokenBindings = [...keep, ...perSize];
wr("components.json", cj);
console.log("ok", SIZES.length, "sizes");
