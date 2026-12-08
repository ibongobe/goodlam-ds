"use client";

import { type CSSProperties, type ReactNode, useContext } from "react";
import {
  MenuItem as AriaMenuItem,
  type MenuItemProps as AriaMenuItemProps,
} from "react-aria-components/Menu";
import { Text } from "react-aria-components/Text";
import { tv } from "tailwind-variants/lite";
import { CheckboxIndicator, type CheckboxSize } from "./checkbox";
import { Hotkey, HotkeyContext, type HotkeySize } from "./hotkey";
import { type ListItemSize, ListItemSizeContext } from "./list-size-context";

export { type ListItemSize, ListItemSizeContext };

/**
 * Goodlam ListItem (t72u): a menu / dropdown item (RAC MenuItem). Every
 * visual value is a --gd-list-item-* variable generated from list-item.*
 * tokens.
 * - Left to right: checkbox (the Checkbox box) – icon – slot – text (with an
 *   optional gray description line) – slot – Hotkey – chevron-right. Each one
 *   is optional.
 * - States like Button (hover, pressed, focus-visible, disabled) and a danger
 *   variant; no skeleton and no loading (t72u). Hover / keyboard focus show
 *   the light-gray rounded highlight; pressed is darker still.
 * - Sizes 40 / 36 / 32 / 28 (Button / TextField scale, proposal); the
 *   checkbox and Hotkey follow the item size.
 * - Motion: highlight and colors over the motion tokens (standard easing).
 */
export const listItem = tv({
  slots: {
    root: [
      "group/li relative flex w-full min-w-0 cursor-default select-none items-center outline-none",
      "min-h-(--li-h) px-(--li-px) gap-(--li-gap) rounded-(--li-r)",
      "font-(family-name:--gd-list-item-font-family) font-(--gd-list-item-font-weight) text-(length:--li-fs) leading-(--li-lh)",
      "bg-(--gd-list-item-background-color-default)",
      "transition-colors duration-(--gd-list-item-transition-duration) ease-(--gd-list-item-transition-easing)",
      "data-disabled:text-(--gd-list-item-foreground-color-disabled)",
      "data-focus-visible:shadow-[inset_0_0_0_var(--gd-list-item-focus-ring-outer-width)_var(--gd-list-item-focus-ring-outer-color),inset_0_0_0_calc(var(--gd-list-item-focus-ring-outer-width)+var(--gd-list-item-focus-ring-inner-width))_var(--gd-list-item-focus-ring-inner-color)]",
    ],
    layer: [
      "pointer-events-none absolute inset-0 rounded-[inherit] opacity-0",
      "transition-opacity duration-(--gd-list-item-transition-duration) ease-(--gd-list-item-transition-easing)",
      "group-data-hovered/li:opacity-(--gd-list-item-state-layer-opacity-hover) group-data-focused/li:opacity-(--gd-list-item-state-layer-opacity-hover)",
      "group-data-pressed/li:opacity-(--gd-list-item-state-layer-opacity-pressed)",
      "group-data-disabled/li:opacity-0",
    ],
    icon: "relative flex shrink-0 size-(--li-icon) group-data-disabled/li:text-(--gd-list-item-foreground-color-disabled) *:size-full",
    slot: "relative flex shrink-0 items-center [&_svg]:size-(--li-icon)",
    text: "relative flex min-w-0 flex-1 flex-col",
    label: "truncate",
    description:
      "text-(length:--li-dfs) leading-(--li-dlh) text-(--gd-list-item-description-color-default) group-data-disabled/li:text-(--gd-list-item-foreground-color-disabled)",
    chevron:
      "relative shrink-0 size-(--li-icon) text-(--gd-list-item-chevron-color-default) group-data-disabled/li:text-(--gd-list-item-foreground-color-disabled)",
  },
  variants: {
    variant: {
      // Colors live only in the variants: two text-* / bg-* utilities on one
      // element would be ordered by Tailwind, not by the variant.
      default: {
        root: "text-(--gd-list-item-foreground-color-default)",
        layer: "bg-(--gd-list-item-state-layer-color)",
        icon: "text-(--gd-list-item-icon-color-default)",
      },
      danger: {
        root: "text-(--gd-list-item-danger-foreground-color-default)",
        layer: "bg-(--gd-list-item-danger-state-layer-color)",
        icon: "text-(--gd-list-item-danger-foreground-color-default)",
      },
    },
    twoLine: { true: { root: "py-(--li-py)" } },
  },
});

