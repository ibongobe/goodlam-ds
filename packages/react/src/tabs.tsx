"use client";

import {
  type CSSProperties,
  createContext,
  type ReactNode,
  type RefAttributes,
  useContext,
} from "react";
import { SelectionIndicator } from "react-aria-components/SelectionIndicator";
import {
  Tab as AriaTab,
  TabList as AriaTabList,
  type TabListProps as AriaTabListProps,
  TabPanel as AriaTabPanel,
  type TabPanelProps as AriaTabPanelProps,
  type TabProps as AriaTabProps,
  Tabs as AriaTabs,
  type TabsProps as AriaTabsProps,
} from "react-aria-components/Tabs";
import { tv } from "tailwind-variants/lite";
import { Badge } from "./badge";

/**
 * Goodlam Tabs (t74u): React Aria Tabs in two variants.
 * - underline: text tabs on a 1 px track; a 2 px indicator under the selected tab.
 * - pills: rounded pills; unselected tabs are gray (the secondary Button fill),
 *   the selected tab is dark (the accent Button fill).
 * A tab has the Button properties: sizes 48–28 (tabs.size.N alias button.size.N),
 * an optional icon and an optional count Badge. The indicator (line or dark
 * pill) is a RAC SelectionIndicator: it slides to the new tab with
 * tabs.indicator.transition.* (base duration, emphasized easing); reduced
 * motion makes it instant. TabList takes a right slot for an overflow control
 * (for example a "More" Button opening a ListPopover). Every value is a --gd-*
 * variable from tabs.* tokens; inline --t-* properties carry the size.
 */
export const tabs = tv({
  slots: {
    root: "flex min-w-0 flex-col",
    bar: "flex min-w-0 items-center gap-(--gd-tabs-slot-gap)",
    list: "flex min-w-0 items-center gap-(--t-list-gap)",
    tab: [
      "group relative flex h-(--t-h) shrink-0 cursor-pointer items-center justify-center whitespace-nowrap px-(--t-px) outline-none",
      "font-(family-name:--gd-tabs-font-family) font-(--gd-tabs-font-weight) text-(length:--t-fs) leading-(--t-lh) text-(--t-fg)",
      "transition-[color,background-color] duration-(--gd-tabs-transition-duration) ease-(--gd-tabs-transition-easing)",
      "data-focus-visible:shadow-[0_0_0_var(--gd-tabs-focus-ring-inner-width)_var(--gd-tabs-focus-ring-inner-color),0_0_0_calc(var(--gd-tabs-focus-ring-inner-width)+var(--gd-tabs-focus-ring-outer-width))_var(--gd-tabs-focus-ring-outer-color)]",
      "data-disabled:cursor-default",
    ],
    indicator:
      "absolute left-0 transition-[translate,width] duration-(--gd-tabs-indicator-transition-duration) ease-(--gd-tabs-indicator-transition-easing) motion-reduce:transition-none",
    layer:
      "absolute inset-0 rounded-[inherit] bg-(--gd-tabs-state-layer-color) opacity-0 transition-opacity duration-(--gd-tabs-transition-duration) ease-(--gd-tabs-transition-easing) group-data-hovered:opacity-(--gd-tabs-state-layer-opacity-hover) group-data-pressed:opacity-(--gd-tabs-state-layer-opacity-pressed) group-data-disabled:opacity-0",
    content: "relative inline-flex items-center gap-(--t-gap)",
    label: "px-(--t-lpx)",
    icon: "flex shrink-0 size-(--t-icon) *:size-full",
    slot: "ms-auto flex shrink-0 items-center",
    panel:
      "outline-none data-focus-visible:shadow-[0_0_0_var(--gd-tabs-focus-ring-outer-width)_var(--gd-tabs-focus-ring-outer-color)]",
  },
  variants: {
    variant: {
      underline: {
        bar: "border-b-(length:--gd-tabs-underline-track-width) border-solid border-(--gd-tabs-underline-track-color)",
        tab: [
          "-mb-(--gd-tabs-underline-track-width) rounded-sm",
          "[--t-fg:var(--gd-tabs-underline-foreground-color-default)] data-hovered:[--t-fg:var(--gd-tabs-underline-foreground-color-hover)] data-selected:[--t-fg:var(--gd-tabs-underline-foreground-color-selected)] data-disabled:[--t-fg:var(--gd-tabs-foreground-color-disabled)]",
        ],
        indicator:
          "bottom-0 w-full h-(--gd-tabs-underline-indicator-width) bg-(--gd-tabs-underline-indicator-color)",
        layer: "hidden",
      },
      pills: {
        tab: [
          "rounded-(--gd-tabs-pills-border-radius) bg-(--gd-tabs-pills-background-color-default) data-disabled:bg-(--gd-tabs-pills-background-color-disabled)",
          "[--t-fg:var(--gd-tabs-pills-foreground-color-default)] data-selected:[--t-fg:var(--gd-tabs-pills-foreground-color-selected)] data-disabled:[--t-fg:var(--gd-tabs-foreground-color-disabled)]",
          "data-selected:[--gd-badge-neutral-filled-background:var(--gd-tabs-pills-count-background-color-selected)] data-selected:[--gd-badge-neutral-filled-foreground:var(--gd-tabs-pills-count-foreground-color-selected)]",
        ],
        indicator:
          "top-0 size-full rounded-[inherit] bg-(--gd-tabs-pills-background-color-selected)",
      },
    },
  },
});

