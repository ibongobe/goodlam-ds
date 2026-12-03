/**
 * Runtime brand helpers (user-changeable color).
 *
 * Choice (v0): WCAG 2 contrast ratio. APCA is noted in docs/05 as a later option.
 * CSS-only alternatives (contrast-color(), relative color) are outside the
 * approved browser floor (Chrome 111+ / Safari 16.4+ / Firefox 128+), so the
 * algorithm lives in JS. Generated CSS keeps static fallbacks until this runs.
 */

export const BRAND_VAR = "--gd-brand";
export const BRAND_USED_VAR = "--gd-brand-used";
export const ON_BRAND_VAR = "--gd-on-brand";

/**
 * Proposal: in dark + standard contrast, if brand vs canvas exceeds this
 * WCAG 2 ratio, lower oklch lightness until the ratio equals the cap.
 * High contrast mode does not soften.
 */
export const BRAND_DARK_MAX_CONTRAST_RATIO = 10;

export type Srgb = readonly [number, number, number];

export type OnBrandForeground = "#000000" | "#ffffff";

export type AppearanceMode = "base" | "high-contrast";
export type ContrastLevel = "standard" | "high";

export interface BrandResolveInput {
  brand: string;
  background: string;
  theme: "light" | "dark";
  /** Preferred axis name. high-contrast disables dark-theme brand softening. */
  mode?: AppearanceMode | string;
  /** @deprecated use mode; standard = base, high = high-contrast */
  contrast?: ContrastLevel | string;
}

export function isHighContrastMode(input: {
  mode?: string;
  contrast?: string;
}): boolean {
  return input.mode === "high-contrast" || input.contrast === "high";
}

export interface BrandResolveResult {
  brand: string;
  used: string;
  onBrand: OnBrandForeground;
  softened: boolean;
  contrastRatio: number;
}

const HEX = /^#([\da-f]{3}|[\da-f]{4}|[\da-f]{6}|[\da-f]{8})$/i;
const RATIO_EPS = 0.01;

