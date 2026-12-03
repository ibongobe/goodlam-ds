/**
 * Rebuilds Goodlam token JSON from the DS-for-agents Figma intake (Dec 2026).
 * Run: node packages/spec/scripts/build-intake-tokens.mjs
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const EXAMPLES = join(ROOT, "examples");

const COLOR_STEPS = [
  0, 25, 50, 75, 100, 150, 200, 300, 400, 500, 600, 700, 750, 800, 850, 900,
  925, 950, 975, 1000,
];
const HUE_STEPS = COLOR_STEPS.filter((s) => s !== 0 && s !== 1000);
const LIGHT_MIX = {
  0: 1,
  25: 0.95,
  50: 0.9,
  75: 0.85,
  100: 0.8,
  150: 0.7,
  200: 0.6,
  300: 0.4,
  400: 0.2,
  500: 0,
};
const DARK_MIX = {
  600: 0.2,
  700: 0.4,
  750: 0.5,
  800: 0.6,
  850: 0.7,
  900: 0.8,
  925: 0.85,
  950: 0.9,
  975: 0.95,
  1000: 1,
};

const BASES = {
  neutral: { hex: "#66666e", variable: true },
  green: { hex: "#00fb64", variable: true },
  yellow: { hex: "#f4c900", variable: false },
  orange: { hex: "#ff7f17", variable: true },
  red: { hex: "#da3737", variable: true },
  violet: { hex: "#8700f5", variable: true },
  blue: { hex: "#473dff", variable: true },
};

/** Authoritative Neutral values from Figma variables (t16u #1). */
const NEUTRAL_VARIABLES = {
  0: "#ffffff",
  25: "#f7f8f9",
  50: "#f0f1f2",
  75: "#e7e7e9",
  300: "#a3a3a8",
  400: "#87878b",
  500: "#66666e",
  600: "#525258",
  800: "#29292c",
  900: "#131314",
  925: "#0c0c0d",
  975: "#050505",
  1000: "#000000",
};

/** sRGB overlay composites from the palette board (for discrepancy + missing steps). */
const NEUTRAL_BOARD = {
  0: "#ffffff",
  25: "#f7f7f8",
  50: "#f0f0f1",
  75: "#e8e8e9",
  100: "#e0e0e2",
  150: "#d1d1d4",
  200: "#c2c2c5",
  300: "#a3a3a8",
  400: "#85858b",
  500: "#66666e",
  600: "#525258",
  700: "#3d3d42",
  750: "#333337",
  800: "#29292c",
  850: "#1f1f21",
  900: "#141416",
  925: "#0f0f11",
  950: "#0a0a0b",
  975: "#050506",
  1000: "#000000",
};

const OPACITY = [1, 3, 5, 8, 13, 18, 25, 40, 50, 66, 77, 85, 95];
const SIZE_VALUES = [
  0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 28, 32, 40, 48, 56, 64, 72, 80,
  96, 112, 128, 144, 160, 192, 224, 256,
];
const RADIUS_FIGMA = [2, 4, 6, 8, 10, 12, 16, 20, 24, 32, 38, 48, 56, 64];
const RADIUS_DERIVED = [28];

const TYPE_ROLES = [
  "display-xl",
  "display-lg",
  "display-md",
  "display-sm",
  "heading-xl",
  "heading-lg",
  "heading-md",
  "body-marketing",
  "body-primary",
  "body-secondary",
  "body-small",
  "body-micro",
];
const TYPE_WEIGHTS = {
  light: 300,
  regular: 400,
  medium: 500,
  semibold: 600,
  bold: 700,
};
const TYPE_TRACKING = {
  "display-xl": -2.3,
  "display-lg": -1.2,
  "display-md": -1,
  "display-sm": -0.8,
  "heading-xl": -0.3,
  "heading-lg": -0.2,
  "heading-md": 0,
  "body-marketing": 0,
  "body-primary": 0,
  "body-secondary": 0,
  "body-small": 0,
  "body-micro": 0.4,
};
const TYPE_VIEWPORTS = {
  "display-xl": { desktop: [80, 96], tablet: [64, 72], mobile: [48, 56] },
  "display-lg": { desktop: [64, 72], tablet: [48, 56], mobile: [40, 48] },
  "display-md": { desktop: [48, 56], tablet: [40, 48], mobile: [32, 40] },
  "display-sm": { desktop: [40, 48], tablet: [32, 40], mobile: [24, 32] },
  "heading-xl": { desktop: [32, 40], tablet: [28, 32], mobile: [24, 32] },
  "heading-lg": { desktop: [24, 32], tablet: [20, 28], mobile: [18, 24] },
  "heading-md": { desktop: [20, 28], tablet: [18, 24], mobile: [16, 22] },
  "body-marketing": { desktop: [18, 24], tablet: [18, 24], mobile: [16, 22] },
  "body-primary": { desktop: [16, 22], tablet: [16, 22], mobile: [14, 20] },
  "body-secondary": { desktop: [14, 20], tablet: [14, 20], mobile: [12, 18] },
  "body-small": { desktop: [12, 18], tablet: [12, 18], mobile: [10, 16] },
  "body-micro": { desktop: [10, 16], tablet: [10, 16], mobile: [8, 12] },
};