export type ListItemVariant = "default" | "danger";

const HOTKEY: Record<ListItemSize, HotkeySize> = {
  "40": "24",
  "36": "22",
  "32": "20",
  "28": "18",
};
const CHECKBOX: Record<ListItemSize, CheckboxSize> = {
  "40": "15",
  "36": "13",
  "32": "13",
  "28": "11",
};

/** Maps a size onto local --li-* properties (values are --gd-list-item-size-N-* variables). */
export function listItemVars(size: ListItemSize): CSSProperties {
  const v = (p: string) => `var(--gd-list-item-size-${size}-${p})`;
  return {
    "--li-h": v("min-height"),
    "--li-px": v("padding-inline"),
    "--li-py": v("padding-block"),
    "--li-gap": v("gap"),
    "--li-icon": v("icon-size"),
    "--li-fs": v("font-size"),
    "--li-lh": v("line-height"),
    "--li-dfs": v("description-font-size"),
    "--li-dlh": v("description-line-height"),
    "--li-r": v("border-radius"),
  } as CSSProperties;
}

const CHEVRON = (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M9 6l6 6l-6 6" />
  </svg>
);

export interface ListItemProps
  extends Omit<AriaMenuItemProps, "className" | "style" | "children"> {
  className?: string;
  style?: CSSProperties;
  /** Item text. */
  children: ReactNode;
  /** Gray line under the text. */
  description?: ReactNode;
  /** Leading icon (decorative). */
  icon?: ReactNode;
  /** Slot before the text: any node (an Avatar, a Badge…). */
  slotBefore?: ReactNode;
  /** Slot after the text: any node. */
  slotAfter?: ReactNode;
  /** Shortcut keys shown as a Hotkey, for example ["⌘", "K"]. */
  hotkey?: string[];
  /** Trailing chevron-right (shown on its own when the item opens a submenu). */
  hasChevron?: boolean;
  /** Checkbox box at the start. Default: shown when the menu allows several selected items. */
  hasCheckbox?: boolean;
  /** default or danger (red text, icon and highlight). Default default. */
  variant?: ListItemVariant;
  /** 40, 36, 32 or 28. Default 36; inside a Popover the popover size applies (it wins). */
  size?: ListItemSize;
}

export function ListItem({
  className,
  style,
  children,
  description,
  icon,
  slotBefore,
  slotAfter,
  hotkey,
  hasChevron,
  hasCheckbox,
  variant = "default",
  size = "36",
  textValue,
  ...props
}: ListItemProps) {
  const ctxSize = useContext(ListItemSizeContext);
  const sz = ctxSize ?? size;
  const s = listItem({ variant, twoLine: description != null });
  return (
    <AriaMenuItem
      {...props}
      textValue={
        textValue ?? (typeof children === "string" ? children : undefined)
      }
      data-list-item=""
      data-variant={variant}
      data-size={sz}
      className={s.root({ className })}
      style={{ ...listItemVars(sz), ...style }}
    >
      {({ isSelected, isDisabled, selectionMode, hasSubmenu }) => (
        <HotkeyContext.Provider value={{ size: HOTKEY[sz], isDisabled }}>
          <span aria-hidden="true" className={s.layer()} />
          {(hasCheckbox ?? selectionMode === "multiple") && (
            <CheckboxIndicator
              size={CHECKBOX[sz]}
              isSelected={isSelected}
              isDisabled={isDisabled}
              className="relative"
            />
          )}
          {icon != null && (
            <span aria-hidden="true" className={s.icon()}>
              {icon}
            </span>
          )}
          {slotBefore != null && (
            <span data-slot="before" className={s.slot()}>
              {slotBefore}
            </span>
          )}
          <span className={s.text()}>
            <Text slot="label" className={s.label()}>
              {children}
            </Text>
            {description != null && (
              <Text slot="description" className={s.description()}>
                {description}
              </Text>
            )}
          </span>
          {slotAfter != null && (
            <span data-slot="after" className={s.slot()}>
              {slotAfter}
            </span>
          )}
          {hotkey != null && hotkey.length > 0 && (
            <Hotkey keys={hotkey} className="relative" />
          )}
          {(hasChevron || hasSubmenu) && (
            <span aria-hidden="true" className={s.chevron()}>
              {CHEVRON}
            </span>
          )}
        </HotkeyContext.Provider>
      )}
    </AriaMenuItem>
  );
}
