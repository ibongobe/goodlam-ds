import antiSlop from "@goodlam/spec/examples/anti-slop.json";
import rules from "@goodlam/spec/examples/rules.json";
import base from "@goodlam/spec/examples/tokens/base.tokens.json";
import report from "@goodlam/spec/examples/tokens/intake-report.json";
import role from "@goodlam/spec/examples/tokens/role.tokens.json";
import typographyTokens from "@goodlam/spec/examples/tokens/typography.tokens.json";
import manifest from "@goodlam/spec/examples/tokens.json";

export type GoodlamExt = {
  source?: string;
  filled?: boolean;
  filledBecause?: string;
  questionable?: boolean;
  questionableReasons?: string[];
  discrepancy?: boolean;
  boardOverlay?: string;
  viewport?: Record<string, string>;
  status?: string;
  unit?: string;
  exception?: boolean;
  generated?: boolean;
  generatedBecause?: string;
};

export type TokenLike = {
  $type?: string;
  $value: unknown;
  $description?: string;
  $extensions?: { "com.goodlam"?: GoodlamExt };
};

export const HUES = [
  "neutral",
  "aqua",
  "green",
  "yellow",
  "orange",
  "red",
  "violet",
  "blue",
] as const;

export type HueName = (typeof HUES)[number];

export function extOf(token: TokenLike | undefined): GoodlamExt {
  return token?.$extensions?.["com.goodlam"] ?? {};
}

export function colorHex(token: TokenLike): string {
  const value = token.$value as { hex?: string };
  return String(value.hex ?? "").toLowerCase();
}

export function colorAlpha(token: TokenLike): number {
  const value = token.$value as { alpha?: number };
  return typeof value.alpha === "number" ? value.alpha : 1;
}

export function dimensionPx(token: TokenLike): number | null {
  if (typeof token.$value === "string") {
    const match = /^\{size\.(\d+)\}$/.exec(token.$value);
    if (match?.[1]) return Number(match[1]);
  }
  if (
    token.$value &&
    typeof token.$value === "object" &&
    "value" in token.$value
  ) {
    const rec = token.$value as { value: number; unit: string };
    if (rec.unit === "px") return rec.value;
  }
  return null;
}

function channelToLinear(value: number): number {
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  return [
    Number.parseInt(h.slice(0, 2), 16) / 255,
    Number.parseInt(h.slice(2, 4), 16) / 255,
    Number.parseInt(h.slice(4, 6), 16) / 255,
  ];
}

