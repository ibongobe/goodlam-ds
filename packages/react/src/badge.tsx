"use client";

import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import { tv, type VariantProps } from "tailwind-variants/lite";

/**
 * Goodlam Badge (t62u): a non-interactive rounded pill for a short status or
 * a count. Every visual value is a --gd-badge-* variable generated from
 * badge.* tokens (packages/spec/examples/tokens/components.tokens.json).
 * - size 16 | 20 | 24 | 28, variant neutral | danger | warning | success |
 *   violet | blue, appearance filled | tinted, optional leading bullet.
 * - Enters with a fade + scale through @starting-style and the motion tokens
 *   (badge.transition.*); reduced motion zeroes the duration.
 */
export const badge = tv({
  slots: {
    root: [
      "inline-flex shrink-0 items-center whitespace-nowrap rounded-(--gd-badge-radius) font-(family-name:--gd-badge-font-family) font-(--gd-badge-font-weight) tabular-nums",
      "transition-[opacity,scale,background-color,color] duration-(--gd-badge-transition-duration) ease-(--gd-badge-transition-easing) starting:opacity-0 starting:scale-(--gd-motion-scale-enter)",
    ],
    bullet: "shrink-0 rounded-full",
  },
  variants: {
    variant: {
      neutral: {},
      danger: {},
      warning: {},
      success: {},
      violet: {},
      blue: {},
    },
    appearance: { filled: {}, tinted: {} },
    size: {
      "16": {
        root: "h-(--gd-badge-size-16-height) px-(--gd-badge-size-16-padding-inline) gap-(--gd-badge-size-16-gap) text-(length:--gd-badge-size-16-font-size) leading-(--gd-badge-size-16-line-height)",
        bullet: "size-(--gd-badge-size-16-bullet-size)",
      },
      "20": {
        root: "h-(--gd-badge-size-20-height) px-(--gd-badge-size-20-padding-inline) gap-(--gd-badge-size-20-gap) text-(length:--gd-badge-size-20-font-size) leading-(--gd-badge-size-20-line-height)",
        bullet: "size-(--gd-badge-size-20-bullet-size)",
      },
      "24": {
        root: "h-(--gd-badge-size-24-height) px-(--gd-badge-size-24-padding-inline) gap-(--gd-badge-size-24-gap) text-(length:--gd-badge-size-24-font-size) leading-(--gd-badge-size-24-line-height)",
        bullet: "size-(--gd-badge-size-24-bullet-size)",
      },
      "28": {
        root: "h-(--gd-badge-size-28-height) px-(--gd-badge-size-28-padding-inline) gap-(--gd-badge-size-28-gap) text-(length:--gd-badge-size-28-font-size) leading-(--gd-badge-size-28-line-height)",
        bullet: "size-(--gd-badge-size-28-bullet-size)",
      },
    },
  },
  compoundVariants: [
    {
      variant: "neutral",
      appearance: "filled",
      class: {
        root: "bg-(--gd-badge-neutral-filled-background) text-(--gd-badge-neutral-filled-foreground)",
        bullet: "bg-(--gd-badge-neutral-filled-bullet)",
      },
    },
    {
      variant: "neutral",
      appearance: "tinted",
      class: {
        root: "bg-(--gd-badge-neutral-tinted-background) text-(--gd-badge-neutral-tinted-foreground)",
        bullet: "bg-(--gd-badge-neutral-tinted-bullet)",
      },
    },
    {
      variant: "danger",
      appearance: "filled",
      class: {
        root: "bg-(--gd-badge-danger-filled-background) text-(--gd-badge-danger-filled-foreground)",
        bullet: "bg-(--gd-badge-danger-filled-bullet)",
      },
    },
    {
      variant: "danger",
      appearance: "tinted",
      class: {
        root: "bg-(--gd-badge-danger-tinted-background) text-(--gd-badge-danger-tinted-foreground)",
        bullet: "bg-(--gd-badge-danger-tinted-bullet)",
      },
    },
    {
      variant: "warning",
      appearance: "filled",
      class: {
        root: "bg-(--gd-badge-warning-filled-background) text-(--gd-badge-warning-filled-foreground)",
        bullet: "bg-(--gd-badge-warning-filled-bullet)",
      },
    },
    {
      variant: "warning",
      appearance: "tinted",
      class: {
        root: "bg-(--gd-badge-warning-tinted-background) text-(--gd-badge-warning-tinted-foreground)",
        bullet: "bg-(--gd-badge-warning-tinted-bullet)",
      },
    },
    {
      variant: "success",
      appearance: "filled",
      class: {
        root: "bg-(--gd-badge-success-filled-background) text-(--gd-badge-success-filled-foreground)",
        bullet: "bg-(--gd-badge-success-filled-bullet)",
      },
    },
    {
      variant: "success",
      appearance: "tinted",
      class: {
        root: "bg-(--gd-badge-success-tinted-background) text-(--gd-badge-success-tinted-foreground)",
        bullet: "bg-(--gd-badge-success-tinted-bullet)",
      },
    },
    {
      variant: "violet",
      appearance: "filled",
      class: {
        root: "bg-(--gd-badge-violet-filled-background) text-(--gd-badge-violet-filled-foreground)",
        bullet: "bg-(--gd-badge-violet-filled-bullet)",
      },
    },
    {
      variant: "violet",
      appearance: "tinted",
      class: {
        root: "bg-(--gd-badge-violet-tinted-background) text-(--gd-badge-violet-tinted-foreground)",
        bullet: "bg-(--gd-badge-violet-tinted-bullet)",
      },
    },
    {
      variant: "blue",
      appearance: "filled",
      class: {
        root: "bg-(--gd-badge-blue-filled-background) text-(--gd-badge-blue-filled-foreground)",
        bullet: "bg-(--gd-badge-blue-filled-bullet)",
      },
    },
    {
      variant: "blue",
      appearance: "tinted",
      class: {
        root: "bg-(--gd-badge-blue-tinted-background) text-(--gd-badge-blue-tinted-foreground)",
        bullet: "bg-(--gd-badge-blue-tinted-bullet)",
      },
    },
  ],
});

type BadgeVariants = VariantProps<typeof badge>;

export interface BadgeProps
  extends Omit<
    HTMLAttributes<HTMLSpanElement>,
    "className" | "style" | "children"
  > {
  className?: string;
  style?: CSSProperties;
  /** Short status text or a number. Give a bare number an aria-label. */
  children: ReactNode;
  /** Color by meaning (t62u). Default neutral (accent black). */
  variant?: NonNullable<BadgeVariants["variant"]>;
  /** filled: solid color, white text; tinted: translucent tint, text in the color. */
  appearance?: NonNullable<BadgeVariants["appearance"]>;
  /** Height in px: 16, 20, 24, 28 (t62u). Default 20. */
  size?: NonNullable<BadgeVariants["size"]>;
  /** Leading bullet (Figma boolean Bullet). Default true. */
  bullet?: boolean;
}

export function Badge({
  className,
  style,
  children,
  variant = "neutral",
  appearance = "filled",
  size = "20",
  bullet = true,
  ...props
}: BadgeProps) {
  const s = badge({ variant, appearance, size });
  return (
    <span
      {...props}
      data-badge=""
      data-variant={variant}
      data-appearance={appearance}
      data-size={size}
      className={s.root({ className })}
      style={style}
    >
      {bullet && (
        <span aria-hidden="true" data-bullet="" className={s.bullet()} />
      )}
      {children}
    </span>
  );
}
