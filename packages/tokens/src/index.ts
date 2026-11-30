export const tokensPackage = "@goodlam/tokens" as const;

export type {
  BrandResolveInput,
  BrandResolveResult,
  OnBrandForeground,
  Srgb,
} from "./contrast";
export {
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
  relativeLuminance,
  resolveBrand,
} from "./contrast";
