"use client";

/**
 * AppShell (t72u): the app frame. Sets the layout style (rounded | sharp) and
 * the density (standard | compact) as local --gl-* variables from the
 * --gd-layout-style-* / --gd-layout-density-* tokens, measures its own width
 * for the breakpoint (768 / 1024 / 1280, ResizeObserver), shows the sidebar
 * inline (expanded on desktop, icon rail on tablet) or as a drawer on phones.
 * Proposals: see packages/spec/rules/layout.rules.md.
 */

import {
  type CSSProperties,
  type ReactNode,
  type RefObject,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Dialog } from "react-aria-components/Dialog";
import { Modal, ModalOverlay } from "react-aria-components/Modal";
import {
  breakpointForWidth,
  DrawerContext,
  LAYOUT_CONTROL_SIZE,
  LAYOUT_TOUCH_CONTROL_SIZE,
  type LayoutBreakpoint,
  LayoutContext,
  type LayoutContextValue,
  type LayoutDensity,
  type LayoutStyle,
  v,
} from "./layout-core";
import { TopBar } from "./top-bar";

const SIZES = ["48", "44", "40", "36", "32", "28"];
const CONTROL_RADIUS = SIZES.flatMap((n) => [
  `--gd-text-field-size-${n}-border-radius`,
  `--gd-text-area-size-${n}-border-radius`,
  `--gd-select-size-${n}-border-radius`,
  `--gd-button-size-${n}-rounded-border-radius`,
]);

/** Local --gl-* variables for one style, density and breakpoint. */
export function layoutVars(
  layoutStyle: LayoutStyle,
  density: LayoutDensity,
  breakpoint: LayoutBreakpoint,
): Record<string, string> {
  const s = (p: string) => v(`style-${layoutStyle}-${p}`);
  const d = (p: string) => v(`density-${density}-${p}`);
  const tier =
    breakpoint === "mobile"
      ? "mobile"
      : breakpoint === "tablet"
        ? "tablet"
        : "desktop";
  const phone = breakpoint === "mobile";
  const vars: Record<string, string> = {
    "--gl-shell-bg": s("shell-background"),
    "--gl-sidebar-bg": s("sidebar-background"),
    "--gl-sidebar-bw": s("sidebar-border-width"),
    "--gl-panel-bg": s("panel-background"),
    // Phones are full-bleed in both styles.
    "--gl-panel-r": phone ? "0px" : s("panel-radius"),
    "--gl-panel-inset": phone ? "0px" : s("panel-inset"),
    "--gl-card-bg": s("card-background"),
    "--gl-card-r": s("card-radius"),
    "--gl-card-bw": s("card-border-width"),
    "--gl-card-bd": s("card-border-color"),
    "--gl-strip-bg": s("card-strip-background"),
    "--gl-inner-r": s("card-inner-radius"),
    "--gl-inner-bw": s("card-inner-border-width"),
    "--gl-nav-r": s("nav-item-radius"),
    "--gl-nav-active-bg": s("nav-item-active-background"),
    "--gl-nav-active-bd": s("nav-item-active-border-color"),
    "--gl-nav-active-shadow": s("nav-item-active-shadow"),
    "--gl-cols": v(`grid-columns-${tier}`),
    "--gl-gutter": d(`gutter-${tier}`),
    "--gl-page-px": d(`page-padding-${tier}`),
    "--gl-card-p": d("card-padding"),
    "--gl-nav-h": phone ? v("touch-target-min") : d("nav-item-height"),
    "--gl-header-gap": d("header-gap"),
    "--gl-sidebar-p": d("sidebar-padding"),
    "--gl-rail-w": d("sidebar-rail-width"),
  };
  if (layoutStyle === "sharp")
    for (const name of CONTROL_RADIUS) vars[name] = s("control-radius");
  return vars;
}

