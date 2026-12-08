"use client";

/**
 * App layout parts (t72u): AppShell, Sidebar (+ SidebarSection, SidebarItem),
 * TopBar, PageHeader, Card, Container, Grid (+ GridItem) and useLayout().
 *
 * The layout style (rounded | sharp) and the density (standard | compact) are
 * layout-level settings, not separate components: AppShell maps them to the
 * --gd-layout-style-<style>-* and --gd-layout-density-<density>-* tokens as
 * local --gl-* variables, and every part below reads only those variables.
 * Descendants get the matching control size from useLayout().controlSize.
 *
 * Responsive behaviour follows packages/spec/rules/layout.rules.md (all
 * proposals): breakpoints = the layout.breakpoint.* tokens measured on the
 * AppShell width (ResizeObserver), so an app pane or a docs preview behaves
 * like a viewport of that width.
 *   mobile  < 768: sidebar = off-canvas drawer, top bar, 4 columns, 44 px targets
 *   tablet  768+  : sidebar = icon rail, 8 columns
 *   desktop 1024+ : sidebar expanded (user can collapse), 12 columns
 *   wide    1280+ : as desktop; GridItem may set a wide span
 * High contrast and dark come from the theme (data-mode / data-theme on the root).
 */

import {
  type CSSProperties,
  createContext,
  type ReactNode,
  type RefObject,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { Dialog } from "react-aria-components/Dialog";
import { Modal, ModalOverlay } from "react-aria-components/Modal";
import { Badge } from "./badge";
import { Button, type ButtonShape, type ButtonSize } from "./button";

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

const LayoutContext = createContext<LayoutContextValue | null>(null);
/** Inside the drawer the sidebar is always expanded and closes on navigation. */
const DrawerContext = createContext(false);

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

const v = (path: string) => `var(--gd-layout-${path})`;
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

const ICON = "size-[18px] shrink-0";
function Svg({ d }: { d: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={ICON}
    >
      <path d={d} />
    </svg>
  );
}
const PANEL_ICON = "M4 5h16v14H4zM9 5v14";
const MENU_ICON = "M4 7h16M4 12h16M4 17h16";
const CLOSE_ICON = "M6 6l12 12M18 6L6 18";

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

function useSidebarMode() {
  const layout = useLayout();
  const inDrawer = useContext(DrawerContext);
  return {
    ...layout,
    inDrawer,
    collapsed: inDrawer ? false : layout.isSidebarCollapsed,
  };
}

export interface SidebarProps {
  /** Logo and name, or a workspace switcher. Hidden in the icon rail. */
  header?: ReactNode;
  /** Logo mark shown in the icon rail instead of the header. */
  headerCollapsed?: ReactNode;
  /** Search field (a TextField with a ⌘K Hotkey). Hidden in the rail; ⌘K still works. */
  search?: ReactNode;
  /** SidebarSection elements. */
  children?: ReactNode;
  /** Pinned at the bottom: Settings, Help, the account. */
  footer?: ReactNode;
  "aria-label"?: string;
}

export function Sidebar({
  header,
  headerCollapsed,
  search,
  children,
  footer,
  "aria-label": ariaLabel = "Main navigation",
}: SidebarProps) {
  const { collapsed, inDrawer, toggleSidebar, setDrawerOpen } =
    useSidebarMode();
  return (
    <div
      data-collapsed={collapsed || undefined}
      className="flex h-full min-h-0 w-full flex-col gap-3 p-(--gl-sidebar-p)"
    >
      <div
        className={`flex min-h-10 items-center gap-2 ${collapsed ? "flex-col" : ""}`}
      >
        {collapsed ? (
          headerCollapsed
        ) : (
          <div className="min-w-0 flex-1">{header}</div>
        )}
        <Button
          variant="ghost"
          size="36"
          iconBefore={<Svg d={inDrawer ? CLOSE_ICON : PANEL_ICON} />}
          aria-label={
            inDrawer
              ? "Close navigation"
              : collapsed
                ? "Expand sidebar"
                : "Collapse sidebar"
          }
          aria-expanded={inDrawer ? undefined : !collapsed}
          onPress={() => (inDrawer ? setDrawerOpen(false) : toggleSidebar())}
        />
      </div>
      {!collapsed && search}
      <nav
        aria-label={ariaLabel}
        className="-mx-1 flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-1"
      >
        {children}
      </nav>
      {footer && (
        <ul className="flex flex-col gap-0.5 border-t border-(--gd-layout-divider-color) pt-3">
          {footer}
        </ul>
      )}
    </div>
  );
}

export interface SidebarSectionProps {
  /** Small uppercase caption, for example MAIN MENU. */
  title?: string;
  children?: ReactNode;
}

export function SidebarSection({ title, children }: SidebarSectionProps) {
  const { collapsed } = useSidebarMode();
  const id = useId();
  return (
    <div className="flex flex-col gap-1">
      {title && (
        <div
          id={id}
          className={
            collapsed
              ? "sr-only"
              : "px-2.5 font-medium tracking-[0.06em] text-(--gd-layout-caption-color) uppercase text-(length:--gd-layout-caption-font-size) leading-(--gd-layout-caption-line-height)"
          }
        >
          {title}
        </div>
      )}
      {collapsed && title && (
        <hr className="mx-2 border-(--gd-layout-divider-color)" />
      )}
      <ul
        aria-labelledby={title ? id : undefined}
        className="flex flex-col gap-0.5"
      >
        {children}
      </ul>
    </div>
  );
}

export interface SidebarItemProps {
  icon?: ReactNode;
  /** Visible label; in the rail it becomes the accessible name. */
  children: ReactNode;
  /** Optional count on the right (a filled neutral Badge). */
  count?: number;
  isActive?: boolean;
  href?: string;
  onPress?: () => void;
}

export function SidebarItem({
  icon,
  children,
  count,
  isActive,
  href,
  onPress,
}: SidebarItemProps) {
  const { collapsed, inDrawer, setDrawerOpen } = useSidebarMode();
  const label = typeof children === "string" ? children : undefined;
  const cls = `group/item relative isolate flex h-(--gl-nav-h) w-full items-center gap-2.5 rounded-(--gl-nav-r) border text-sm outline-none transition-[color,background-color,border-color,box-shadow] duration-(--gd-motion-duration-fast) ease-(--gd-motion-easing-standard) before:absolute before:inset-0 before:-z-10 before:rounded-[inherit] before:bg-(--gd-fg-color-default) before:opacity-0 hover:before:opacity-(--gd-state-layer-opacity-hover) focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-(--gd-fg-color-default) ${
    collapsed ? "justify-center px-0" : "px-2.5"
  } ${
    isActive
      ? "border-(--gl-nav-active-bd) bg-(--gl-nav-active-bg) font-medium text-(--gd-fg-color-default) shadow-(--gl-nav-active-shadow) before:hidden"
      : "border-transparent text-(--gd-fg-color-secondary) hover:text-(--gd-fg-color-default)"
  }`;
  const content = (
    <>
      {icon && (
        <span
          aria-hidden="true"
          className="grid size-5 shrink-0 place-items-center [&>svg]:size-[18px]"
        >
          {icon}
        </span>
      )}
      <span
        className={collapsed ? "sr-only" : "min-w-0 flex-1 truncate text-start"}
      >
        {children}
        {collapsed && count != null ? `, ${count}` : null}
      </span>
      {count != null && !collapsed && (
        <Badge size="20" variant="neutral" appearance="filled" bullet={false}>
          {count}
        </Badge>
      )}
    </>
  );
  const press = () => {
    onPress?.();
    if (inDrawer) setDrawerOpen(false);
  };
  return (
    <li>
      {href ? (
        <a
          href={href}
          aria-current={isActive ? "page" : undefined}
          title={collapsed ? label : undefined}
          className={cls}
          onClick={press}
        >
          {content}
        </a>
      ) : (
        <button
          type="button"
          aria-current={isActive ? "page" : undefined}
          title={collapsed ? label : undefined}
          className={cls}
          onClick={press}
        >
          {content}
        </button>
      )}
    </li>
  );
}

export interface TopBarProps {
  /** Title of the screen; truncated. */
  title?: ReactNode;
  /** Replaces the menu button, for example a back button on a detail screen. */
  start?: ReactNode;
  /** At most two icon actions. */
  end?: ReactNode;
}

/** Phone top bar: menu (or back), title, up to two actions. 56 px high. */
export function TopBar({ title, start, end }: TopBarProps) {
  const { isDrawerOpen, setDrawerOpen } = useLayout();
  return (
    <header className="flex h-(--gd-layout-top-bar-height) shrink-0 items-center gap-1 border-b border-(--gd-layout-divider-color) bg-(--gl-shell-bg) px-2">
      {start ?? (
        <Button
          variant="ghost"
          size={LAYOUT_TOUCH_CONTROL_SIZE}
          iconBefore={<Svg d={MENU_ICON} />}
          aria-label="Open navigation"
          aria-expanded={isDrawerOpen}
          onPress={() => setDrawerOpen(true)}
        />
      )}
      <div className="min-w-0 flex-1 truncate px-1 text-base font-semibold">
        {title}
      </div>
      {end && <div className="flex shrink-0 items-center">{end}</div>}
    </header>
  );
}

export interface Breadcrumb {
  label: string;
  href?: string;
}

export interface PageHeaderProps {
  title: ReactNode;
  breadcrumbs?: Breadcrumb[];
  /** Status badges next to the title. */
  badges?: ReactNode;
  /** Meta line under the title (owner avatar, updated time). */
  meta?: ReactNode;
  /** Secondary actions from 1024 px. */
  actions?: ReactNode;
  /** What replaces `actions` below 1024 px, usually one overflow menu button. */
  compactActions?: ReactNode;
  /** The primary action from 768 px; on phones pass it to AppShell mobileAction. */
  primaryAction?: ReactNode;
}

export function PageHeader({
  title,
  breadcrumbs,
  badges,
  meta,
  actions,
  compactActions,
  primaryAction,
}: PageHeaderProps) {
  const { breakpoint } = useLayout();
  const wide = breakpoint === "desktop" || breakpoint === "wide";
  return (
    <header className="flex flex-col gap-2 pb-(--gl-header-gap)">
      {/* Phones: the top bar back button replaces the breadcrumbs (small link targets). */}
      {breadcrumbs && breadcrumbs.length > 0 && breakpoint !== "mobile" && (
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1.5 text-sm text-(--gd-fg-color-secondary)">
            {breadcrumbs.map((b, i) => {
              const last = i === breadcrumbs.length - 1;
              return (
                <li
                  key={`${b.label}${b.href ?? ""}`}
                  className="flex items-center gap-1.5"
                >
                  {last || !b.href ? (
                    <span
                      aria-current={last ? "page" : undefined}
                      className={last ? "text-(--gd-fg-color-default)" : ""}
                    >
                      {b.label}
                    </span>
                  ) : (
                    <a
                      href={b.href}
                      className="inline-flex min-h-6 items-center hover:text-(--gd-fg-color-default)"
                    >
                      {b.label}
                    </a>
                  )}
                  {!last && (
                    <span
                      aria-hidden="true"
                      className="text-(--gd-fg-color-muted)"
                    >
                      /
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
        </nav>
      )}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
          <h1 className="min-w-0 truncate font-semibold text-(length:--gd-layout-title-font-size) leading-(--gd-layout-title-line-height)">
            {title}
          </h1>
          {badges}
        </div>
        {(actions || compactActions || primaryAction) && (
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {wide ? actions : compactActions}
            {breakpoint !== "mobile" && primaryAction}
          </div>
        )}
      </div>
      {meta && (
        <div className="flex flex-wrap items-center gap-2 text-sm text-(--gd-fg-color-secondary)">
          {meta}
        </div>
      )}
    </header>
  );
}

export interface CardProps {
  title?: ReactNode;
  icon?: ReactNode;
  /** Right side of the card header (a menu button, a link, a Tabs switch). */
  actions?: ReactNode;
  /** default: one surface. strip: a header strip with a nested inner card (KPI). */
  variant?: "default" | "strip";
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
  /** Section element with an accessible name from the title. */
  "aria-label"?: string;
}

export function Card({
  title,
  icon,
  actions,
  variant = "default",
  children,
  className,
  style,
  "aria-label": ariaLabel,
}: CardProps) {
  const id = useId();
  const header = (title || actions) && (
    <div className="flex min-h-6 items-center gap-2">
      {icon && (
        <span
          aria-hidden="true"
          className="grid size-5 place-items-center text-(--gd-fg-color-secondary) [&>svg]:size-4"
        >
          {icon}
        </span>
      )}
      {title && (
        <h2
          id={id}
          className={`min-w-0 flex-1 truncate text-sm ${variant === "strip" ? "text-(--gd-fg-color-secondary)" : "font-semibold"}`}
        >
          {title}
        </h2>
      )}
      {actions && (
        <div className="ms-auto flex items-center gap-1">{actions}</div>
      )}
    </div>
  );
  const labelled = ariaLabel
    ? { "aria-label": ariaLabel }
    : title
      ? { "aria-labelledby": id }
      : {};
  if (variant === "strip")
    return (
      <section
        {...labelled}
        className={`flex min-w-0 flex-col gap-1 rounded-(--gl-card-r) border-(length:--gl-card-bw) border-(--gl-card-bd) bg-(--gl-strip-bg) p-1 ${className ?? ""}`}
        style={style}
      >
        {header && <div className="px-2 py-1">{header}</div>}
        <div className="flex min-w-0 flex-1 flex-col gap-2 rounded-(--gl-inner-r) border-(length:--gl-inner-bw) border-(--gl-card-bd) bg-(--gl-card-bg) p-(--gl-card-p)">
          {children}
        </div>
      </section>
    );
  return (
    <section
      {...labelled}
      className={`flex min-w-0 flex-col gap-3 rounded-(--gl-card-r) border-(length:--gl-card-bw) border-(--gl-card-bd) bg-(--gl-card-bg) p-(--gl-card-p) ${className ?? ""}`}
      style={style}
    >
      {header}
      {children}
    </section>
  );
}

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
