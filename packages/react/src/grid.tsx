"use client";

/** Container, Grid and GridItem (t72u): 4 / 8 / 12 columns, max content 1536 (accepted, t73u). */

import type { ReactNode } from "react";
import { type LayoutBreakpoint, useLayout, v } from "./layout-core";

export interface ContainerProps {
  /** wide: up to 1536 px (dashboards). narrow: up to 1024 px (forms, reading). full: no limit (kanban). */
  width?: "wide" | "narrow" | "full";
  children?: ReactNode;
  className?: string;
}

export function Container({
  width = "wide",
  children,
  className,
}: ContainerProps) {
  const max =
    width === "full"
      ? "none"
      : width === "narrow"
        ? v("container-narrow")
        : v("container-max-width");
  return (
    <div
      className={`mx-auto w-full p-(--gl-page-px) ${className ?? ""}`}
      style={{ maxWidth: max }}
    >
      {children}
    </div>
  );
}

export type GridSpan = number | Partial<Record<LayoutBreakpoint, number>>;

const ORDER: LayoutBreakpoint[] = ["mobile", "tablet", "desktop", "wide"];
/** layout.grid.columns.* (mobile 4, tablet 8, desktop and wide 12). */
export const LAYOUT_GRID_COLUMNS: Record<LayoutBreakpoint, number> = {
  mobile: 4,
  tablet: 8,
  desktop: 12,
  wide: 12,
};

/** Span of a GridItem at a breakpoint: the closest smaller breakpoint wins. */
export function resolveSpan(
  span: GridSpan | undefined,
  breakpoint: LayoutBreakpoint,
): number | undefined {
  if (span === undefined || typeof span === "number") return span;
  for (let i = ORDER.indexOf(breakpoint); i >= 0; i--) {
    const n = span[ORDER[i] as LayoutBreakpoint];
    if (n !== undefined) return n;
  }
  return undefined;
}

export interface GridProps {
  children?: ReactNode;
  className?: string;
}

/** 4 / 8 / 12 columns with the density gutter of the breakpoint. */
export function Grid({ children, className }: GridProps) {
  return (
    <div
      className={`grid gap-(--gl-gutter) ${className ?? ""}`}
      style={{ gridTemplateColumns: "repeat(var(--gl-cols), minmax(0, 1fr))" }}
    >
      {children}
    </div>
  );
}

export interface GridItemProps {
  /** Columns to span; an object per breakpoint. Default: the full row. */
  span?: GridSpan;
  children?: ReactNode;
  className?: string;
}

export function GridItem({ span, children, className }: GridItemProps) {
  const { breakpoint } = useLayout();
  const raw = resolveSpan(span, breakpoint);
  const n = raw ? Math.min(raw, LAYOUT_GRID_COLUMNS[breakpoint]) : undefined;
  return (
    <div
      className={`min-w-0 ${className ?? ""}`}
      style={{ gridColumn: n ? `span ${n} / span ${n}` : "1 / -1" }}
    >
      {children}
    </div>
  );
}
