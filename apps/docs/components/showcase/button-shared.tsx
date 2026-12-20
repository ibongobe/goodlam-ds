"use client";

import { Button, type ButtonSize, type ButtonVariant } from "@goodlam/react";
import { IconArrowRight, IconPlus, IconX } from "@tabler/icons-react";
import { type ReactNode, useEffect, useRef } from "react";

export const VARIANTS: ButtonVariant[] = [
  "accent",
  "primary",
  "tinted",
  "secondary",
  "ghost",
  "danger",
  "danger-tinted",
];
export const SIZES: ButtonSize[] = ["48", "44", "40", "36", "32", "28"];
export const STATES = [
  "default",
  "hover",
  "pressed",
  "focus",
  "loading",
  "disabled",
  "skeleton",
] as const;
export type DemoState = (typeof STATES)[number];

/** Static demo of an interaction state: sets the same data-* attribute RAC sets. */
function ForcedState({
  attr,
  children,
}: {
  attr: string | null;
  children: ReactNode;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current?.querySelector("button");
    if (!el || !attr) return;
    el.setAttribute(attr, "true");
    return () => el.removeAttribute(attr);
  }, [attr]);
  return (
    <span ref={ref} className="contents">
      {children}
    </span>
  );
}

const STATE_ATTR: Partial<Record<DemoState, string>> = {
  hover: "data-hovered",
  pressed: "data-pressed",
  focus: "data-focus-visible",
};

export type DemoButton = {
  variant: ButtonVariant;
  size: ButtonSize;
  label?: string;
  state?: DemoState | "loading" | "disabled" | "skeleton";
  iconOnly?: boolean;
  ariaLabel?: string;
  fullWidth?: boolean;
  iconBefore?: boolean;
  iconAfter?: boolean;
  shape?: "pill" | "rounded";
};

export function DemoButtonView({ b }: { b: DemoButton }) {
  const state = b.state ?? "default";
  const icon = b.iconOnly ? <IconX stroke={1.5} /> : undefined;
  return (
    <ForcedState attr={STATE_ATTR[state as DemoState] ?? null}>
      <Button
        variant={b.variant}
        size={b.size}
        shape={b.shape}
        isPending={state === "loading"}
        isDisabled={state === "disabled"}
        isSkeleton={state === "skeleton"}
        fullWidth={b.fullWidth}
        aria-label={b.ariaLabel}
        iconBefore={
          icon ?? (b.iconBefore ? <IconPlus stroke={1.5} /> : undefined)
        }
        iconAfter={b.iconAfter ? <IconArrowRight stroke={1.5} /> : undefined}
      >
        {b.iconOnly ? null : (b.label ?? "Button")}
      </Button>
    </ForcedState>
  );
}

/** "{button.group.gap.40}" → var(--gd-button-group-gap-40) */
export function tokenVar(ref: string): string {
  return `var(--gd-${ref.replace(/[{}]/g, "").replaceAll(".", "-")})`;
}
