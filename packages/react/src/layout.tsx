"use client";

/**
 * App layout parts (t72u, t73u). Every part also has its own entry point
 * (@goodlam/react/app-shell, /sidebar, /top-bar, /page-header, /card, /grid)
 * so an app imports and pays for only the parts it uses; this barrel
 * re-exports them all. The shared context lives in layout-core.ts.
 */

export { AppShell, type AppShellProps, layoutVars } from "./app-shell";
export { Card, type CardProps } from "./card";
export {
  Container,
  type ContainerProps,
  Grid,
  GridItem,
  type GridItemProps,
  type GridProps,
  type GridSpan,
  LAYOUT_GRID_COLUMNS,
  resolveSpan,
} from "./grid";
export {
  breakpointForWidth,
  LAYOUT_BREAKPOINTS,
  LAYOUT_CONTROL_SIZE,
  LAYOUT_MOBILE_ACTION_SIZE,
  LAYOUT_TOUCH_CONTROL_SIZE,
  type LayoutBreakpoint,
  type LayoutContextValue,
  type LayoutDensity,
  type LayoutStyle,
  useLayout,
} from "./layout-core";
export {
  type Breadcrumb,
  PageHeader,
  type PageHeaderProps,
} from "./page-header";
export {
  Sidebar,
  SidebarItem,
  type SidebarItemProps,
  type SidebarProps,
  SidebarSection,
  type SidebarSectionProps,
} from "./sidebar";
export { TopBar, type TopBarProps } from "./top-bar";
