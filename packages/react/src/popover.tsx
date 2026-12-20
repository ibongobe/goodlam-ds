"use client";

import type { CSSProperties, ReactNode } from "react";
import { Collection } from "react-aria-components/Collection";
import {
  Dialog as AriaDialog,
  type DialogProps as AriaDialogProps,
} from "react-aria-components/Dialog";
import { Header } from "react-aria-components/Header";
import {
  Menu as AriaMenu,
  type MenuProps as AriaMenuProps,
  MenuSection as AriaMenuSection,
  type MenuSectionProps as AriaMenuSectionProps,
} from "react-aria-components/Menu";
import {
  Popover as AriaPopover,
  type PopoverProps as AriaPopoverProps,
} from "react-aria-components/Popover";
import { ProgressBar } from "react-aria-components/ProgressBar";
import { Separator } from "react-aria-components/Separator";
import { tv } from "tailwind-variants/lite";
import { Button } from "./button";
import { type ListItemSize, ListItemSizeContext } from "./list-size-context";
import { MOTION_REDUCE_SPATIAL } from "./motion";

/**
 * Goodlam Popover (t72u): a floating white panel (RAC Popover). Every visual
 * value is a --gd-popover-* variable generated from popover.* tokens.
 * - Sizes follow the list item size inside (40 / 36 / 32 / 28): padding,
 *   radius (item radius + padding, concentric), min and max width, offset.
 * - Empty (any content, wrap it in PopoverDialog) or a list (PopoverMenu with
 *   PopoverSection groups split by PopoverDivider lines).
 * - Loading: only a centered spinner, no skeleton.
 * - Shadow from tokens (shadow.drop.5); the high contrast themes make it
 *   harder and the border darker.
 * - Motion: enter / exit fade and a short slide away from the trigger, with
 *   the emphasized easing; reduced motion sets the durations to 0.
 */
export const popover = tv({
  slots: {
    root: [
      "box-border flex flex-col outline-none",
      "min-w-(--po-min) max-w-(--po-max) p-(--po-p) rounded-(--po-r)",
      "bg-(--gd-popover-background-color) border-solid border-(length:--gd-popover-border-width) border-(--gd-popover-border-color) shadow-(--gd-popover-shadow)",
      "font-(family-name:--gd-popover-font-family)",
      `transition-[opacity,translate] duration-(--gd-popover-transition-enter-duration) ease-(--gd-popover-transition-easing) ${MOTION_REDUCE_SPATIAL}`,
      "starting:opacity-0 data-exiting:opacity-0 data-exiting:duration-(--gd-popover-transition-exit-duration)",
      "data-[placement=bottom]:starting:-translate-y-(--gd-popover-transition-distance) data-[placement=bottom]:data-exiting:-translate-y-(--gd-popover-transition-distance)",
      "data-[placement=top]:starting:translate-y-(--gd-popover-transition-distance) data-[placement=top]:data-exiting:translate-y-(--gd-popover-transition-distance)",
      "data-[placement=left]:starting:translate-x-(--gd-popover-transition-distance) data-[placement=left]:data-exiting:translate-x-(--gd-popover-transition-distance)",
      "data-[placement=right]:starting:-translate-x-(--gd-popover-transition-distance) data-[placement=right]:data-exiting:-translate-x-(--gd-popover-transition-distance)",
    ],
    loading:
      "flex min-h-(--gd-popover-loading-min-height) flex-1 items-center justify-center",
    spinner:
      "size-(--gd-popover-loading-spinner-size) animate-spin rounded-full motion-reduce:animate-none [background:conic-gradient(#0000,var(--gd-popover-loading-spinner-color))] [mask:radial-gradient(closest-side,#0000_78%,#000_80%)]",
    dialog: "flex min-h-0 flex-1 flex-col overflow-auto outline-none",
    menu: "flex min-h-0 flex-1 flex-col overflow-auto outline-none",
    section: "flex flex-col",
    sectionTitle:
      "px-(--po-ipx) py-(--gd-popover-footer-padding-block) text-(length:--gd-popover-footer-font-size) leading-(--gd-popover-footer-line-height) text-(--gd-popover-footer-foreground-color)",
    divider:
      "my-(--gd-popover-divider-margin-block) h-(length:--gd-popover-divider-width) shrink-0 border-0 bg-(--gd-popover-divider-color)",
    footer:
      "shrink-0 px-(--po-ipx) pt-(--gd-popover-footer-padding-block) pb-[calc(var(--gd-popover-footer-padding-block)-var(--po-p))] mt-(--gd-popover-divider-margin-block) border-t-(length:--gd-popover-divider-width) border-solid border-(--gd-popover-divider-color) text-(length:--gd-popover-footer-font-size) leading-(--gd-popover-footer-line-height) text-(--gd-popover-footer-foreground-color) tabular-nums",
    empty: "p-(--gd-popover-empty-padding)",
  },
});

export type PopoverSize = ListItemSize;

/** Mirrors popover.size.N.offset (px): RAC takes the gap as a number. */
export const POPOVER_OFFSET: Record<PopoverSize, number> = {
  "40": 8,
  "36": 6,
  "32": 4,
  "28": 4,
};
/** Mirrors popover.max-height (size.384, px): RAC caps it further by the space available. */
export const POPOVER_MAX_HEIGHT = 384;

/** Maps a size onto local --po-* properties (values are --gd-popover-size-N-* variables). */
export function popoverVars(size: PopoverSize): CSSProperties {
  const v = (p: string) => `var(--gd-popover-size-${size}-${p})`;
  return {
    "--po-p": v("padding"),
    "--po-r": v("border-radius"),
    "--po-min": v("min-width"),
    "--po-max": v("max-width"),
    "--po-ipx": `var(--gd-list-item-size-${size}-padding-inline)`,
  } as CSSProperties;
}