const GAPS = {
  "display-xl": { desktop: 48, tablet: 40, mobile: 32 },
  "display-lg": { desktop: 40, tablet: 32, mobile: 24 },
  "display-md": { desktop: 32, tablet: 24, mobile: 20 },
  "display-sm": { desktop: 24, tablet: 20, mobile: 16 },
  "heading-xl": { desktop: 16, tablet: 16, mobile: 16 },
  "heading-lg": { desktop: 16, tablet: 12, mobile: 10 },
  "heading-md": { desktop: 12, tablet: 10, mobile: 8 },
  "body-marketing": { desktop: 16, tablet: 16, mobile: 16 },
  "body-primary": { desktop: 8, tablet: 8, mobile: 8 },
  "body-secondary": { desktop: 6, tablet: 6, mobile: 6 },
  "body-small": { desktop: 2, tablet: 2, mobile: 2 },
  "body-micro": { desktop: 0, tablet: 0, mobile: 0 },
};

/** Figma drop-shadow layers: near, hairline, far. Opacities before the agreed +1 bump. */
const SHADOW_FIGMA = {
  1: [
    { y: 1, blur: 2, opacity: 5 },
    { y: 0, blur: 1, opacity: 5 },
    { y: 2, blur: 6, opacity: 3 },
  ],
  2: [
    { y: 2, blur: 4, opacity: 5 },
    { y: 0, blur: 1, opacity: 5 },
    { y: 6, blur: 12, opacity: 3 },
  ],
  3: [
    { y: 4, blur: 8, opacity: 5 },
    { y: 0, blur: 1, opacity: 5 },
    { y: 12, blur: 24, opacity: 3 },
  ],
  4: [
    { y: 8, blur: 16, opacity: 5 },
    { y: 0, blur: 1, opacity: 5 },
    { y: 24, blur: 48, opacity: 3 },
  ],
  5: [
    { y: 12, blur: 24, opacity: 5 },
    { y: 0, blur: 1, opacity: 8 },
    { y: 32, blur: 64, opacity: 5 },
  ],
  6: [
    { y: 16, blur: 32, opacity: 5 },
    { y: 0, blur: 1, opacity: 13 },
    { y: 48, blur: 96, opacity: 8 },
  ],
  7: [
    { y: 24, blur: 48, opacity: 8 },
    { y: 0, blur: 1, opacity: 13 },
    { y: 64, blur: 128, opacity: 5 },
  ],
  8: [
    { y: 48, blur: 96, opacity: 8 },
    { y: 0, blur: 1, opacity: 13 },
    { y: 128, blur: 250, opacity: 8 },
  ],
};
const INNER_SHADOW_FIGMA = [
  { y: 1, blur: 2, opacity: 5 },
  { y: 0, blur: 1, opacity: 8 },
];

function hexToRgb(hex) {
  const h = hex.replace("#", "").toLowerCase();
  return [
    Number.parseInt(h.slice(0, 2), 16) / 255,
    Number.parseInt(h.slice(2, 4), 16) / 255,
    Number.parseInt(h.slice(4, 6), 16) / 255,
  ];
}

