"use client";

import type { CSSProperties, ReactNode } from "react";
import { tv } from "tailwind-variants/lite";
import { ICON_CHEVRON_DOWN } from "./icons";
import type { PopoverSize } from "./popover";
import type { LabelPlacement, TextFieldSize } from "./text-field";

/**
 * Shared trigger visuals of Select and Multiselect (t73u). Every visual value
 * is a --gd-select-* variable; select.* tokens alias text-field.* wherever the
 * TextField has the value, so the two read as one family.
 * - Figma reference: node 113-1598 (Multiselect, size 48): icon, value text
 *   (truncated, comma-separated), count Badge 4 px after the text, chevron
 *   20 px at the end, end padding 8 px.
 * - The trigger is a RAC Button: hover shows the state layer, focus or an open
 *   popover turns the stroke to the focus color, the chevron turns 180° on
 *   open (select.chevron.transition.*: base duration, emphasized easing).
 */
export const selectField = tv({
  slots: {
    root: [
      "group/sel flex w-full flex-col gap-(--gd-select-gap)",
      "font-(family-name:--gd-select-font-family) font-(--gd-select-font-weight)",
    ],
    label: "",
    field: [
      "group/field relative flex w-full items-center h-(--sel-h) ps-(--sel-px) pe-(--sel-pe) gap-(--gd-select-content-gap)",
      "rounded-(--sel-r) bg-(--gd-select-background-color-default) cursor-default text-start outline-none",
      "[--sel-bd:var(--gd-select-border-color-default)] shadow-[0_0_0_var(--gd-select-border-width)_var(--sel-bd)]",
      "transition-shadow duration-(--gd-select-transition-duration) ease-(--gd-select-transition-easing)",
      "data-focused:[--sel-bd:var(--gd-select-border-color-focus)] aria-expanded:[--sel-bd:var(--gd-select-border-color-focus)]",
      "group-data-invalid/sel:[--sel-bd:var(--gd-select-danger-border-color)]",
      "data-disabled:bg-(--gd-select-background-color-disabled) data-disabled:shadow-none",
    ],
    layer: [
      "pointer-events-none absolute inset-0 rounded-[inherit] bg-(--gd-select-state-layer-color) opacity-0",
      "transition-opacity duration-(--gd-select-transition-duration) ease-(--gd-select-transition-easing)",
      "group-data-hovered/field:opacity-(--gd-select-state-layer-opacity-hover) group-data-disabled/field:opacity-0",
    ],
    icon: "relative flex shrink-0 size-(--sel-icon) text-(--gd-select-icon-color) group-data-disabled/field:text-(--gd-select-foreground-color-disabled) *:size-full",
    slot: "relative flex shrink-0 items-center text-(--gd-select-icon-color) group-data-disabled/field:text-(--gd-select-foreground-color-disabled) [&_svg]:size-(--sel-icon)",
    value: [
      "relative flex min-w-0 flex-1 items-center gap-(--gd-select-value-gap) px-(--sel-ipx)",
      "text-(length:--sel-fs) leading-(--sel-lh)",
    ],
    text: [
      "min-w-0 truncate text-(--gd-select-value-color)",
      "data-placeholder:text-(--gd-select-placeholder-color)",
      "group-data-disabled/field:text-(--gd-select-foreground-color-disabled)",
    ],
    count:
      "relative shrink-0 [--gd-badge-size-20-height:var(--sel-ch)] [--gd-badge-size-20-padding-inline:var(--sel-cpx)] [--gd-badge-size-20-font-size:var(--sel-cfs)] [--gd-badge-size-20-line-height:var(--sel-clh)] [--gd-badge-font-weight:var(--gd-select-count-font-weight)] [--gd-badge-radius:var(--gd-select-count-border-radius)] [--gd-badge-neutral-filled-background:var(--gd-select-count-background-color)] [--gd-badge-neutral-filled-foreground:var(--gd-select-count-foreground-color)] min-w-(--sel-ch) justify-center",
    chevron: [
      "relative flex shrink-0 size-(--sel-chev) text-(--gd-select-chevron-color-default) group-data-disabled/field:text-(--gd-select-chevron-color-disabled) *:size-full",
      "transition-[rotate] duration-(--gd-select-chevron-transition-duration) ease-(--gd-select-chevron-transition-easing) group-aria-expanded/field:rotate-180",
    ],
    spinner:
      "relative shrink-0 size-(--sel-chev) animate-spin rounded-full motion-reduce:animate-none [background:conic-gradient(#0000,var(--gd-select-spinner-color))] [mask:radial-gradient(closest-side,#0000_78%,#000_80%)]",
    helper:
      "w-fit text-(length:--gd-select-helper-font-size) leading-(--gd-select-helper-line-height) text-(--gd-select-helper-color) group-data-invalid/sel:text-(--gd-select-danger-helper-color)",
    popover: "",
  },
  variants: {
    labelPlacement: {
      top: {},
      "inline-end": {
        root: "flex-row flex-wrap items-center",
        field: "order-1 min-w-0 flex-1",
        label: "order-2",
        helper: "order-3 basis-full",
      },
    },
    hideLabel: { true: { label: "sr-only" } },
    skeleton: {
      true: {
        label:
          "*:rounded-(--gd-select-skeleton-radius) *:bg-(--gd-select-background-color-skeleton) *:text-transparent",
        helper:
          "rounded-(--gd-select-skeleton-radius) bg-(--gd-select-background-color-skeleton) text-transparent group-data-invalid/sel:text-transparent",
        field:
          "bg-(--gd-select-background-color-skeleton) data-disabled:bg-(--gd-select-background-color-skeleton) *:opacity-0",
      },
    },
  },
});