export interface PopoverProps
  extends Omit<AriaPopoverProps, "className" | "style" | "children"> {
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
  /** Item size inside (40, 36, 32, 28): sets padding, radius, widths and offset. Default 36. */
  size?: PopoverSize;
  /** Loading: only a centered spinner (no skeleton). */
  isLoading?: boolean;
  /** Spinner name for assistive tech. Default "Loading". */
  loadingLabel?: string;
}

export function Popover({
  className,
  style,
  children,
  size = "36",
  isLoading = false,
  loadingLabel = "Loading",
  offset,
  maxHeight,
  ...props
}: PopoverProps) {
  const s = popover();
  return (
    <AriaPopover
      {...props}
      offset={offset ?? POPOVER_OFFSET[size]}
      maxHeight={maxHeight ?? POPOVER_MAX_HEIGHT}
      data-popover=""
      data-size={size}
      data-loading={isLoading || undefined}
      className={s.root({ className })}
      style={{ ...popoverVars(size), ...style }}
    >
      <ListItemSizeContext.Provider value={size}>
        {isLoading ? <PopoverLoading label={loadingLabel} /> : children}
      </ListItemSizeContext.Provider>
    </AriaPopover>
  );
}

/** Loading content: only a centered spinner (RAC ProgressBar) in a named dialog. */
export function PopoverLoading({ label = "Loading" }: { label?: string }) {
  const s = popover();
  return (
    <AriaDialog aria-label={label} className={s.dialog()}>
      <ProgressBar isIndeterminate aria-label={label} className={s.loading()}>
        <span aria-hidden="true" className={s.spinner()} />
      </ProgressBar>
    </AriaDialog>
  );
}

export interface PopoverDialogProps
  extends Omit<AriaDialogProps, "className" | "style"> {
  className?: string;
  style?: CSSProperties;
}

/** Free content in a Popover (the empty popover with a slot): a RAC Dialog. Give it aria-label or a heading. */
export function PopoverDialog({
  className,
  style,
  ...props
}: PopoverDialogProps) {
  return (
    <AriaDialog
      {...props}
      className={popover().dialog({ className })}
      style={style}
    />
  );
}

export interface PopoverMenuProps<T extends object>
  extends Omit<AriaMenuProps<T>, "className" | "style"> {
  className?: string;
  style?: CSSProperties;
}

/** The list popover's menu (RAC Menu): ListItem rows, PopoverSection groups, PopoverDivider lines. */
export function PopoverMenu<T extends object>({
  className,
  style,
  ...props
}: PopoverMenuProps<T>) {
  return (
    <AriaMenu
      {...props}
      className={popover().menu({ className })}
      style={style}
    />
  );
}

export interface PopoverSectionProps<T extends object>
  extends Omit<AriaMenuSectionProps<T>, "className" | "style"> {
  className?: string;
  style?: CSSProperties;
  /** Optional group title (gray, small). Without it give the section aria-label. */
  title?: ReactNode;
}

/** One group of items (up to 5 recommended); split groups with PopoverDivider. */
export function PopoverSection<T extends object>({
  className,
  style,
  title,
  children,
  items,
  dependencies,
  ...props
}: PopoverSectionProps<T>) {
  const s = popover();
  return (
    <AriaMenuSection
      {...props}
      className={s.section({ className })}
      style={style}
    >
      {title != null && <Header className={s.sectionTitle()}>{title}</Header>}
      <Collection items={items} dependencies={dependencies}>
        {children}
      </Collection>
    </AriaMenuSection>
  );
}

/** The line between groups (RAC Separator). Danger items go in the group after one. */
export function PopoverDivider({ className }: { className?: string }) {
  return (
    <Separator
      data-popover-divider=""
      className={popover().divider({ className })}
    />
  );
}

/** Footer line under the list, for example the item count. */
export function PopoverFooter({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div data-popover-footer="" className={popover().footer({ className })}>
      {children}
    </div>
  );
}

/** Empty search or empty list: dashed inset, heading, caption, ghost Clear. */
export function PopoverEmpty({
  className,
  title,
  description = "Try a different query",
  clearLabel = "Clear",
  onClear,
  children,
}: {
  className?: string;
  title?: ReactNode;
  description?: ReactNode;
  clearLabel?: string;
  onClear?: () => void;
  children?: ReactNode;
}) {
  const heading = title ?? children ?? "Nothing found";
  return (
    <div data-popover-empty="" className={popover().empty({ className })}>
      <div className="flex flex-col items-center gap-(--gd-popover-empty-inset-gap) rounded-(--gd-popover-empty-inset-radius) border border-dashed border-(length:--gd-popover-empty-inset-border-width) border-(--gd-popover-empty-inset-border-color) p-(--gd-popover-empty-inset-padding) text-center">
        <p className="font-(--gd-popover-empty-title-font-weight) text-(length:--gd-popover-empty-title-font-size) leading-(--gd-popover-empty-title-line-height) text-(--gd-popover-empty-title-color)">
          {heading}
        </p>
        {description != null && (
          <p className="text-(length:--gd-popover-empty-caption-font-size) leading-(--gd-popover-empty-caption-line-height) text-(--gd-popover-empty-caption-color)">
            {description}
          </p>
        )}
        {onClear && (
          <Button variant="ghost" size="28" onPress={onClear}>
            {clearLabel}
          </Button>
        )}
      </div>
    </div>
  );
}
