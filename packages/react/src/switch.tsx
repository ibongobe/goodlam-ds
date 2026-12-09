"use client";

import type { CSSProperties } from "react";
import {
  Switch as AriaSwitch,
  type SwitchProps as AriaSwitchProps,
} from "react-aria-components/Switch";
import { tv } from "tailwind-variants/lite";

/**
 * Goodlam Switch (t62u). Every visual value is a --gd-switch-* variable
 * generated from switch.* tokens.
 * - Off / on × states like Button: hover / pressed state layer, focus-visible
 *   double ring, disabled. No text: name it with aria-label or aria-labelledby.
 * - Sizes 16 | 20 | 24 (track height), used next to text 11 / 13 / 15.
 * - Motion: track colors with the standard easing; the thumb slides and
 *   stretches while pressed with the emphasized easing. Reduced motion → 0 ms.
 */
export const switchStyles = tv({
  slots: {
    root: [
      "group inline-flex w-fit shrink-0 cursor-pointer items-center outline-none",
      "data-disabled:cursor-default",
      // Touch hit area (t73u, proposal): at least 44 x 44 px on coarse pointers, centered on the track; the visual size does not change.
      "pointer-coarse:relative pointer-coarse:before:absolute pointer-coarse:before:start-[min(0px,calc((100%-var(--gd-switch-touch-target-size))/2))] pointer-coarse:before:top-[min(0px,calc((100%-var(--gd-switch-touch-target-size))/2))] pointer-coarse:before:h-[max(100%,var(--gd-switch-touch-target-size))] pointer-coarse:before:w-[max(100%,var(--gd-switch-touch-target-size))] pointer-coarse:before:content-['']",
    ],
    track: [
      "relative inline-block shrink-0 overflow-visible rounded-(--gd-switch-radius) bg-(--gd-switch-off-track)",
      "transition-[background-color,box-shadow] duration-(--gd-switch-transition-duration) ease-(--gd-switch-transition-easing)",
      "group-data-selected:bg-(--gd-switch-on-track)",
      "group-data-disabled:bg-(--gd-switch-disabled-off-track) group-data-disabled:group-data-selected:bg-(--gd-switch-disabled-on-track)",
      "group-data-focus-visible:shadow-[0_0_0_var(--gd-switch-focus-ring-inner-width)_var(--gd-switch-focus-ring-inner-color),0_0_0_calc(var(--gd-switch-focus-ring-inner-width)+var(--gd-switch-focus-ring-outer-width))_var(--gd-switch-focus-ring-outer-color)]",
    ],
    layer: [
      "pointer-events-none absolute inset-0 rounded-(--gd-switch-radius) bg-(--gd-switch-off-state-layer) opacity-0",
      "group-data-selected:bg-(--gd-switch-on-state-layer)",
      "transition-opacity duration-(--gd-switch-transition-duration) ease-(--gd-switch-transition-easing)",
      "group-data-hovered:opacity-(--gd-switch-state-layer-opacity-hover) group-data-pressed:opacity-(--gd-switch-state-layer-opacity-pressed) group-data-disabled:opacity-0",
    ],
    thumb: [
      "absolute top-(--gd-switch-track-padding) left-(--gd-switch-track-padding) rounded-(--gd-switch-radius)",
      "bg-(--gd-switch-off-thumb) shadow-(--gd-switch-thumb-shadow) group-data-selected:bg-(--gd-switch-on-thumb)",
      "group-data-disabled:bg-(--gd-switch-disabled-thumb) group-data-disabled:group-data-selected:bg-(--gd-switch-disabled-thumb) group-data-disabled:shadow-none",
      "transition-[left,width,background-color] duration-(--gd-switch-thumb-duration) ease-(--gd-switch-thumb-easing)",
    ],
  },
  variants: {
    size: {
      "16": {
        track:
          "h-(--gd-switch-size-16-track-height) w-(--gd-switch-size-16-track-width)",
        thumb: [
          "size-(--gd-switch-size-16-thumb) group-data-pressed:w-(--gd-switch-size-16-thumb-pressed)",
          "group-data-selected:left-[calc(100%-var(--gd-switch-track-padding)-var(--gd-switch-size-16-thumb))]",
          "group-data-selected:group-data-pressed:left-[calc(100%-var(--gd-switch-track-padding)-var(--gd-switch-size-16-thumb-pressed))]",
        ],
      },
      "20": {
        track:
          "h-(--gd-switch-size-20-track-height) w-(--gd-switch-size-20-track-width)",
        thumb: [
          "size-(--gd-switch-size-20-thumb) group-data-pressed:w-(--gd-switch-size-20-thumb-pressed)",
          "group-data-selected:left-[calc(100%-var(--gd-switch-track-padding)-var(--gd-switch-size-20-thumb))]",
          "group-data-selected:group-data-pressed:left-[calc(100%-var(--gd-switch-track-padding)-var(--gd-switch-size-20-thumb-pressed))]",
        ],
      },
      "24": {
        track:
          "h-(--gd-switch-size-24-track-height) w-(--gd-switch-size-24-track-width)",
        thumb: [
          "size-(--gd-switch-size-24-thumb) group-data-pressed:w-(--gd-switch-size-24-thumb-pressed)",
          "group-data-selected:left-[calc(100%-var(--gd-switch-track-padding)-var(--gd-switch-size-24-thumb))]",
          "group-data-selected:group-data-pressed:left-[calc(100%-var(--gd-switch-track-padding)-var(--gd-switch-size-24-thumb-pressed))]",
        ],
      },
    },
  },
});

export type SwitchSize = "16" | "20" | "24";

export interface SwitchProps
  extends Omit<AriaSwitchProps, "className" | "style" | "children"> {
  className?: string;
  style?: CSSProperties;
  /** Track height: 16, 20 or 24 (t62u), next to text 11 / 13 / 15. Default 20. */
  size?: SwitchSize;
}

/** On/off toggle that applies immediately. No text: pass aria-label or aria-labelledby. */
export function Switch({
  className,
  style,
  size = "20",
  ...props
}: SwitchProps) {
  const s = switchStyles({ size });
  return (
    <AriaSwitch
      {...props}
      data-switch=""
      className={s.root({ className })}
      style={style}
    >
      <span className={s.track()} aria-hidden="true">
        <span className={s.layer()} />
        <span className={s.thumb()} />
      </span>
    </AriaSwitch>
  );
}
