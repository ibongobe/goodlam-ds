"use client";

/**
 * Sidebar, SidebarSection, SidebarItem (t72u, t73u): expanded (224), icon rail
 * (64 / 56) or the drawer content on phones. In the rail the search is an icon
 * button (t73u, proposal) that expands the sidebar and focuses the search.
 */

import {
  type ReactNode,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { Badge } from "./badge";
import { Button } from "./button";
import {
  ICON_LAYOUT_SIDEBAR_COLLAPSE,
  ICON_LAYOUT_SIDEBAR_EXPAND,
  ICON_SEARCH,
  ICON_X,
} from "./icons";
import { DrawerContext, useLayout } from "./layout-core";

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
  /** Search field (a TextField with a ⌘K Hotkey). In the rail it becomes a Search icon button that expands the sidebar and focuses the field. */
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
  const searchRef = useRef<HTMLDivElement>(null);
  const [wantSearch, setWantSearch] = useState(false);
  // The rail search icon expands the sidebar, then moves focus into the search field.
  useEffect(() => {
    if (!wantSearch || collapsed) return;
    searchRef.current?.querySelector("input")?.focus();
    setWantSearch(false);
  }, [wantSearch, collapsed]);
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
          iconBefore={
            inDrawer
              ? ICON_X
              : collapsed
                ? ICON_LAYOUT_SIDEBAR_EXPAND
                : ICON_LAYOUT_SIDEBAR_COLLAPSE
          }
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
      {!collapsed && search && <div ref={searchRef}>{search}</div>}
      {collapsed && search && (
        <Button
          variant="ghost"
          size="36"
          iconBefore={ICON_SEARCH}
          aria-label="Search"
          className="self-center"
          onPress={() => {
            setWantSearch(true);
            toggleSidebar();
          }}
        />
      )}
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