export type SelectSize = TextFieldSize;

/** Field size → item / popover size (proposal): 48 and 44 → 40, 40 and 36 → 36, 32 → 32, 28 → 28. */
export const SELECT_POPOVER_SIZE: Record<SelectSize, PopoverSize> = {
  "48": "40",
  "44": "40",
  "40": "36",
  "36": "36",
  "32": "32",
  "28": "28",
};

/** Maps a size onto local --sel-* properties (values are --gd-select-size-N-* variables). */
export function selectVars(size: SelectSize): CSSProperties {
  const v = (p: string) => `var(--gd-select-size-${size}-${p})`;
  return {
    "--sel-h": v("height"),
    "--sel-px": v("padding-inline"),
    "--sel-pe": v("padding-inline-end"),
    "--sel-ipx": v("input-padding-inline"),
    "--sel-icon": v("icon-size"),
    "--sel-chev": v("chevron-size"),
    "--sel-r": v("border-radius"),
    "--sel-fs": v("font-size"),
    "--sel-lh": v("line-height"),
    "--sel-ch": v("count-height"),
    "--sel-cpx": v("count-padding-inline"),
    "--sel-cfs": v("count-font-size"),
    "--sel-clh": v("count-line-height"),
  } as CSSProperties;
}

/** The popover follows the trigger: at least as wide, at most the wider of the trigger and the popover max width. */
export function selectPopoverStyle(size: PopoverSize): CSSProperties {
  return {
    "--po-min": "var(--trigger-width)",
    "--po-max": `max(var(--trigger-width), var(--gd-popover-size-${size}-max-width))`,
  } as CSSProperties;
}

/** The Select chevron: Tabler chevron-down (Figma icon/chevron-down, 163-6730), t76u. */
export const SELECT_CHEVRON = ICON_CHEVRON_DOWN;

/** Shared props of Select and Multiselect (the TextField set, t73u). */
export interface SelectFieldProps {
  className?: string;
  style?: CSSProperties;
  /** Visible label (the Goodlam Label). Without it pass aria-label. */
  label?: ReactNode;
  /** Label above the field, or inline at the end of the field row. Default top. */
  labelPlacement?: LabelPlacement;
  /** One gray line under the label. */
  labelDescription?: ReactNode;
  /** Hide the label visually and keep it for assistive tech. */
  isLabelHidden?: boolean;
  /** Text shown while nothing is selected. */
  placeholder?: string;
  /** Helper text under the field. */
  description?: ReactNode;
  /** Error text shown instead of the helper while isInvalid. */
  errorMessage?: ReactNode;
  /** Leading icon (decorative). */
  iconBefore?: ReactNode;
  /** Slot before the value: any node. */
  slotBefore?: ReactNode;
  /** Slot after the value, before the chevron: any node. */
  slotAfter?: ReactNode;
  /** Loading: a spinner takes the chevron place; the popover shows its loading spinner. */
  isPending?: boolean;
  /** Placeholder while surrounding content loads. Not interactive, hidden from assistive tech. */
  isSkeleton?: boolean;
  isDisabled?: boolean;
  isInvalid?: boolean;
  /** 48, 44, 40, 36, 32 or 28, like TextField. Default 40. */
  size?: SelectSize;
}

/** Inner parts of the trigger in the fixed order: layer, icon, slot before, value (+ count), slot after, chevron or spinner. */
export function SelectFieldParts({
  iconBefore,
  slotBefore,
  slotAfter,
  isPending,
  value,
}: {
  iconBefore?: ReactNode;
  slotBefore?: ReactNode;
  slotAfter?: ReactNode;
  isPending?: boolean;
  value: ReactNode;
}) {
  const s = selectField();
  return (
    <>
      <span aria-hidden="true" className={s.layer()} />
      {iconBefore != null && (
        <span aria-hidden="true" className={s.icon()}>
          {iconBefore}
        </span>
      )}
      {slotBefore != null && (
        <span data-slot="before" className={s.slot()}>
          {slotBefore}
        </span>
      )}
      <span className={s.value()}>{value}</span>
      {slotAfter != null && (
        <span data-slot="after" className={s.slot()}>
          {slotAfter}
        </span>
      )}
      {isPending ? (
        <span aria-hidden="true" data-spinner="" className={s.spinner()} />
      ) : (
        <span aria-hidden="true" data-chevron="" className={s.chevron()}>
          {SELECT_CHEVRON}
        </span>
      )}
    </>
  );
}
