"use client";

import {
  type CSSProperties,
  createContext,
  type ReactNode,
  useContext,
} from "react";
import {
  Checkbox as AriaCheckbox,
  CheckboxGroup as AriaCheckboxGroup,
  type CheckboxGroupProps as AriaCheckboxGroupProps,
  type CheckboxProps as AriaCheckboxProps,
} from "react-aria-components/CheckboxGroup";
import { tv } from "tailwind-variants/lite";
import { Label } from "./label";

/**
 * Goodlam Checkbox and CheckboxGroup (t62u). Every visual value is a
 * --gd-checkbox-* variable generated from checkbox.* tokens.
 * - States like Button: hover / pressed state layer, pressed shrink,
 *   focus-visible double ring, disabled; plus checked, indeterminate, invalid.
 * - Unselected stroke = the TextField stroke; high contrast: darker, 1.5 px (t70u).
 * - Size follows the text: 11 | 13 | 15 (control 14 / 16 / 18).
 * - Motion: colors with the standard easing; the check mark draws
 *   (stroke-dashoffset) with the emphasized easing. Reduced motion → 0 ms.
 * - The check / minus marks stay custom (animated stroke, not Tabler). Their
 *   stroke is checkbox.mark.stroke-width (2 px) at every size (t74u). The svg
 *   viewBox is 16 and the svg is sized by checkbox.size.N.mark, so the stroke
 *   is converted to viewBox units: 16 × stroke ÷ mark size.
 */