export type TabsVariant = "underline" | "pills";
export type TabsSize = "48" | "44" | "40" | "36" | "32" | "28";

type Vars = Record<`--t-${string}`, string>;
/** Maps a variant and size onto local --t-* properties (values are tabs.* variables). */
export function tabsVars(variant: TabsVariant, size: TabsSize): Vars {
  const s = (p: string) => `var(--gd-tabs-size-${size}-${p})`;
  const line = variant === "underline";
  return {
    "--t-h": s("height"),
    "--t-px": line ? "0px" : s("padding-inline"),
    "--t-lpx": line ? "0px" : s("label-padding-inline"),
    "--t-gap": line ? s("label-padding-inline") : s("gap"),
    "--t-icon": s("icon-size"),
    "--t-fs": s("font-size"),
    "--t-lh": s("line-height"),
    "--t-list-gap": `var(--gd-tabs-${variant}-size-${size}-gap)`,
  };
}

/** Count Badge size for a tab size: 20 for 48–40, 16 for 36–28. */
export const TABS_COUNT_SIZE: Record<TabsSize, "16" | "20"> = {
  "48": "20",
  "44": "20",
  "40": "20",
  "36": "16",
  "32": "16",
  "28": "16",
};

const TabsStyle = createContext<{ variant: TabsVariant; size: TabsSize }>({
  variant: "underline",
  size: "40",
});

export interface TabsProps extends Omit<AriaTabsProps, "className" | "style"> {
  className?: string;
  style?: CSSProperties;
  /** underline (default) or pills (gray tabs, the selected one dark). */
  variant?: TabsVariant;
  /** Height in px, the Button sizes: 48, 44, 40, 36, 32 or 28. Default 40. */
  size?: TabsSize;
}

export function Tabs({
  variant = "underline",
  size = "40",
  className,
  style,
  children,
  ...props
}: TabsProps & RefAttributes<HTMLDivElement>) {
  return (
    <TabsStyle.Provider value={{ variant, size }}>
      <AriaTabs
        {...props}
        data-variant={variant}
        data-size={size}
        className={tabs().root({ className })}
        style={{ ...tabsVars(variant, size), ...style }}
      >
        {children}
      </AriaTabs>
    </TabsStyle.Provider>
  );
}

export interface TabListProps<T extends object>
  extends Omit<AriaTabListProps<T>, "className" | "style"> {
  className?: string;
  style?: CSSProperties;
  /** Right slot after the tabs, for an overflow control ("More" opening a ListPopover). Not part of the tablist. */
  slotAfter?: ReactNode;
}

export function TabList<T extends object>({
  className,
  style,
  slotAfter,
  ...props
}: TabListProps<T> & RefAttributes<HTMLDivElement>) {
  const { variant } = useContext(TabsStyle);
  const t = tabs({ variant });
  return (
    <div className={t.bar({ className })} style={style} data-tabs-bar="">
      <AriaTabList {...props} className={t.list()} />
      {slotAfter != null && <div className={t.slot()}>{slotAfter}</div>}
    </div>
  );
}

export interface TabProps
  extends Omit<AriaTabProps, "className" | "style" | "children"> {
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
  /** Icon before the label, sized by tabs.size.N.icon.size. */
  icon?: ReactNode;
  /** Count Badge after the label (neutral; light on the selected pill). */
  count?: ReactNode;
}

export function Tab({
  className,
  style,
  children,
  icon,
  count,
  ...props
}: TabProps & RefAttributes<HTMLDivElement>) {
  const { variant, size } = useContext(TabsStyle);
  const t = tabs({ variant });
  return (
    <AriaTab {...props} className={t.tab({ className })} style={style}>
      <SelectionIndicator data-indicator="" className={t.indicator()} />
      <span aria-hidden className={t.layer()} />
      <span className={t.content()}>
        {icon != null && (
          <span aria-hidden className={t.icon()}>
            {icon}
          </span>
        )}
        {children != null && <span className={t.label()}>{children}</span>}
        {count != null && (
          <Badge size={TABS_COUNT_SIZE[size]} bullet={false} data-count="">
            {count}
          </Badge>
        )}
      </span>
    </AriaTab>
  );
}

export interface TabPanelProps extends Omit<AriaTabPanelProps, "className"> {
  className?: string;
}

export function TabPanel({
  className,
  ...props
}: TabPanelProps & RefAttributes<HTMLDivElement>) {
  return <AriaTabPanel {...props} className={tabs().panel({ className })} />;
}