function channelToLinear(value: number): number {
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

function linearToChannel(value: number): number {
  const clamped = Math.min(1, Math.max(0, value));
  return clamped <= 0.0031308
    ? 12.92 * clamped
    : 1.055 * clamped ** (1 / 2.4) - 0.055;
}

/** WCAG 2 relative luminance for sRGB channels in 0–1. */
export function relativeLuminance(rgb: Srgb): number {
  const [r, g, b] = rgb;
  return (
    0.2126 * channelToLinear(r) +
    0.7152 * channelToLinear(g) +
    0.0722 * channelToLinear(b)
  );
}

/** WCAG 2 contrast ratio, 1–21. */
export function contrastRatio(a: Srgb, b: Srgb): number {
  const l1 = relativeLuminance(a);
  const l2 = relativeLuminance(b);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export function parseColor(input: string): Srgb {
  const trimmed = input.trim();
  const hexMatch = HEX.exec(trimmed);
  if (hexMatch?.[1]) {
    let hex = hexMatch[1];
    if (hex.length === 3 || hex.length === 4) {
      hex = [...hex].map((ch) => `${ch}${ch}`).join("");
    }
    if (hex.length >= 6) {
      const r = Number.parseInt(hex.slice(0, 2), 16) / 255;
      const g = Number.parseInt(hex.slice(2, 4), 16) / 255;
      const b = Number.parseInt(hex.slice(4, 6), 16) / 255;
      return [r, g, b];
    }
  }
  const rgbMatch =
    /^rgba?\(\s*([\d.]+)\s*[,\s]\s*([\d.]+)\s*[,\s]\s*([\d.]+)/i.exec(trimmed);
  if (rgbMatch) {
    const parts = [rgbMatch[1], rgbMatch[2], rgbMatch[3]].map((part) => {
      const n = Number(part);
      return n > 1 ? n / 255 : n;
    });
    const r = parts[0];
    const g = parts[1];
    const b = parts[2];
    if (r !== undefined && g !== undefined && b !== undefined) {
      return [r, g, b];
    }
  }
  throw new Error(`Unsupported color: ${input}`);
}

export function formatHex(rgb: Srgb): string {
  const toByte = (value: number) =>
    Math.round(Math.min(1, Math.max(0, value)) * 255)
      .toString(16)
      .padStart(2, "0");
  return `#${toByte(rgb[0])}${toByte(rgb[1])}${toByte(rgb[2])}`;
}

interface Oklch {
  l: number;
  c: number;
  h: number;
}

function srgbToOklch(rgb: Srgb): Oklch {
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
  return { l: L, c: Math.hypot(a, b2), h: Math.atan2(b2, a) };
}

function oklchToSrgb({ l, c, h }: Oklch): Srgb {
  const a = Math.cos(h) * c;
  const b = Math.sin(h) * c;
  const l_ = l + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = l - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = l - 0.0894841775 * a - 1.291485548 * b;
  const l3 = l_ ** 3;
  const m3 = m_ ** 3;
  const s3 = s_ ** 3;
  const r = +4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3;
  const g = -1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3;
  const bl = -0.0041960863 * l3 - 0.7034186147 * m3 + 1.707614701 * s3;
  return [linearToChannel(r), linearToChannel(g), linearToChannel(bl)];
}

/**
 * Black or white, whichever has the higher WCAG 2 contrast ratio against
 * the fill. On a tie (relative luminance ≈ 0.179) prefer black.
 */
export function onBrandForeground(
  background: Srgb | string,
): OnBrandForeground {
  const rgb =
    typeof background === "string" ? parseColor(background) : background;
  const black = contrastRatio(rgb, [0, 0, 0]);
  const white = contrastRatio(rgb, [1, 1, 1]);
  return black >= white ? "#000000" : "#ffffff";
}

/**
 * If the brand is too contrasty on a dark canvas (ratio above the proposal
 * cap), reduce oklch lightness toward the background until the cap is met.
 * Hue and chroma stay the same, channels clip to sRGB.
 */
export function adjustBrandForDarkBackground(
  brand: Srgb,
  background: Srgb,
  maxRatio: number = BRAND_DARK_MAX_CONTRAST_RATIO,
): Srgb {
  if (contrastRatio(brand, background) <= maxRatio + RATIO_EPS) return brand;
  const start = srgbToOklch(brand);
  const bg = srgbToOklch(background);
  let towardBg = bg.l;
  let towardBrand = start.l;
  let best = brand;
  for (let i = 0; i < 32; i += 1) {
    const midL = (towardBg + towardBrand) / 2;
    const candidate = oklchToSrgb({ l: midL, c: start.c, h: start.h });
    if (contrastRatio(candidate, background) > maxRatio) {
      towardBrand = midL;
    } else {
      towardBg = midL;
      best = candidate;
    }
  }
  return best;
}

export function resolveBrand(input: BrandResolveInput): BrandResolveResult {
  const brandRgb = parseColor(input.brand);
  const backgroundRgb = parseColor(input.background);
  const brand = formatHex(brandRgb);
  const shouldSoften = input.theme === "dark" && !isHighContrastMode(input);
  const usedRgb = shouldSoften
    ? adjustBrandForDarkBackground(brandRgb, backgroundRgb)
    : brandRgb;
  const used = formatHex(usedRgb);
  return {
    brand,
    used,
    onBrand: onBrandForeground(usedRgb),
    softened: used !== brand,
    contrastRatio: contrastRatio(usedRgb, backgroundRgb),
  };
}

export function applyBrand(
  target: { style: { setProperty(name: string, value: string): void } },
  input: BrandResolveInput,
): BrandResolveResult {
  const resolved = resolveBrand(input);
  target.style.setProperty(BRAND_VAR, resolved.brand);
  target.style.setProperty(BRAND_USED_VAR, resolved.used);
  target.style.setProperty(ON_BRAND_VAR, resolved.onBrand);
  return resolved;
}
