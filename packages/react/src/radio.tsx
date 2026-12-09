"use client";

import {
  type CSSProperties,
  createContext,
  type ReactNode,
  useContext,
} from "react";
import {
  Radio as AriaRadio,
  RadioGroup as AriaRadioGroup,
  type RadioGroupProps as AriaRadioGroupProps,
  type RadioProps as AriaRadioProps,
} from "react-aria-components/RadioGroup";
import { tv } from "tailwind-variants/lite";
import { Label } from "./label";

/**
 * Goodlam Radio and RadioGroup (t62u). Every visual value is a --gd-radio-*
 * variable generated from radio.* tokens.
 * - Selected: black circle with a white dot; unselected: the TextField stroke
 *   (t70u; high contrast: darker, 1.5 px). States like Button: hover / pressed state layer,
 *   pressed shrink, focus-visible double ring, disabled; plus invalid.
 * - Size follows the text: 11 | 13 | 15 (control 14 / 16 / 18).
 * - Motion: colors with the standard easing; the dot pops in (scale) with the
 *   emphasized easing. Reduced motion → 0 ms.
 */
export const radio = tv({
  slots: {
    root: [
      "group inline-flex w-fit cursor-pointer items-start font-(family-name:--gd-radio-font-family) outline-none",
      "data-disabled:cursor-default",
      // Touch hit area (t76u, proposal): a 44 px pseudo-element on coarse pointers; the visual size does not change.
      "pointer-coarse:relative pointer-coarse:before:absolute pointer-coarse:before:h-(--gd-radio-touch-target-size) pointer-coarse:before:content-['']",
    ],
    control: [
      "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-(--gd-radio-radius) border-solid border-(length:--gd-radio-border-width)",
      "border-(--gd-radio-unchecked-border) bg-(--gd-radio-unchecked-background) text-(--gd-radio-checked-mark)",
      "transition-[background-color,border-color,box-shadow,scale] duration-(--gd-radio-transition-duration) ease-(--gd-radio-transition-easing)",
      "group-data-pressed:scale-(--gd-radio-pressed-scale)",
      "group-data-selected:border-(--gd-radio-checked-background) group-data-selected:bg-(--gd-radio-checked-background)",
      "group-data-invalid:border-(--gd-radio-invalid-border)",
      "group-data-invalid:group-data-selected:border-(--gd-radio-invalid-checked-background) group-data-invalid:group-data-selected:bg-(--gd-radio-invalid-checked-background)",
      "group-data-disabled:border-(--gd-radio-disabled-border) group-data-disabled:bg-(--gd-radio-disabled-background) group-data-disabled:text-(--gd-radio-disabled-mark)",
      "group-data-disabled:group-data-selected:border-(--gd-radio-disabled-checked-background) group-data-disabled:group-data-selected:bg-(--gd-radio-disabled-checked-background)",
      "group-data-focus-visible:shadow-[0_0_0_var(--gd-radio-focus-ring-inner-width)_var(--gd-radio-focus-ring-inner-color),0_0_0_calc(var(--gd-radio-focus-ring-inner-width)+var(--gd-radio-focus-ring-outer-width))_var(--gd-radio-focus-ring-outer-color)]",
    ],
    layer: [
      "pointer-events-none absolute inset-0 rounded-full bg-(--gd-radio-unchecked-hover-background) opacity-0",
      "transition-[opacity,background-color] duration-(--gd-radio-transition-duration) ease-(--gd-radio-transition-easing)",
      "group-data-hovered:opacity-100 group-data-pressed:bg-(--gd-radio-unchecked-pressed-background) group-data-pressed:opacity-100",
      "group-data-selected:bg-(--gd-radio-checked-state-layer) group-data-selected:group-data-pressed:bg-(--gd-radio-checked-state-layer) group-data-selected:group-data-hovered:opacity-(--gd-radio-state-layer-opacity-hover) group-data-selected:group-data-pressed:opacity-(--gd-radio-state-layer-opacity-pressed)",
      "group-data-disabled:opacity-0",
    ],
    mark: [
      "relative rounded-full bg-current scale-0 opacity-0",
      "transition-[scale,opacity] duration-(--gd-radio-mark-duration) ease-(--gd-radio-mark-easing)",
      "group-data-selected:scale-100 group-data-selected:opacity-100",
    ],
    text: [
      "text-(--gd-radio-label-color-default) font-(--gd-radio-label-font-weight) group-data-disabled:text-(--gd-radio-label-color-disabled)",
      "transition-colors duration-(--gd-radio-transition-duration) ease-(--gd-radio-transition-easing)",
    ],
    group:
      "flex flex-col gap-(--gd-radio-group-gap) font-(family-name:--gd-radio-font-family)",
    items: "flex flex-col gap-(--gd-radio-group-gap)",
  },
  variants: {
    size: {
      "11": {
        root: [
          "gap-(--gd-radio-size-11-gap)",
          "pointer-coarse:before:top-[calc(var(--gd-radio-size-11-line-height)/2-var(--gd-radio-touch-target-size)/2)]",
          "pointer-coarse:before:start-[calc((var(--gd-radio-size-11-control)-var(--gd-radio-touch-target-size))/2)]",
        ],
        control:
          "mt-[calc((var(--gd-radio-size-11-line-height)-var(--gd-radio-size-11-control))/2)] size-(--gd-radio-size-11-control)",
        mark: "size-(--gd-radio-size-11-dot)",
        text: "text-(length:--gd-radio-size-11-font-size) leading-(--gd-radio-size-11-line-height)",
      },
      "13": {
        root: [
          "gap-(--gd-radio-size-13-gap)",
          "pointer-coarse:before:top-[calc(var(--gd-radio-size-13-line-height)/2-var(--gd-radio-touch-target-size)/2)]",
          "pointer-coarse:before:start-[calc((var(--gd-radio-size-13-control)-var(--gd-radio-touch-target-size))/2)]",
        ],
        control:
          "mt-[calc((var(--gd-radio-size-13-line-height)-var(--gd-radio-size-13-control))/2)] size-(--gd-radio-size-13-control)",
        mark: "size-(--gd-radio-size-13-dot)",
        text: "text-(length:--gd-radio-size-13-font-size) leading-(--gd-radio-size-13-line-height)",
      },
      "15": {
        root: [
          "gap-(--gd-radio-size-15-gap)",
          "pointer-coarse:before:top-[calc(var(--gd-radio-size-15-line-height)/2-var(--gd-radio-touch-target-size)/2)]",
          "pointer-coarse:before:start-[calc((var(--gd-radio-size-15-control)-var(--gd-radio-touch-target-size))/2)]",
        ],
        control:
          "mt-[calc((var(--gd-radio-size-15-line-height)-var(--gd-radio-size-15-control))/2)] size-(--gd-radio-size-15-control)",
        mark: "size-(--gd-radio-size-15-dot)",
        text: "text-(length:--gd-radio-size-15-font-size) leading-(--gd-radio-size-15-line-height)",
      },
    },
    /** No label text: the hit area is a square centered on the control. */
    bare: {
      true: {
        root: "pointer-coarse:before:w-(--gd-radio-touch-target-size)",
      },
      false: { root: "pointer-coarse:before:end-0" },
    },
    horizontal: {
      true: {
        items: "flex-row flex-wrap gap-x-(--gd-radio-group-gap-horizontal)",
      },
    },
  },
});

