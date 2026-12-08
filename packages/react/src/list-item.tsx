"use client";

import { type CSSProperties, type ReactNode, useContext } from "react";
import {
  MenuItem as AriaMenuItem,
  type MenuItemProps as AriaMenuItemProps,
} from "react-aria-components/Menu";
import {
  ListItemContent,
  type ListItemVariant,
  listItem,
  listItemVars,
} from "./list-item-parts";
import { type ListItemSize, ListItemSizeContext } from "./list-size-context";

export {
  type ListItemSize,
  ListItemSizeContext,
  type ListItemVariant,
  listItem,
  listItemVars,
};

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
        <ListItemContent
          description={description}
          icon={icon}
          slotBefore={slotBefore}
          slotAfter={slotAfter}
          hotkey={hotkey}
          hasChevron={hasChevron || hasSubmenu}
          hasCheckbox={hasCheckbox ?? selectionMode === "multiple"}
          variant={variant}
          size={sz}
          isSelected={isSelected}
          isDisabled={isDisabled}
        >
          {children}
        </ListItemContent>
      )}
    </AriaMenuItem>
  );
}
