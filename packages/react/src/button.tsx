"use client";

import type { RefAttributes } from "react";
import {
  Button as AriaButton,
  type ButtonProps as AriaButtonProps,
} from "react-aria-components/Button";
import { tv, type VariantProps } from "tailwind-variants/lite";

/**
 * PLACEHOLDER STYLES.
 * Neutral, unbranded defaults until Evgeny supplies tokens (tasks 0.3 / 0.5).
 * Do not treat these colors, radii or typography as the Goodlam brand.
 */
const button = tv({
  base: "inline-flex items-center justify-center gap-2 rounded-md border border-transparent px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-50",
  variants: {
    variant: {
      primary:
        "bg-neutral-900 text-neutral-50 outline-neutral-900 dark:bg-neutral-100 dark:text-neutral-900",
      secondary:
        "border-neutral-300 bg-transparent text-neutral-900 outline-neutral-400 dark:border-neutral-600 dark:text-neutral-100",
      ghost:
        "bg-transparent text-neutral-900 outline-neutral-400 dark:text-neutral-100",
    },
  },
  defaultVariants: {
    variant: "primary",
  },
});

export interface ButtonProps
  extends Omit<AriaButtonProps, "className">,
    VariantProps<typeof button> {
  className?: string;
}

export function Button({
  className,
  variant,
  ref,
  ...props
}: ButtonProps & RefAttributes<HTMLButtonElement>) {
  return (
    <AriaButton
      {...props}
      ref={ref}
      className={() => button({ variant, className })}
    />
  );
}