export type RadioSize = "11" | "13" | "15";
const SizeContext = createContext<RadioSize | null>(null);

export interface RadioProps
  extends Omit<AriaRadioProps, "className" | "style" | "children"> {
  className?: string;
  style?: CSSProperties;
  /** Option text (Figma boolean Label). Without it, pass aria-label. */
  children?: ReactNode;
  /** Size follows the text: 11, 13 or 15 (t62u). Default 13; inside a group the group size applies. */
  size?: RadioSize;
}

export function Radio({
  className,
  style,
  children,
  size = "13",
  ...props
}: RadioProps) {
  const groupSize = useContext(SizeContext);
  const s = radio({ size: groupSize ?? size, bare: children == null });
  return (
    <AriaRadio
      {...props}
      data-radio=""
      className={s.root({ className })}
      style={style}
    >
      <span className={s.control()} aria-hidden="true">
        <span className={s.layer()} />
        <span className={s.mark()} />
      </span>
      {children != null && <span className={s.text()}>{children}</span>}
    </AriaRadio>
  );
}

export interface RadioGroupProps
  extends Omit<AriaRadioGroupProps, "className" | "style" | "children"> {
  className?: string;
  style?: CSSProperties;
  /** Group name: the Goodlam Label on top (t62u). */
  label?: ReactNode;
  /** One line of help under the label. */
  description?: ReactNode;
  /** Size for every item: 11, 13 or 15. Default 13. */
  size?: RadioSize;
  /** Items in a row instead of a column. */
  orientation?: "vertical" | "horizontal";
  children: ReactNode;
}

export function RadioGroup({
  className,
  style,
  label,
  description,
  size = "13",
  orientation = "vertical",
  children,
  ...props
}: RadioGroupProps) {
  const s = radio({ size, horizontal: orientation === "horizontal" });
  return (
    <AriaRadioGroup
      {...props}
      orientation={orientation}
      data-radio-group=""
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
    </AriaRadioGroup>
  );
}