export const checkbox = tv({
  slots: {
    root: [
      "group inline-flex w-fit cursor-pointer items-start font-(family-name:--gd-checkbox-font-family) outline-none",
      "data-disabled:cursor-default",
      // Touch hit area (t73u, proposal): a 44 px pseudo-element on coarse pointers; the visual size does not change.
      "pointer-coarse:relative pointer-coarse:before:absolute pointer-coarse:before:h-(--gd-checkbox-touch-target-size) pointer-coarse:before:content-['']",
    ],
    control: [
      "relative inline-flex shrink-0 items-center justify-center overflow-hidden border-solid border-(length:--gd-checkbox-border-width)",
      "border-(--gd-checkbox-unchecked-border) bg-(--gd-checkbox-unchecked-background) text-(--gd-checkbox-checked-mark)",
      "transition-[background-color,border-color,box-shadow,scale] duration-(--gd-checkbox-transition-duration) ease-(--gd-checkbox-transition-easing)",
      "group-data-pressed:scale-(--gd-checkbox-pressed-scale)",
      "group-data-selected:border-(--gd-checkbox-checked-background) group-data-selected:bg-(--gd-checkbox-checked-background)",
      "group-data-indeterminate:border-(--gd-checkbox-checked-background) group-data-indeterminate:bg-(--gd-checkbox-checked-background)",
      "group-data-invalid:border-(--gd-checkbox-invalid-border)",
      "group-data-invalid:group-data-selected:border-(--gd-checkbox-invalid-checked-background) group-data-invalid:group-data-selected:bg-(--gd-checkbox-invalid-checked-background)",
      "group-data-invalid:group-data-indeterminate:border-(--gd-checkbox-invalid-checked-background) group-data-invalid:group-data-indeterminate:bg-(--gd-checkbox-invalid-checked-background)",
      "group-data-disabled:border-(--gd-checkbox-disabled-border) group-data-disabled:bg-(--gd-checkbox-disabled-background) group-data-disabled:text-(--gd-checkbox-disabled-mark)",
      "group-data-disabled:group-data-selected:border-(--gd-checkbox-disabled-checked-background) group-data-disabled:group-data-selected:bg-(--gd-checkbox-disabled-checked-background)",
      "group-data-disabled:group-data-indeterminate:border-(--gd-checkbox-disabled-checked-background) group-data-disabled:group-data-indeterminate:bg-(--gd-checkbox-disabled-checked-background)",
      "group-data-focus-visible:shadow-[0_0_0_var(--gd-checkbox-focus-ring-inner-width)_var(--gd-checkbox-focus-ring-inner-color),0_0_0_calc(var(--gd-checkbox-focus-ring-inner-width)+var(--gd-checkbox-focus-ring-outer-width))_var(--gd-checkbox-focus-ring-outer-color)]",
    ],
    layer: [
      "pointer-events-none absolute inset-0 bg-(--gd-checkbox-unchecked-hover-background) opacity-0",
      "transition-[opacity,background-color] duration-(--gd-checkbox-transition-duration) ease-(--gd-checkbox-transition-easing)",
      "group-data-hovered:opacity-100 group-data-pressed:bg-(--gd-checkbox-unchecked-pressed-background) group-data-pressed:opacity-100",
      "group-data-selected:bg-(--gd-checkbox-checked-state-layer) group-data-selected:group-data-pressed:bg-(--gd-checkbox-checked-state-layer) group-data-selected:group-data-hovered:opacity-(--gd-checkbox-state-layer-opacity-hover) group-data-selected:group-data-pressed:opacity-(--gd-checkbox-state-layer-opacity-pressed)",
      "group-data-indeterminate:bg-(--gd-checkbox-checked-state-layer) group-data-indeterminate:group-data-pressed:bg-(--gd-checkbox-checked-state-layer) group-data-indeterminate:group-data-hovered:opacity-(--gd-checkbox-state-layer-opacity-hover) group-data-indeterminate:group-data-pressed:opacity-(--gd-checkbox-state-layer-opacity-pressed)",
      "group-data-disabled:opacity-0",
    ],
    mark: [
      "relative fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-dasharray:24] [stroke-dashoffset:24]",
      "transition-[stroke-dashoffset] duration-(--gd-checkbox-mark-duration) ease-(--gd-checkbox-mark-easing)",
      "group-data-selected:[stroke-dashoffset:0] group-data-indeterminate:[stroke-dashoffset:0]",
    ],
    text: [
      "text-(--gd-checkbox-label-color-default) font-(--gd-checkbox-label-font-weight) group-data-disabled:text-(--gd-checkbox-label-color-disabled)",
      "transition-colors duration-(--gd-checkbox-transition-duration) ease-(--gd-checkbox-transition-easing)",
    ],
    group:
      "flex flex-col gap-(--gd-checkbox-group-gap) font-(family-name:--gd-checkbox-font-family)",
    items: "flex flex-col gap-(--gd-checkbox-group-gap)",
  },
  variants: {
    size: {
      "11": {
        root: [
          "gap-(--gd-checkbox-size-11-gap)",
          "pointer-coarse:before:top-[calc(var(--gd-checkbox-size-11-line-height)/2-var(--gd-checkbox-touch-target-size)/2)]",
          "pointer-coarse:before:start-[calc((var(--gd-checkbox-size-11-control)-var(--gd-checkbox-touch-target-size))/2)]",
        ],
        control:
          "mt-[calc((var(--gd-checkbox-size-11-line-height)-var(--gd-checkbox-size-11-control))/2)] size-(--gd-checkbox-size-11-control) rounded-(--gd-checkbox-size-11-radius)",
        mark: "size-(--gd-checkbox-size-11-mark) [stroke-width:calc(16*var(--gd-checkbox-mark-stroke-width)/var(--gd-checkbox-size-11-mark))]",
        text: "text-(length:--gd-checkbox-size-11-font-size) leading-(--gd-checkbox-size-11-line-height)",
      },
      "13": {
        root: [
          "gap-(--gd-checkbox-size-13-gap)",
          "pointer-coarse:before:top-[calc(var(--gd-checkbox-size-13-line-height)/2-var(--gd-checkbox-touch-target-size)/2)]",
          "pointer-coarse:before:start-[calc((var(--gd-checkbox-size-13-control)-var(--gd-checkbox-touch-target-size))/2)]",
        ],
        control:
          "mt-[calc((var(--gd-checkbox-size-13-line-height)-var(--gd-checkbox-size-13-control))/2)] size-(--gd-checkbox-size-13-control) rounded-(--gd-checkbox-size-13-radius)",
        mark: "size-(--gd-checkbox-size-13-mark) [stroke-width:calc(16*var(--gd-checkbox-mark-stroke-width)/var(--gd-checkbox-size-13-mark))]",
        text: "text-(length:--gd-checkbox-size-13-font-size) leading-(--gd-checkbox-size-13-line-height)",
      },
      "15": {
        root: [
          "gap-(--gd-checkbox-size-15-gap)",
          "pointer-coarse:before:top-[calc(var(--gd-checkbox-size-15-line-height)/2-var(--gd-checkbox-touch-target-size)/2)]",
          "pointer-coarse:before:start-[calc((var(--gd-checkbox-size-15-control)-var(--gd-checkbox-touch-target-size))/2)]",
        ],
        control:
          "mt-[calc((var(--gd-checkbox-size-15-line-height)-var(--gd-checkbox-size-15-control))/2)] size-(--gd-checkbox-size-15-control) rounded-(--gd-checkbox-size-15-radius)",
        mark: "size-(--gd-checkbox-size-15-mark) [stroke-width:calc(16*var(--gd-checkbox-mark-stroke-width)/var(--gd-checkbox-size-15-mark))]",
        text: "text-(length:--gd-checkbox-size-15-font-size) leading-(--gd-checkbox-size-15-line-height)",
      },
    },
    /** No label text: the hit area is a square centered on the control. */
    bare: {
      true: {
        root: "pointer-coarse:before:w-(--gd-checkbox-touch-target-size)",
      },
      false: { root: "pointer-coarse:before:end-0" },
    },
    horizontal: {
      true: {
        items: "flex-row flex-wrap gap-x-(--gd-checkbox-group-gap-horizontal)",
      },
    },
  },
});

