"use client";

import { type CSSProperties, createContext, useContext } from "react";
import { tv } from "tailwind-variants/lite";

/**
 * Goodlam Hotkey (t72u): light-gray keycap plates with gray text, one plate
 * per key ("⌘", "K"). Sizes 24 / 22 / 20 / 18 match the list item sizes
 * 40 / 36 / 32 / 28; inside a ListItem the item size applies. Every visual
 * value is a --gd-hotkey-* variable generated from hotkey.* tokens. Colors
 * change with the item state over the motion tokens (standard easing).
 */
export const hotkey = tv({
  slots: {
    // border / shadow / padding resets: typography plugins style every kbd.
    root: "inline-flex shrink-0 items-center border-0 bg-transparent p-0 shadow-none font-(family-name:--gd-hotkey-font-family) font-(--gd-hotkey-font-weight)",
    key: [
      "inline-flex items-center justify-center border-0 py-0 shadow-none bg-(--gd-hotkey-background-color-default) text-(--gd-hotkey-foreground-color-default) leading-none",
      "transition-colors duration-(--gd-hotkey-transition-duration) ease-(--gd-hotkey-transition-easing)",
      "group-data-disabled/hk:bg-(--gd-hotkey-background-color-disabled) group-data-disabled/hk:text-(--gd-hotkey-foreground-color-disabled)",
    ],
  },
  variants: {
    size: {
      "24": {
        root: "gap-(--gd-hotkey-size-24-gap)",
        key: "h-(--gd-hotkey-size-24-height) min-w-(--gd-hotkey-size-24-min-width) px-(--gd-hotkey-size-24-padding-inline) rounded-(--gd-hotkey-size-24-border-radius) text-(length:--gd-hotkey-size-24-font-size)",
      },
      "22": {
        root: "gap-(--gd-hotkey-size-22-gap)",
        key: "h-(--gd-hotkey-size-22-height) min-w-(--gd-hotkey-size-22-min-width) px-(--gd-hotkey-size-22-padding-inline) rounded-(--gd-hotkey-size-22-border-radius) text-(length:--gd-hotkey-size-22-font-size)",
      },
      "20": {
        root: "gap-(--gd-hotkey-size-20-gap)",
        key: "h-(--gd-hotkey-size-20-height) min-w-(--gd-hotkey-size-20-min-width) px-(--gd-hotkey-size-20-padding-inline) rounded-(--gd-hotkey-size-20-border-radius) text-(length:--gd-hotkey-size-20-font-size)",
      },
      "18": {
        root: "gap-(--gd-hotkey-size-18-gap)",
        key: "h-(--gd-hotkey-size-18-height) min-w-(--gd-hotkey-size-18-min-width) px-(--gd-hotkey-size-18-padding-inline) rounded-(--gd-hotkey-size-18-border-radius) text-(length:--gd-hotkey-size-18-font-size)",
      },
    },
  },
});

export type HotkeySize = "24" | "22" | "20" | "18";

/** Set by ListItem so a Hotkey inside matches the item size and state. */
export const HotkeyContext = createContext<{
  size: HotkeySize;
  isDisabled?: boolean;
} | null>(null);

/** Words screen readers say for the modifier symbols. */
const SPOKEN: Record<string, string> = {
  "⌘": "Command",
  "⌥": "Option",
  "⇧": "Shift",
  "⌃": "Control",
  "↵": "Enter",
  "⌫": "Backspace",
  "⎋": "Escape",
};

export interface HotkeyProps {
  /** Keys of one shortcut, one plate each: ["⌘", "K"] or "⌘K" split by the caller. */
  keys: string[];
  /** Plate height: 24, 22, 20 or 18. Default 22; inside a ListItem the item size applies (it wins). */
  size?: HotkeySize;
  /** Disabled colors (set by a disabled ListItem). */
  isDisabled?: boolean;
  className?: string;
  style?: CSSProperties;
}

export function Hotkey({
  keys,
  size = "22",
  isDisabled,
  className,
  style,
}: HotkeyProps) {
  const ctx = useContext(HotkeyContext);
  const s = hotkey({ size: ctx?.size ?? size });
  const disabled = isDisabled ?? ctx?.isDisabled ?? false;
  const spoken = keys.map((k) => SPOKEN[k] ?? k).join(" ");
  return (
    <kbd
      data-hotkey=""
      data-disabled={disabled || undefined}
      className={`group/hk ${s.root({ className })}`}
      style={style}
    >
      <span className="sr-only">{spoken}</span>
      <span aria-hidden="true" className="contents">
        {keys.map((k, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: keys of a shortcut can repeat and never reorder.
          <kbd key={i} className={s.key()}>
            {k}
          </kbd>
        ))}
      </span>
    </kbd>
  );
}