function useShellBreakpoint(
  ref: RefObject<HTMLElement | null>,
  initial: LayoutBreakpoint,
  forced?: LayoutBreakpoint,
): LayoutBreakpoint {
  const [measured, setMeasured] = useState<LayoutBreakpoint>(initial);
  useEffect(() => {
    const el = ref.current;
    if (forced || !el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width;
      if (w) setMeasured(breakpointForWidth(w));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref, forced]);
  return forced ?? measured;
}
export interface AppShellProps {
  /** rounded (inset panel, raised pill) or sharp (flat, full-bleed, 1 px borders). */
  layoutStyle?: LayoutStyle;
  /** standard or compact: gaps, paddings, nav rows and control size (40 / 32). */
  density?: LayoutDensity;
  /** A <Sidebar>: inline from 768 px, an off-canvas drawer below. */
  sidebar?: ReactNode;
  /** Phone top bar. Default: a <TopBar> with the menu button. */
  topBar?: ReactNode;
  /** Primary action pinned full-width at the bottom on phones. */
  mobileAction?: ReactNode;
  children?: ReactNode;
  /** Force a breakpoint (tests, server render hints). Default: measured. */
  breakpoint?: LayoutBreakpoint;
  /** Breakpoint before the first measurement. */
  defaultBreakpoint?: LayoutBreakpoint;
  /** Start with the sidebar collapsed on desktop. */
  defaultSidebarCollapsed?: boolean;
  className?: string;
  style?: CSSProperties;
}

export function AppShell({
  layoutStyle = "rounded",
  density = "standard",
  sidebar,
  topBar,
  mobileAction,
  children,
  breakpoint: forced,
  defaultBreakpoint = "desktop",
  defaultSidebarCollapsed,
  className,
  style,
}: AppShellProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [root, setRoot] = useState<HTMLDivElement | null>(null);
  const breakpoint = useShellBreakpoint(rootRef, defaultBreakpoint, forced);
  const phone = breakpoint === "mobile";
  // The user preference lives per breakpoint tier: rail on tablet, expanded on desktop.
  const [pref, setPref] = useState<boolean | null>(
    defaultSidebarCollapsed ?? null,
  );
  const [drawerOpen, setDrawerOpen] = useState(false);
  const tierRef = useRef(breakpoint);
  useEffect(() => {
    const tier = (b: LayoutBreakpoint) => (b === "wide" ? "desktop" : b);
    if (tier(tierRef.current) !== tier(breakpoint)) {
      setPref(null);
      setDrawerOpen(false);
    }
    tierRef.current = breakpoint;
  }, [breakpoint]);
  const collapsed = phone ? false : (pref ?? breakpoint === "tablet");
  const toggleSidebar = useCallback(
    () => setPref((p) => !(p ?? breakpoint === "tablet")),
    [breakpoint],
  );

  const value = useMemo<LayoutContextValue>(
    () => ({
      layoutStyle,
      density,
      breakpoint,
      controlSize: phone
        ? LAYOUT_TOUCH_CONTROL_SIZE
        : LAYOUT_CONTROL_SIZE[density],
      buttonShape: layoutStyle === "sharp" ? "rounded" : "pill",
      isSidebarCollapsed: collapsed,
      toggleSidebar,
      isDrawerOpen: drawerOpen,
      setDrawerOpen,
    }),
    [
      layoutStyle,
      density,
      breakpoint,
      phone,
      collapsed,
      toggleSidebar,
      drawerOpen,
    ],
  );

  return (
    <LayoutContext.Provider value={value}>
      <div
        ref={(el) => {
          rootRef.current = el;
          setRoot(el);
        }}
        data-layout-style={layoutStyle}
        data-density={density}
        data-breakpoint={breakpoint}
        className={`relative flex h-full min-h-0 w-full overflow-hidden bg-(--gl-shell-bg) text-(--gd-fg-color-default) ${className ?? ""}`}
        style={{
          ...(layoutVars(layoutStyle, density, breakpoint) as CSSProperties),
          ...style,
        }}
      >
        {sidebar && !phone && (
          <aside
            data-collapsed={collapsed || undefined}
            className="flex h-full shrink-0 flex-col overflow-hidden border-e-(length:--gl-sidebar-bw) border-(--gd-layout-divider-color) bg-(--gl-sidebar-bg) transition-[width] duration-(--gd-layout-sidebar-transition-duration) ease-(--gd-layout-sidebar-transition-easing)"
            style={{
              width: collapsed
                ? "var(--gl-rail-w)"
                : "var(--gd-layout-sidebar-width-expanded)",
            }}
          >
            {sidebar}
          </aside>
        )}
        <div className="flex h-full min-w-0 flex-1 flex-col">
          {phone && (topBar ?? <TopBar />)}
          <main className="relative min-h-0 flex-1 overflow-auto rounded-(--gl-panel-r) bg-(--gl-panel-bg) m-(--gl-panel-inset)">
            {children}
          </main>
          {phone && mobileAction && (
            <div className="border-t border-(--gd-layout-divider-color) bg-(--gl-shell-bg) p-(--gl-page-px) [&>*]:w-full">
              {mobileAction}
            </div>
          )}
        </div>
        {sidebar && phone && root && (
          <ModalOverlay
            isOpen={drawerOpen}
            onOpenChange={setDrawerOpen}
            isDismissable
            UNSTABLE_portalContainer={root}
            className="absolute inset-0 z-50 bg-(--gd-layout-drawer-scrim-color) transition-opacity duration-(--gd-layout-drawer-transition-duration) ease-(--gd-layout-drawer-transition-easing) data-entering:opacity-0 data-exiting:opacity-0"
          >
            <Modal className="absolute inset-y-0 start-0 flex w-(--gd-layout-sidebar-width-drawer) max-w-[85%] bg-(--gl-sidebar-bg) shadow-(--gd-layout-drawer-shadow) transition-transform duration-(--gd-layout-drawer-transition-duration) ease-(--gd-layout-drawer-transition-easing) outline-none data-entering:-translate-x-full data-exiting:-translate-x-full">
              <Dialog
                aria-label="Navigation"
                className="flex h-full w-full flex-col outline-none"
              >
                <DrawerContext.Provider value>{sidebar}</DrawerContext.Provider>
              </Dialog>
            </Modal>
          </ModalOverlay>
        )}
      </div>
    </LayoutContext.Provider>
  );
}