export type CheckboxSize = "11" | "13" | "15";
const SizeContext = createContext<CheckboxSize | null>(null);

export interface CheckboxProps
  extends Omit<AriaCheckboxProps, "className" | "style" | "children"> {
  className?: string;
  style?: CSSProperties;
  /** Item text (Figma boolean Label). Without it, pass aria-label. */
  children?: ReactNode;
  /** Size follows the text: 11, 13 or 15 (t62u). Default 13; inside a group the group size applies. */
  size?: CheckboxSize;
}

export function Checkbox({
  className,
  style,
  children,
  size = "13",
  ...props
}: CheckboxProps) {
  const groupSize = useContext(SizeContext);
  const s = checkbox({ size: groupSize ?? size, bare: children == null });
  return (
    <AriaCheckbox
      {...props}
      data-checkbox=""
      className={s.root({ className })}
      style={style}
    >
      {({ isIndeterminate }) => (
        <>
          <span className={s.control()} aria-hidden="true">
            <span className={s.layer()} />
            <svg viewBox="0 0 16 16" aria-hidden="true" className={s.mark()}>
              {isIndeterminate ? (
                <path d="M4 8h8" pathLength={24} />
              ) : (
                <path d="M3.5 8.5l3 3 6-7" pathLength={24} />
              )}
            </svg>
          </span>
          {children != null && <span className={s.text()}>{children}</span>}
        </>
      )}
    </AriaCheckbox>
  );
}

export interface CheckboxGroupProps
  extends Omit<AriaCheckboxGroupProps, "className" | "style" | "children"> {
  className?: string;
  style?: CSSProperties;
  /** Group name: the Goodlam Label on top (t62u). */
  label?: ReactNode;
  /** One line of help under the label. */
  description?: ReactNode;
  /** Size for every item: 11, 13 or 15. Default 13. */
  size?: CheckboxSize;
  /** Items in a row instead of a column. */
  orientation?: "vertical" | "horizontal";
  children: ReactNode;
}

export function CheckboxGroup({
  className,
  style,
  label,
  description,
  size = "13",
  orientation = "vertical",
  children,
  ...props
}: CheckboxGroupProps) {
  const s = checkbox({ size, horizontal: orientation === "horizontal" });
  return (
    <AriaCheckboxGroup
      {...props}
      data-checkbox-group=""
      className={s.group({ className })}
      style={style}
    >
      {label != null && (
        <Label description={description} isDisabled={props.isDisabled}>
          {label}
        </Label>
      )}
      <SizeContext.Provider value={size}>
        <div className={s.items()}>{children}</div>
      </SizeContext.Provider>
    </AriaCheckboxGroup>
  );
}

const INDICATOR_LINE: Record<CheckboxSize, string> = {
  "11": "h-(--gd-checkbox-size-11-line-height)",
  "13": "h-(--gd-checkbox-size-13-line-height)",
  "15": "h-(--gd-checkbox-size-15-line-height)",
};

export interface CheckboxIndicatorProps {
  isSelected?: boolean;
  isIndeterminate?: boolean;
  isDisabled?: boolean;
  /** Same sizes as Checkbox (follow the text): 11, 13 or 15. */
  size?: CheckboxSize;
  className?: string;
}

/**
 * The Checkbox box alone, for rows that own the interaction (a menu or list
 * item with selection): same tokens and motion as Checkbox, hidden from
 * assistive tech (the row carries aria-checked / aria-selected).
 */
export function CheckboxIndicator({
  isSelected = false,
  isIndeterminate = false,
  isDisabled = false,
  size = "13",
  className,
}: CheckboxIndicatorProps) {
  const s = checkbox({ size });
  return (
    <span
      aria-hidden="true"
      data-checkbox-indicator=""
      data-selected={isSelected || undefined}
      data-indeterminate={isIndeterminate || undefined}
      data-disabled={isDisabled || undefined}
      className={`group inline-flex shrink-0 items-start ${INDICATOR_LINE[size]}${className ? ` ${className}` : ""}`}
    >
      <span className={s.control()}>
        <span className={s.layer()} />
        <svg viewBox="0 0 16 16" aria-hidden="true" className={s.mark()}>
          {isIndeterminate ? (
            <path d="M4 8h8" pathLength={24} />
          ) : (
            <path d="M3.5 8.5l3 3 6-7" pathLength={24} />
          )}
        </svg>
      </span>
    </span>
  );
}