export function contrastRatio(a: string, b: string): number {
  const lum = (hex: string) => {
    const [r, g, bl] = hexToRgb(hex).map(channelToLinear) as [
      number,
      number,
      number,
    ];
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const l1 = lum(a);
  const l2 = lum(b);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export function formatRatio(ratio: number): string {
  return `${ratio.toFixed(2)}:1`;
}

export function hueSteps(hue: HueName): Array<{
  step: string;
  token: TokenLike;
  hex: string;
  ext: GoodlamExt;
}> {
  const group = (base as { color: Record<string, Record<string, TokenLike>> })
    .color[hue];
  return Object.entries(group)
    .map(([step, token]) => ({
      step,
      token,
      hex: colorHex(token),
      ext: extOf(token),
    }))
    .sort((a, b) => Number(a.step) - Number(b.step));
}

export function sizeTokens(): Array<{
  name: string;
  px: number;
  ext: GoodlamExt;
}> {
  const size = (base as { size: Record<string, TokenLike> }).size;
  return Object.entries(size)
    .map(([name, token]) => ({
      name,
      px: dimensionPx(token) ?? 0,
      ext: extOf(token),
    }))
    .sort((a, b) => a.px - b.px);
}

export function radiusTokens(): Array<{
  name: string;
  px: number | null;
  ext: GoodlamExt;
  cssVar: string;
}> {
  const radius = (base as { radius: Record<string, TokenLike> }).radius;
  return Object.entries(radius)
    .filter(([name]) => name !== "corner-shape")
    .map(([name, token]) => ({
      name,
      px: dimensionPx(token),
      ext: extOf(token),
      cssVar: `--gd-radius-${name}`,
    }))
    .sort((a, b) => (a.px ?? 0) - (b.px ?? 0));
}

export function opacityTokens(): Array<{
  name: string;
  alpha: number;
  cssVar: string;
  ext: GoodlamExt;
}> {
  const opacity = (base as { opacity: Record<string, TokenLike> }).opacity;
  return Object.entries(opacity)
    .map(([name, token]) => ({
      name,
      alpha: colorAlpha(token),
      cssVar: `--gd-opacity-${name}`,
      ext: extOf(token),
    }))
    .sort((a, b) => a.alpha - b.alpha);
}

export function shadowTokens(): Array<{ name: string; cssVar: string }> {
  const shadow = base as {
    shadow: {
      drop: Record<string, TokenLike>;
      inner: Record<string, TokenLike>;
    };
  };
  const drop = Object.keys(shadow.shadow.drop)
    .sort((a, b) => Number(a) - Number(b))
    .map((name) => ({
      name: `drop.${name}`,
      cssVar: `--gd-shadow-drop-${name}`,
    }));
  const inner = Object.keys(shadow.shadow.inner).map((name) => ({
    name: `inner.${name}`,
    cssVar: `--gd-shadow-inner-${name}`,
  }));
  return [...drop, ...inner];
}

export const TYPE_ROLES = [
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
] as const;

export const TYPE_WEIGHTS = [
  "light",
  "regular",
  "medium",
  "semibold",
  "bold",
] as const;

function aliasToSize(ref: string | undefined): string {
  if (!ref) return "—";
  return ref.replace("{", "").replace("}", "");
}

export function typographyRoles(): Array<{
  role: string;
  tracking: number;
  viewport: {
    desktop: { size: string; lineHeight: string; gap: string };
    tablet: { size: string; lineHeight: string; gap: string };
    mobile: { size: string; lineHeight: string; gap: string };
  };
}> {
  const typography = (
    typographyTokens as {
      typography: {
        size: Record<string, TokenLike>;
        "line-height": Record<string, TokenLike>;
        gap: Record<string, TokenLike>;
      };
    }
  ).typography;
  const tracking = (
    typographyTokens as { "letter-spacing": Record<string, TokenLike> }
  )["letter-spacing"];
  return TYPE_ROLES.map((name) => {
    const sizeVp = extOf(typography.size[name]).viewport ?? {};
    const lhVp = extOf(typography["line-height"][name]).viewport ?? {};
    const gapVp = extOf(typography.gap[name]).viewport ?? {};
    const pack = (vp: "desktop" | "tablet" | "mobile") => ({
      size: aliasToSize(sizeVp[vp] ?? typography.size[name]?.$value),
      lineHeight: aliasToSize(
        lhVp[vp] ?? typography["line-height"][name]?.$value,
      ),
      gap: aliasToSize(gapVp[vp] ?? typography.gap[name]?.$value),
    });
    return {
      role: name,
      tracking: Number(tracking[name]?.$value ?? 0),
      viewport: {
        desktop: pack("desktop"),
        tablet: pack("tablet"),
        mobile: pack("mobile"),
      },
    };
  });
}

export function pairingRules() {
  return (
    rules as {
      rules: Array<{
        id: string;
        kind?: string;
        summary: string;
        pairing?: {
          from: string;
          to: string;
          toWeight?: string;
          roles?: string[];
        };
        spacing?: {
          token?: string;
          between?: string[];
          viewport?: Record<string, string>;
        };
      }>;
    }
  ).rules.filter(
    (item) =>
      item.kind === "typography-pairing" || item.kind === "typography-spacing",
  );
}

export function borderWidthTokens(): Array<{
  name: string;
  px: number | null;
  ext: GoodlamExt;
  cssVar: string;
}> {
  const group = (base as { "border-width"?: Record<string, TokenLike> })[
    "border-width"
  ];
  if (!group) return [];
  return Object.entries(group)
    .map(([name, token]) => ({
      name,
      px: dimensionPx(token),
      ext: extOf(token),
      cssVar: `--gd-border-width-${name}`,
    }))
    .sort((a, b) => (a.px ?? 0) - (b.px ?? 0));
}

export function breakpointTokens(): Array<{
  name: string;
  px: number | null;
  ext: GoodlamExt;
  cssVar: string;
}> {
  const group = (base as { breakpoint?: Record<string, TokenLike> }).breakpoint;
  if (!group) return [];
  const order = ["sm", "md", "lg", "xl", "2xl"];
  return Object.entries(group)
    .map(([name, token]) => ({
      name,
      px: dimensionPx(token),
      ext: extOf(token),
      cssVar: `--gd-breakpoint-${name}`,
    }))
    .sort((a, b) => {
      const ia = order.indexOf(a.name);
      const ib = order.indexOf(b.name);
      if (ia !== -1 && ib !== -1) return ia - ib;
      return (a.px ?? 0) - (b.px ?? 0);
    });
}

export const intakeReport = report as {
  discrepancies: Array<{ token: string; variable: string; board: string }>;
  dirtyColors: Array<{ token: string; hex: string; reasons: string[] }>;
  highContrast: Record<string, Record<string, unknown>>;
  filledRadius: number[];
  filledNeutralSteps: number[];
};

export const tokensManifest = manifest as {
  axes?: {
    mode?: { values: string[]; future?: string[]; notes?: string };
    viewport?: {
      breakpoints?: Record<string, number>;
      adaptive?: {
        mobileMax?: number;
        tabletMin?: number;
        tabletMax?: number;
        desktopMin?: number;
      };
      status?: string;
      notes?: string;
    };
  };
  themes: Record<
    string,
    Record<string, { status?: string; description?: string }>
  >;
};

export type AntiSlopRule = {
  id: string;
  status: string;
  severity: string;
  summary: string;
  appliesTo?: string[];
  notes?: string;
};

export function antiSlopRules(): AntiSlopRule[] {
  return (antiSlop as { rules: AntiSlopRule[] }).rules;
}

export { antiSlop, base, role, rules };
