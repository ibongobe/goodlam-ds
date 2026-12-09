"use client";

/**
 * Layout core (t72u, t73u): types, tokens-mirroring constants, the layout
 * context and useLayout(). Shared by every layout part; no React Aria, no
 * icons. AppShell maps the style and density to --gl-* variables (app-shell.tsx).
 */

import { createContext, useContext } from "react";
import type { ButtonShape, ButtonSize } from "./button";

export type LayoutStyle = "rounded" | "sharp";
export type LayoutDensity = "standard" | "compact";
export type LayoutBreakpoint = "mobile" | "tablet" | "desktop" | "wide";

/** Must equal the layout.breakpoint.* tokens (checked by layout.test.tsx). */
export const LAYOUT_BREAKPOINTS = {
  mobileWide: 640,
  tablet: 768,
  desktop: 1024,
  wide: 1280,
} as const;

/** layout.density.<density>.control-size; phones use the 44 px touch size. */
export const LAYOUT_CONTROL_SIZE: Record<LayoutDensity, ButtonSize> = {
  standard: "40",
  compact: "32",
};
export const LAYOUT_TOUCH_CONTROL_SIZE: ButtonSize = "44";
/** layout.mobile-action.control-size: the pinned primary action on phones. */
export const LAYOUT_MOBILE_ACTION_SIZE: ButtonSize = "48";

export function breakpointForWidth(width: number): LayoutBreakpoint {
  if (width >= LAYOUT_BREAKPOINTS.wide) return "wide";
  if (width >= LAYOUT_BREAKPOINTS.desktop) return "desktop";
  if (width >= LAYOUT_BREAKPOINTS.tablet) return "tablet";
  return "mobile";
}

export interface LayoutContextValue {
  layoutStyle: LayoutStyle;
  density: LayoutDensity;
  breakpoint: LayoutBreakpoint;
  /** Size for Button, TextField, Select, Tabs in headers, filters and cards. */
  controlSize: ButtonSize;
  /** pill in the rounded style, rounded (small radius) in the sharp style. */
  buttonShape: ButtonShape;
  /** Sidebar shown as an icon rail (tablet default, or collapsed by the user). */
  isSidebarCollapsed: boolean;
  toggleSidebar: () => void;
  isDrawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
}

export const LayoutContext = createContext<LayoutContextValue | null>(null);
/** Inside the drawer the sidebar is always expanded and closes on navigation. */
export const DrawerContext = createContext(false);

const FALLBACK: LayoutContextValue = {
  layoutStyle: "rounded",
  density: "standard",
  breakpoint: "desktop",
  controlSize: "40",
  buttonShape: "pill",
  isSidebarCollapsed: false,
  toggleSidebar: () => {},
  isDrawerOpen: false,
  setDrawerOpen: () => {},
};

export function useLayout(): LayoutContextValue {
  return useContext(LayoutContext) ?? FALLBACK;
}

/** A layout token as a CSS variable reference. */
export const v = (path: string) => `var(--gd-layout-${path})`;