function rgbToHex(rgb) {
  return `#${rgb
    .map((c) =>
      Math.round(Math.min(1, Math.max(0, c)) * 255)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
}

function mix(base, overlay, a) {
  return base.map((b, i) => overlay[i] * a + b * (1 - a));
}

function channelToLinear(v) {
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
}

function srgbToOklch(rgb) {
  const r = channelToLinear(rgb[0]);
  const g = channelToLinear(rgb[1]);
  const b = channelToLinear(rgb[2]);
  const l = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b;
  const m = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b;
  const s = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b;
  const l_ = Math.cbrt(l);
  const m_ = Math.cbrt(m);
  const s_ = Math.cbrt(s);
  const L = 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_;
  const a = 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_;
  const b2 = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_;
  return { l: L, c: Math.hypot(a, b2), h: (Math.atan2(b2, a) * 180) / Math.PI };
}

function hueDiff(a, b) {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
}

function colorToken(hex, ext, description, alpha = 1) {
  const rgb = hexToRgb(hex);
  const value = {
    colorSpace: "srgb",
    components: rgb.map((c) => Number(c.toFixed(6))),
    hex: hex.toLowerCase(),
  };
  if (alpha !== 1) value.alpha = alpha;
  return {
    $type: "color",
    $value: value,
    $description: description,
    $extensions: { "com.goodlam": ext },
  };
}

function dimToken(px, ext, description) {
  return {
    $type: "dimension",
    $value: { value: px, unit: "px" },
    $description: description,
    $extensions: { "com.goodlam": ext },
  };
}

function aliasToken(type, ref, ext, description) {
  return {
    $type: type,
    $value: `{${ref}}`,
    $description: description,
    $extensions: { "com.goodlam": ext },
  };
}

function bumpOpacity(value, steps) {
  const i = OPACITY.indexOf(value);
  if (i < 0) throw new Error(`unknown opacity ${value}`);
  return OPACITY[Math.min(OPACITY.length - 1, i + steps)];
}

function dirtReasons(hex, baseHex, hue) {
  if (hue === "neutral") return [];
  const color = srgbToOklch(hexToRgb(hex));
  const base = srgbToOklch(hexToRgb(baseHex));
  const reasons = [];
  const hd = hueDiff(color.h, base.h);
  if (color.c > 0.02 && hd >= 12) {
    reasons.push(
      `сдвиг оттенка ${hd.toFixed(1)}° относительно базы ${baseHex}`,
    );
  }
  if (color.l > 0.25 && color.l < 0.65 && color.c < 0.04 && base.c > 0.1) {
    reasons.push("низкая цветность в средней светлоте (серый / грязный тон)");
  }
  if (
    hue === "yellow" &&
    color.l < 0.75 &&
    (hd >= 8 || color.c < base.c * 0.45)
  ) {
    reasons.push(
      "тёмный жёлтый теряет чистоту и уходит в оливковый / коричневый",
    );
  }
  if (hue === "green" && color.l < 0.45 && (color.h < 130 || hd >= 8)) {
    reasons.push("тёмный зелёный уходит в оливковый");
  }
  return reasons;
}

function overlayHex(baseHex, step) {
  const base = hexToRgb(baseHex);
  if (step === 500) return rgbToHex(base);
  if (LIGHT_MIX[step] != null) {
    return rgbToHex(mix(base, [1, 1, 1], LIGHT_MIX[step]));
  }
  if (DARK_MIX[step] != null) {
    return rgbToHex(mix(base, [0, 0, 0], DARK_MIX[step]));
  }
  throw new Error(`no mix for step ${step}`);
}

const dirtyColors = [];
const discrepancies = [];

function buildHueGroup(name) {
  const { hex: baseHex, variable } = BASES[name];
  const steps = name === "neutral" ? COLOR_STEPS : HUE_STEPS;
  const group = {};
  for (const step of steps) {
    let hex;
    let source;
    const ext = { layer: "base" };
    if (name === "neutral" && NEUTRAL_VARIABLES[step]) {
      hex = NEUTRAL_VARIABLES[step];
      source = "figma-variable";
      const board = NEUTRAL_BOARD[step];
      if (board && board !== hex) {
        ext.boardOverlay = board;
        ext.discrepancy = true;
        discrepancies.push({
          token: `color.neutral.${step}`,
          variable: hex,
          board,
        });
      }
    } else if (name === "neutral") {
      hex = NEUTRAL_BOARD[step];
      source = "figma-overlay";
      ext.filled = true;
      ext.filledBecause =
        "шага нет среди Figma variables, взят композит оверлея с доски";
    } else if (step === 500 && variable) {
      hex = baseHex;
      source = "figma-variable";
    } else if (step === 500) {
      hex = baseHex;
      source = "figma-board-literal";
      ext.filled = true;
      ext.filledBecause =
        "база Yellow в Figma не была переменной, взята заливка #f4c900";
    } else {
      hex = overlayHex(baseHex, step);
      source = "figma-overlay";
      ext.filled = true;
      ext.filledBecause =
        "шаг достроен оверлеем белого или чёрного на базе 500";
    }
    ext.source = source;
    const dirt = dirtReasons(hex, baseHex, name);
    if (dirt.length) {
      ext.questionable = true;
      ext.questionableReasons = dirt;
      dirtyColors.push({ token: `color.${name}.${step}`, hex, reasons: dirt });
    }
    const label =
      step === 500
        ? `${name} 500 / Basic ${hex}`
        : `${name} ${step} ${hex} (${source})`;
    group[String(step)] = colorToken(hex, ext, label);
  }
  return group;
}

function shadowLayers(figmaLayers, bump, inset = false) {
  return figmaLayers.map((layer) => ({
    color: `{opacity.${bumpOpacity(layer.opacity, bump)}}`,
    offsetX: { value: 0, unit: "px" },
    offsetY: { value: layer.y, unit: "px" },
    blur: { value: layer.blur, unit: "px" },
    spread: { value: 0, unit: "px" },
    ...(inset ? { inset: true } : {}),
  }));
}

function shadowToken(layers, ext, description) {
  return {
    $type: "shadow",
    $value: layers,
    $description: description,
    $extensions: { "com.goodlam": ext },
  };
}

function buildBase() {
  const color = {};
  for (const name of Object.keys(BASES)) color[name] = buildHueGroup(name);

  const opacity = {};
  const opacityAlphas = {
    1: 0.01,
    3: 0.03,
    5: 0.05,
    8: 0.08,
    13: 0.13,
    18: 0.18,
    25: 0.25,
    40: 0.4,
    50: 0.5,
    66: 0.66,
    77: 0.77,
    85: 0.85,
    95: 0.95,
  };
  for (const step of OPACITY) {
    opacity[String(step)] = colorToken(
      "#000000",
      { source: "figma-variable", layer: "base" },
      `Чёрный с альфой ${step}% (Figma opacity/${step}).`,
      opacityAlphas[step],
    );
  }

  const size = {};
  for (const n of SIZE_VALUES) {
    size[String(n)] = dimToken(
      n,
      {
        source: n === 0 ? "figma-board" : "figma-variable",
        layer: "base",
        ...(n === 0
          ? {
              filled: false,
              notes: "на доске есть подпись size-0, переменной не было",
            }
          : {}),
      },
      `Размер ${n}px.`,
    );
  }

  const radius = {};
  for (const n of [...RADIUS_FIGMA, ...RADIUS_DERIVED].sort((a, b) => a - b)) {
    const derived = RADIUS_DERIVED.includes(n);
    const inSize = SIZE_VALUES.includes(n);
    const ext = {
      source: derived ? "derived" : "figma-board",
      layer: "base",
      ...(derived
        ? {
            filled: true,
            filledBecause:
              "добавлен, чтобы шаг 4 шёл от 24 до 32 так же, как в шкале size; в Figma этого радиуса не было",
          }
        : { radiusUnboundInFigma: true }),
    };
    const description = derived
      ? `Радиус ${n}px, достроен по правилу шкалы size.`
      : `Радиус ${n}px с доски Figma (значение было литералом, не variable).`;
    // 38 is a Figma exception and is not a size step, so it is a literal.
    radius[String(n)] = inSize
      ? aliasToken("dimension", `size.${n}`, ext, description)
      : dimToken(
          n,
          { ...ext, exception: true },
          `${description} Исключение: такого шага в шкале size нет.`,
        );
  }
  radius.full = dimToken(
    9999,
    { source: "figma-board", layer: "base", radiusUnboundInFigma: true },
    "Полное скругление (pill), на доске подписано 9999.",
  );
  radius["corner-shape"] = {
    $type: "number",
    $value: 0,
    $description:
      "Заглушка. Фактическая форма угла задаётся в CSS: по умолчанию обычный border-radius, при поддержке — corner-shape: squircle через @supports. В Figma cornerSmoothing был 0.",
    $extensions: {
      "com.goodlam": {
        source: "css-progressive-enhancement",
        layer: "base",
        cssDefault: "round",
        cssSupported: "squircle",
      },
    },
  };

  const font = {
    family: {
      sans: {
        $type: "fontFamily",
        $value: ["Inter", "system-ui", "sans-serif"],
        $description:
          "Inter variable с Google Fonts, по решению t16u. В витрине подключается через next/font/google.",
        $extensions: {
          "com.goodlam": { source: "decision-t16u", layer: "base" },
        },
      },
    },
    weight: {},
  };
  for (const [name, value] of Object.entries(TYPE_WEIGHTS)) {
    font.weight[name] = {
      $type: "fontWeight",
      $value: value,
      $description: `Начертание ${name} (${value}).`,
      $extensions: {
        "com.goodlam": { source: "decision-t16u", layer: "base" },
      },
    };
  }

  const letterSpacing = {};
  for (const role of TYPE_ROLES) {
    letterSpacing[role] = {
      $type: "number",
      $value: TYPE_TRACKING[role],
      $description: `Трекинг ${TYPE_TRACKING[role]}% кегля (как в Figma Text styles). В CSS это ${TYPE_TRACKING[role] / 100}em.`,
      $extensions: {
        "com.goodlam": {
          source: "figma-text-style",
          layer: "base",
          unit: "percent-of-font-size",
        },
      },
    };
  }

  const shadow = { drop: {}, inner: {} };
  for (const index of Object.keys(SHADOW_FIGMA)) {
    shadow.drop[index] = shadowToken(
      shadowLayers(SHADOW_FIGMA[index], 1),
      {
        source: "figma-effect-style",
        layer: "base",
        opacityBump: 1,
        notes:
          "Геометрия как в Figma, альфа поднята на одну ступень шкалы opacity (t16u #9).",
      },
      `Тень drop-shadow index-${index}, альфа +1 ступень.`,
    );
  }
  shadow.inner[1] = shadowToken(
    shadowLayers(INNER_SHADOW_FIGMA, 1, true),
    {
      source: "figma-effect-style",
      layer: "base",
      opacityBump: 1,
    },
    "Внутренняя тень index-1, альфа +1 ступень.",
  );

  return {
    $schema: "../../schemas/token-collection.schema.json",
    $description:
      "Base-примитивы Goodlam DS по съёму Figma DS-for-agents (декабрь 2026) и решениям t16u. Не зависят от темы.",
    color,
    opacity,
    size,
    radius,
    font,
    "letter-spacing": letterSpacing,
    shadow,
  };
}

function typographyAlias(role, kind) {
  const [size, lh] = TYPE_VIEWPORTS[role].desktop;
  const typ = kind === "size" ? size : lh;
  return aliasToken(
    "dimension",
    `size.${typ}`,
    {
      source: "figma-variable",
      layer: "role",
      viewport: {
        desktop: `{size.${TYPE_VIEWPORTS[role].desktop[kind === "size" ? 0 : 1]}}`,
        tablet: `{size.${TYPE_VIEWPORTS[role].tablet[kind === "size" ? 0 : 1]}}`,
        mobile: `{size.${TYPE_VIEWPORTS[role].mobile[kind === "size" ? 0 : 1]}}`,
      },
    },
    `${kind} роли ${role}. Desktop по умолчанию; tablet и mobile переключаются медиа-запросом или data-viewport.`,
  );
}

function typographyStyle(role, weight) {
  return {
    $type: "typography",
    $value: {
      fontFamily: "{font.family.sans}",
      fontSize: `{typography.size.${role}}`,
      fontWeight: `{font.weight.${weight}}`,
      letterSpacing: `{letter-spacing.${role}}`,
      lineHeight: `{typography.line-height.${role}}`,
    },
    $description: `Стиль ${role} / ${weight}. Адаптив размера и межстрочного — в typography.size/line-height.`,
    $extensions: {
      "com.goodlam": { source: "decision-t16u", layer: "role" },
    },
  };
}

function buildRole() {
  const typographySize = {};
  const typographyLh = {};
  const textStyle = {};
  for (const role of TYPE_ROLES) {
    typographySize[role] = typographyAlias(role, "size");
    typographyLh[role] = typographyAlias(role, "line-height");
    textStyle[role] = {};
    for (const weight of Object.keys(TYPE_WEIGHTS)) {
      textStyle[role][weight] = typographyStyle(role, weight);
    }
  }

  const gap = {};
  for (const role of TYPE_ROLES) {
    const g = GAPS[role];
    gap[role] = aliasToken(
      "dimension",
      `size.${g.desktop}`,
      {
        source: "figma-board",
        layer: "role",
        unboundInFigma: true,
        viewport: {
          desktop: `{size.${g.desktop}}`,
          tablet: `{size.${g.tablet}}`,
          mobile: `{size.${g.mobile}}`,
        },
      },
      `Рекомендованный отступ после ${role} до следующего элемента. На доске Type group gap не был variable.`,
    );
  }

  return {
    $schema: "../../schemas/token-collection.schema.json",
    $description:
      "Role (семантика). Значения по умолчанию — светлая тема / режим base (Figma day). Тёмная тема и high contrast — в tokens/themes/.",
    background: {
      color: {
        default: aliasToken(
          "color",
          "background.color.index-1",
          { source: "figma-variable", layer: "role" },
          "Основной фон страницы. Совпадает с bg/index-1 из Figma (в day это белый).",
        ),
        "index-0": aliasToken(
          "color",
          "color.neutral.25",
          { source: "figma-variable", layer: "role", figma: "bg/index-0" },
          "Фон index-0, Figma day.",
        ),
        "index-1": aliasToken(
          "color",
          "color.neutral.0",
          { source: "figma-variable", layer: "role", figma: "bg/index-1" },
          "Фон index-1, Figma day.",
        ),
        "index-2": aliasToken(
          "color",
          "color.neutral.25",
          { source: "figma-variable", layer: "role", figma: "bg/index-2" },
          "Фон index-2, Figma day. В day совпадает с index-0.",
        ),
        "index-4": aliasToken(
          "color",
          "color.neutral.75",
          { source: "figma-variable", layer: "role", figma: "bg/index-4" },
          "Фон index-4, Figma day.",
        ),
        inverse: aliasToken(
          "color",
          "color.neutral.975",
          {
            source: "figma-variable",
            layer: "role",
            figma: "bg/index-inverse",
          },
          "Инверсный фон, Figma day.",
        ),
        subtle: aliasToken(
          "color",
          "background.color.index-2",
          { source: "figma-variable", layer: "role" },
          "Семантический тонкий фон, ссылка на index-2.",
        ),
        transparent: colorToken(
          "#000000",
          { source: "utility", layer: "role" },
          "Полностью прозрачный цвет.",
          0,
        ),
      },
    },
    text: {
      color: {
        default: aliasToken(
          "color",
          "color.neutral.975",
          { source: "figma-variable", layer: "role", figma: "fg/primary" },
          "Основной текст, Figma fg/primary (day).",
        ),
        secondary: aliasToken(
          "color",
          "color.neutral.600",
          { source: "figma-variable", layer: "role", figma: "fg/secondary" },
          "Вторичный текст, Figma fg/secondary (day).",
        ),
        muted: aliasToken(
          "color",
          "color.neutral.400",
          { source: "figma-variable", layer: "role", figma: "fg/muted" },
          "Приглушённый текст, Figma fg/muted (day).",
        ),
        "on-brand": aliasToken(
          "color",
          "color.neutral.1000",
          { source: "runtime-fallback", layer: "role" },
          "Запасное значение. В продукте цвет считает applyBrand: чёрный или белый по контрасту WCAG 2.",
        ),
        inverse: aliasToken(
          "color",
          "color.neutral.50",
          { source: "figma-variable", layer: "role" },
          "Текст на инверсном фоне. В day это светлый текст, как fg/primary ночи.",
        ),
      },
      style: textStyle,
      font: {
        family: {
          sans: aliasToken(
            "fontFamily",
            "font.family.sans",
            { source: "decision-t16u", layer: "role" },
            "Семейство sans (Inter).",
          ),
        },
        weight: {
          medium: aliasToken(
            "fontWeight",
            "font.weight.medium",
            { source: "decision-t16u", layer: "role" },
            "Семантическое начертание medium.",
          ),
        },
        size: {
          sm: aliasToken(
            "dimension",
            "typography.size.body-secondary",
            { source: "figma-variable", layer: "role" },
            "Компактный размер текста, совпадает с body-secondary (14px на desktop).",
          ),
        },
      },
    },
    typography: {
      size: typographySize,
      "line-height": typographyLh,
      gap,
    },
    brand: {
      color: {
        default: aliasToken(
          "color",
          "color.green.500",
          { source: "figma-variable", layer: "role", userEditable: true },
          "Брендовый цвет. Пользователь может менять. По умолчанию ссылается на color.green.500 (#00fb64). Hover в этом съёме Figma не задан.",
        ),
      },
    },
    control: {
      border: {
        radius: aliasToken(
          "dimension",
          "radius.6",
          { source: "placeholder-mapped", layer: "role" },
          "Радиус контролов по умолчанию. В этом съёме отдельного токена не было; 6 есть в шкале радиусов (Data dense UI). Не считать окончательным компонентным решением.",
        ),
      },
    },
  };
}

function buildDarkBase() {
  return {
    $schema: "../../../schemas/token-theme-overrides.schema.json",
    $description:
      "Тёмная тема / режим base. Соответствует Figma color mode night.",
    layers: {
      role: {
        background: {
          color: {
            default: aliasToken(
              "color",
              "background.color.index-1",
              { source: "figma-variable", layer: "role" },
              "Основной фон страницы в night — bg/index-1 (#0c0c0d).",
            ),
            "index-0": aliasToken(
              "color",
              "color.neutral.1000",
              { source: "figma-variable", layer: "role" },
              "bg/index-0 night.",
            ),
            "index-1": aliasToken(
              "color",
              "color.neutral.925",
              { source: "figma-variable", layer: "role" },
              "bg/index-1 night.",
            ),
            "index-2": aliasToken(
              "color",
              "color.neutral.900",
              { source: "figma-variable", layer: "role" },
              "bg/index-2 night.",
            ),
            "index-4": aliasToken(
              "color",
              "color.neutral.800",
              { source: "figma-variable", layer: "role" },
              "bg/index-4 night.",
            ),
            inverse: aliasToken(
              "color",
              "color.neutral.25",
              { source: "figma-variable", layer: "role" },
              "bg/index-inverse night.",
            ),
          },
        },
        text: {
          color: {
            default: aliasToken(
              "color",
              "color.neutral.50",
              { source: "figma-variable", layer: "role" },
              "fg/primary night.",
            ),
            secondary: aliasToken(
              "color",
              "color.neutral.300",
              { source: "figma-variable", layer: "role" },
              "fg/secondary night.",
            ),
            muted: aliasToken(
              "color",
              "color.neutral.500",
              { source: "figma-variable", layer: "role" },
              "fg/muted night.",
            ),
            "on-brand": aliasToken(
              "color",
              "color.neutral.1000",
              { source: "runtime-fallback", layer: "role" },
              "Запасной текст на бренде. Фактически считает applyBrand.",
            ),
            inverse: aliasToken(
              "color",
              "color.neutral.975",
              { source: "figma-variable", layer: "role" },
              "Текст на инверсном (светлом) фоне в тёмной теме.",
            ),
          },
        },
      },
    },
  };
}

function luminance(hex) {
  const [r, g, b] = hexToRgb(hex).map(channelToLinear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
  const l1 = luminance(a);
  const l2 = luminance(b);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

function pickStep(hexes, background, minRatio, preferDark) {
  // Least extreme step that still meets the ratio (not pure black/white if a gray already passes).
  const steps = Object.keys(hexes)
    .map(Number)
    .sort((a, b) => (preferDark ? a - b : b - a));
  for (const step of steps) {
    if (contrast(hexes[step], background) >= minRatio) return step;
  }
  return preferDark ? 1000 : 0;
}

function allNeutralHexes() {
  const out = {};
  for (const step of COLOR_STEPS) {
    out[step] = NEUTRAL_VARIABLES[step] ?? NEUTRAL_BOARD[step];
  }
  return out;
}

function buildHighContrast(theme) {
  const neutrals = allNeutralHexes();
  const isLight = theme === "light";
  const bgDefault = isLight ? neutrals[0] : neutrals[1000];
  const bgSubtle = isLight ? neutrals[25] : neutrals[925];
  const preferDark = isLight;

  const primary = pickStep(neutrals, bgDefault, 7, preferDark);
  const secondary = pickStep(neutrals, bgDefault, 4.5, preferDark);
  const muted = pickStep(neutrals, bgDefault, 4.5, preferDark);
  const inverseBg = isLight ? neutrals[1000] : neutrals[0];
  const inverseFg = pickStep(neutrals, inverseBg, 7, !preferDark);

  const desc =
    "Черновик high contrast, сгенерирован автоматически по порогам WCAG 2 (текст 7:1, вторичный и muted 4.5:1).";

  const role = {
    background: {
      color: {
        default: aliasToken(
          "color",
          isLight ? "color.neutral.0" : "color.neutral.1000",
          { source: "generated-high-contrast", layer: "role", status: "draft" },
          desc,
        ),
        "index-0": aliasToken(
          "color",
          isLight ? "color.neutral.0" : "color.neutral.1000",
          { source: "generated-high-contrast", layer: "role", status: "draft" },
          desc,
        ),
        "index-1": aliasToken(
          "color",
          isLight ? "color.neutral.0" : "color.neutral.1000",
          { source: "generated-high-contrast", layer: "role", status: "draft" },
          desc,
        ),
        "index-2": aliasToken(
          "color",
          isLight ? "color.neutral.25" : "color.neutral.925",
          { source: "generated-high-contrast", layer: "role", status: "draft" },
          `${desc} Отличается от основного холста, чтобы слои читались.`,
        ),
        "index-4": aliasToken(
          "color",
          isLight ? "color.neutral.75" : "color.neutral.800",
          { source: "generated-high-contrast", layer: "role", status: "draft" },
          desc,
        ),
        inverse: aliasToken(
          "color",
          isLight ? "color.neutral.1000" : "color.neutral.0",
          { source: "generated-high-contrast", layer: "role", status: "draft" },
          desc,
        ),
      },
    },
    text: {
      color: {
        default: aliasToken(
          "color",
          `color.neutral.${primary}`,
          { source: "generated-high-contrast", layer: "role", status: "draft" },
          `${desc} Выбран шаг ${primary}.`,
        ),
        secondary: aliasToken(
          "color",
          `color.neutral.${secondary}`,
          { source: "generated-high-contrast", layer: "role", status: "draft" },
          `${desc} Выбран шаг ${secondary}.`,
        ),
        muted: aliasToken(
          "color",
          `color.neutral.${muted}`,
          { source: "generated-high-contrast", layer: "role", status: "draft" },
          `${desc} Выбран шаг ${muted}.`,
        ),
        inverse: aliasToken(
          "color",
          `color.neutral.${inverseFg}`,
          { source: "generated-high-contrast", layer: "role", status: "draft" },
          desc,
        ),
        "on-brand": aliasToken(
          "color",
          "color.neutral.1000",
          { source: "runtime-fallback", layer: "role", status: "draft" },
          "В high contrast бренд не приглушается; текст считает applyBrand.",
        ),
      },
    },
  };

  const shadows = { drop: {}, inner: {} };
  for (const index of Object.keys(SHADOW_FIGMA)) {
    shadows.drop[index] = shadowToken(
      shadowLayers(SHADOW_FIGMA[index], 2),
      {
        source: "generated-high-contrast",
        layer: "base",
        status: "draft",
        opacityBump: 2,
        notes:
          "Геометрия как в Figma, альфа +2 ступени (на одну жёстче, чем в base).",
      },
      `High contrast drop-shadow index-${index}, черновик.`,
    );
  }
  shadows.inner[1] = shadowToken(
    shadowLayers(INNER_SHADOW_FIGMA, 2, true),
    {
      source: "generated-high-contrast",
      layer: "base",
      status: "draft",
      opacityBump: 2,
    },
    "High contrast inner-shadow index-1, черновик.",
  );

  return {
    $schema: "../../../schemas/token-theme-overrides.schema.json",
    $description: `Черновик режима high contrast для темы ${theme}. Сгенерирован автоматически, не из Figma.`,
    layers: {
      base: { shadow: shadows },
      role,
    },
    _meta: { primary, secondary, muted, inverseFg, bgDefault, bgSubtle },
  };
}

function buildComponentsFixed() {
  return {
    $schema: "../../schemas/token-collection.schema.json",
    $description:
      "Component. Скрыта от публикации в Figma. Ссылки только на role, не на base.",
    button: {
      border: {
        radius: aliasToken(
          "dimension",
          "control.border.radius",
          { source: "mapped", layer: "component" },
          "Радиус кнопки.",
        ),
      },
      "padding-inline": aliasToken(
        "dimension",
        "control.padding-inline",
        { source: "mapped", layer: "component" },
        "Горизонтальный паддинг кнопки.",
      ),
      "padding-block": aliasToken(
        "dimension",
        "control.padding-block",
        { source: "mapped", layer: "component" },
        "Вертикальный паддинг кнопки.",
      ),
      font: {
        size: aliasToken(
          "dimension",
          "text.font.size.sm",
          { source: "mapped", layer: "component" },
          "Размер шрифта кнопки.",
        ),
        weight: aliasToken(
          "fontWeight",
          "text.font.weight.medium",
          { source: "mapped", layer: "component" },
          "Начертание кнопки.",
        ),
        family: aliasToken(
          "fontFamily",
          "text.font.family.sans",
          { source: "mapped", layer: "component" },
          "Семейство шрифта кнопки.",
        ),
      },
      "disabled-opacity": aliasToken(
        "number",
        "control.disabled-opacity",
        { source: "mapped", layer: "component" },
        "Прозрачность disabled-состояния.",
      ),
      primary: {
        background: {
          color: {
            default: aliasToken(
              "color",
              "brand.color.default",
              { source: "mapped", layer: "component" },
              "Заливка primary-кнопки — бренд.",
            ),
          },
        },
        foreground: {
          color: {
            default: aliasToken(
              "color",
              "text.color.on-brand",
              { source: "mapped", layer: "component" },
              "Текст primary-кнопки.",
            ),
          },
        },
      },
      secondary: {
        background: {
          color: {
            default: aliasToken(
              "color",
              "background.color.transparent",
              { source: "mapped", layer: "component" },
              "Заливка secondary.",
            ),
          },
        },
        foreground: {
          color: {
            default: aliasToken(
              "color",
              "text.color.default",
              { source: "mapped", layer: "component" },
              "Текст secondary.",
            ),
          },
        },
        border: {
          color: {
            default: aliasToken(
              "color",
              "text.color.secondary",
              { source: "mapped", layer: "component" },
              "Обводка secondary.",
            ),
          },
        },
      },
      ghost: {
        background: {
          color: {
            default: aliasToken(
              "color",
              "background.color.transparent",
              { source: "mapped", layer: "component" },
              "Заливка ghost.",
            ),
          },
        },
        foreground: {
          color: {
            default: aliasToken(
              "color",
              "text.color.default",
              { source: "mapped", layer: "component" },
              "Текст ghost.",
            ),
          },
        },
      },
    },
  };
}

function addControlRole(role) {
  role.control["padding-inline"] = aliasToken(
    "dimension",
    "size.12",
    {
      source: "placeholder-mapped",
      layer: "role",
      notes:
        "В съёме Figma паддинга кнопки не было. 12px совпадает с прежним placeholder и есть в шкале size. Не утверждённый компонент.",
    },
    "Горизонтальный паддинг контролов, пока 12px из шкалы size.",
  );
  role.control["padding-block"] = aliasToken(
    "dimension",
    "size.6",
    {
      source: "placeholder-mapped",
      layer: "role",
      notes: "В съёме паддинга кнопки не было. 6px есть в шкале size.",
    },
    "Вертикальный паддинг контролов, пока 6px из шкалы size.",
  );
  role.control["disabled-opacity"] = {
    $type: "number",
    $value: 0.5,
    $description:
      "Прозрачность disabled. В съёме не задана; 0.5 оставлено как прежний placeholder и совпадает с opacity/50.",
    $extensions: {
      "com.goodlam": { source: "placeholder", layer: "role" },
    },
  };
  return role;
}

function writeJson(path, data) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, `${JSON.stringify(data, null, 2)}\n`);
  console.log("wrote", path.replace(`${EXAMPLES}/`, "examples/"));
}

const base = buildBase();
const role = addControlRole(buildRole());
const components = buildComponentsFixed();
const darkBase = buildDarkBase();
const lightHigh = buildHighContrast("light");
const darkHigh = buildHighContrast("dark");

const manifest = {
  $schema: "../schemas/tokens-manifest.schema.json",
  meta: {
    documentType: "tokens",
    version: "0.1.0",
    status: "accepted",
    format: {
      standard: "DTCG Format Module 2025.10",
      url: "https://www.designtokens.org/tr/2025.10/format/",
      alignment: "accepted",
    },
    notes:
      "Токены собраны из Figma DS-for-agents и решений t16u. Neutral — из variables, расхождения с доской помечены. Недостающие шаги палитры достроены оверлеем. High contrast сгенерирован автоматически и помечен как draft. Бренд — brand.color.default, ссылка на color.green.500, userEditable. Префикс CSS — --gd-. Компоненты не ссылаются на base. Синк с Figma двусторонний, JSON первичнее.",
    rtl: {
      supported: true,
      strategy: "css-logical-properties",
      notes:
        "RTL уже зафиксирован. Отступы названы padding-inline / padding-block / margin-block.",
    },
    sync: {
      figma: {
        direction: "bidirectional",
        sourceOfTruth: "json",
        notes:
          "JSON первичнее. При конфликте побеждает JSON. Изменения из Figma попадают в JSON только после проверки и ревью.",
      },
    },
  },
  axes: {
    theme: {
      values: ["light", "dark"],
      default: "light",
      attribute: "data-theme",
    },
    mode: {
      values: ["base", "high-contrast"],
      default: "base",
      attribute: "data-mode",
      aliases: {
        base: ["data-contrast=standard"],
        "high-contrast": ["data-contrast=high"],
      },
      extensible: true,
      future: ["deuteranopia", "protanopia", "tritanopia"],
      notes:
        "Ось режимов отображения. Сейчас base и high-contrast. Позже можно добавить инклюзивные режимы, не ломая light/dark.",
    },
    viewport: {
      values: ["desktop", "tablet", "mobile"],
      default: "desktop",
      attribute: "data-viewport",
      breakpoints: { tabletMin: 768, desktopMin: 1024 },
      status: "draft",
      notes:
        "Брейкпоинты в Figma не были заданы. Черновик: mobile < 768, tablet 768–1023, desktop ≥ 1024. Можно заменить, не меняя typography tokens.",
    },
  },
  collections: {
    base: {
      file: "tokens/base.tokens.json",
      figma: { collection: "Base", hiddenFromPublishing: false },
    },
    role: {
      file: "tokens/role.tokens.json",
      figma: { collection: "Role", hiddenFromPublishing: false },
    },
    component: {
      file: "tokens/components.tokens.json",
      figma: {
        collection: "Component",
        hiddenFromPublishing: true,
        notes:
          "Скрыта от публикации библиотеки, чтобы в проектах не было лишних компонентных переменных.",
      },
    },
  },
  themes: {
    light: {
      base: {
        status: "accepted",
        overrides: [],
        description:
          "Светлая тема, режим base. Соответствует Figma color mode day.",
      },
      "high-contrast": {
        status: "draft",
        overrides: ["tokens/themes/light-high-contrast.tokens.json"],
        description:
          "Черновик высокого контраста на светлой теме, сгенерирован по правилам WCAG 2.",
      },
    },
    dark: {
      base: {
        status: "accepted",
        overrides: ["tokens/themes/dark-base.tokens.json"],
        description:
          "Тёмная тема, режим base. Соответствует Figma color mode night. Слишком контрастный бренд смягчает applyBrand, кроме high contrast.",
      },
      "high-contrast": {
        status: "draft",
        overrides: ["tokens/themes/dark-high-contrast.tokens.json"],
        description:
          "Черновик высокого контраста на тёмной теме. Бренд не приглушается. Тени на одну ступень жёстче, чем в base.",
      },
    },
  },
};

const report = {
  discrepancies,
  dirtyColors,
  highContrast: {
    light: lightHigh._meta,
    dark: darkHigh._meta,
  },
  filledRadius: RADIUS_DERIVED,
  filledNeutralSteps: COLOR_STEPS.filter((s) => !NEUTRAL_VARIABLES[s]),
};

delete lightHigh._meta;
delete darkHigh._meta;

writeJson(join(EXAMPLES, "tokens.json"), manifest);
writeJson(join(EXAMPLES, "tokens/base.tokens.json"), base);
writeJson(join(EXAMPLES, "tokens/role.tokens.json"), role);
writeJson(join(EXAMPLES, "tokens/components.tokens.json"), components);
writeJson(join(EXAMPLES, "tokens/themes/dark-base.tokens.json"), darkBase);
writeJson(
  join(EXAMPLES, "tokens/themes/light-high-contrast.tokens.json"),
  lightHigh,
);
writeJson(
  join(EXAMPLES, "tokens/themes/dark-high-contrast.tokens.json"),
  darkHigh,
);
writeJson(join(EXAMPLES, "tokens/intake-report.json"), report);
console.log(JSON.stringify(report, null, 2));
