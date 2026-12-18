"use client";

import type { CSSProperties, ReactNode, RefAttributes } from "react";
import {
  Button as AriaButton,
  type ButtonProps as AriaButtonProps,
} from "react-aria-components/Button";
import { tv } from "tailwind-variants/lite";

/**
 * Goodlam Button (t34u). Every visual value is a --gd-* CSS variable generated
 * from packages/spec/examples/tokens/components.tokens.json (button.*).
 * Class strings are literal so Tailwind can scan them. Each variant maps its
 * tokens onto local --b-* properties; the shared base
 * reads only the local properties, so states work the same for every type:
 * - hover / pressed: state-layer overlay (button.<type>.state-layer.*)
 * - focus-visible: double ring (inner + outer) as box-shadow
 * - disabled, pending (loading, gradient spinner), skeleton
 */
export const button = tv({
  slots: {
    root: [
      "group relative inline-flex shrink-0 cursor-pointer items-center justify-center whitespace-nowrap outline-none",
      "h-(--b-h) px-(--b-px) rounded-(--b-r)",
      "font-(family-name:--gd-button-font-family) font-(--gd-button-font-weight) text-(length:--b-fs) leading-(--b-lh)",
      "bg-(--b-bg) text-(--b-fg) border-solid border-(length:--b-bw) border-(--b-bd)",
      "data-hovered:text-(--b-fg-h) data-hovered:border-(--b-bdh)",
      "data-pressed:text-(--b-fg-p) data-pressed:border-(--b-bdp)",
      "data-focus-visible:shadow-[0_0_0_var(--b-riw)_var(--b-ri),0_0_0_calc(var(--b-riw)+var(--b-row))_var(--b-ro)]",
      "data-disabled:cursor-default data-disabled:bg-(--b-bg-dis) data-disabled:text-(--b-fg-dis) data-disabled:border-(--b-bdd)",
    ],
    layer:
      "absolute inset-0 rounded-[inherit] bg-(--b-layer) opacity-0 transition-opacity duration-(--gd-button-transition-duration) ease-(--gd-button-transition-easing) group-data-hovered:opacity-(--b-op-h) group-data-pressed:opacity-(--b-op-p)",
    content: "relative inline-flex items-center gap-(--b-gap)",
    label: "px-(--b-lpx)",
    icon: "flex shrink-0 size-(--b-icon) *:size-full",
    spinner:
      "absolute inset-0 m-auto size-(--b-icon) animate-spin rounded-full motion-reduce:animate-none [background:conic-gradient(#0000,var(--b-spin))] [mask:radial-gradient(closest-side,#0000_78%,#000_80%)]",
  },
  variants: {
    iconOnly: {
      true: { root: "w-(--b-h) px-0" },
    },
    hideContent: {
      true: { content: "opacity-0" },
    },
    fullWidth: {
      true: { root: "w-full" },
    },
  },
});

export type ButtonVariant =
  | "accent"
  | "primary"
  | "tinted"
  | "secondary"
  | "ghost"
  | "danger"
  | "danger-tinted";
export type ButtonSize = "48" | "44" | "40" | "36" | "32" | "28";
/** pill: fully rounded (default). rounded: the TextField radius of the same size (t59u). */
export type ButtonShape = "pill" | "rounded";

type Vars = Record<`--b-${string}`, string>;
const gd = (path: string) => `var(--gd-button-${path})`;

/**
 * Maps a type and size onto local --b-* properties. The values are --gd-*
 * variables generated from button.* tokens (no raw values). Inline custom
 * properties keep the bundle small; Tailwind classes only read --b-*.
 */
export function buttonVars(
  variant: ButtonVariant,
  size: ButtonSize,
  shape: ButtonShape,
): Vars {
  const t = (p: string) => gd(`${variant}-${p}`);
  const s = (p: string) => gd(`size-${size}-${p}`);
  const line = variant === "secondary" || variant === "ghost";
  const bordered = variant === "secondary";
  return {
    "--b-bg": t("background-color-default"),
    "--b-fg": t("foreground-color-default"),
    "--b-fg-h": line ? t("foreground-color-hover") : "var(--b-fg)",
    "--b-fg-p": line ? t("foreground-color-pressed") : "var(--b-fg)",
    "--b-fg-dis": t("foreground-color-disabled"),
    "--b-bg-dis": line ? "#0000" : t("background-color-disabled"),
    "--b-skel": t("background-color-skeleton"),
    "--b-layer": t("state-layer-color"),
    "--b-op-h": t("state-layer-opacity-hover"),
    "--b-op-p": t("state-layer-opacity-pressed"),
    "--b-ri": t("focus-ring-inner-color"),
    "--b-riw": t("focus-ring-inner-width"),
    "--b-ro": t("focus-ring-outer-color"),
    "--b-row": t("focus-ring-outer-width"),
    "--b-spin": t("spinner-color-default"),
    "--b-bw": bordered ? t("border-width-default") : "0px",
    "--b-bd": bordered ? t("border-color-default") : "#0000",
    "--b-bdh": bordered ? t("border-color-hover") : "#0000",
    "--b-bdp": bordered ? t("border-color-pressed") : "#0000",
    "--b-bdd": bordered ? t("border-color-disabled") : "#0000",
    "--b-h": s("height"),
    "--b-px": s("padding-inline"),
    "--b-lpx": s("label-padding-inline"),
    "--b-gap": s("gap"),
    "--b-icon": s("icon-size"),
    "--b-fs": s("font-size"),
    "--b-lh": s("line-height"),
    "--b-r": s(`${shape}-border-radius`),
  };
}

export interface ButtonProps
  extends Omit<AriaButtonProps, "className" | "children" | "style"> {
  style?: CSSProperties;
  className?: string;
  /** accent, primary, tinted, secondary, ghost, danger, or danger-tinted. Default accent. */
  variant?: ButtonVariant;
  /** Height in px: 48, 44, 40, 36, 32, or 28. Default 40. */
  size?: ButtonSize;
  /** pill (default) or rounded: the same corner radius as TextField at this size (t59u). */
  shape?: ButtonShape;
  /** Label. Omit for an icon-only button, and then pass aria-label. */
  children?: ReactNode;
  /** Icon before the label (slot). Sized by button.size.N.icon.size. */
  iconBefore?: ReactNode;
  /** Icon after the label (slot). */
  iconAfter?: ReactNode;
  /** Placeholder while surrounding content loads. Not interactive, hidden from assistive tech. */
  isSkeleton?: boolean;
  /** Stretch to the container width (for example on mobile). */
  fullWidth?: boolean;
}

function toggleAttr(el: HTMLElement, name: string, on: boolean): void {
  if (on) el.setAttribute(name, "true");
  else el.removeAttribute(name);
}

// Skeleton is disabled too, so it reuses the disabled slots with skeleton fills.
const SKELETON = {
  "--b-bg-dis": "var(--b-skel)",
  "--b-bdd": "#0000",
} as CSSProperties;

export function Button({
  className,
  style,
  variant = "accent",
  size = "40",
  shape = "pill",
  children,
  iconBefore,
  iconAfter,
  isSkeleton = false,
  isPending = false,
  isDisabled,
  fullWidth = false,
  ref,
  ...props
}: ButtonProps & RefAttributes<HTMLButtonElement>) {
  const iconOnly = children == null && Boolean(iconBefore ?? iconAfter);
  const s = button({
    iconOnly,
    hideContent: isPending || isSkeleton,
    fullWidth,
  });
  return (
    <AriaButton
      {...props}
      ref={(el: HTMLButtonElement | null) => {
        // RAC filters aria-busy / aria-hidden from DOM props; set them here.
        if (el) {
          toggleAttr(el, "aria-busy", isPending || isSkeleton);
          toggleAttr(el, "aria-hidden", isSkeleton);
        }
        if (typeof ref === "function") ref(el);
        else if (ref) ref.current = el;
      }}
      isPending={isPending}
      isDisabled={isDisabled || isSkeleton}
      data-skeleton={isSkeleton || undefined}
      className={s.root({ className })}
      style={{
        ...buttonVars(variant, size, shape),
        ...(isSkeleton && SKELETON),
        ...style,
      }}
    >
      <span aria-hidden className={s.layer()} />
      <span className={s.content()}>
        {iconBefore != null && (
          <span aria-hidden className={s.icon()}>
            {iconBefore}
          </span>
        )}
        {children != null && <span className={s.label()}>{children}</span>}
        {iconAfter != null && (
          <span aria-hidden className={s.icon()}>
            {iconAfter}
          </span>
        )}
      </span>
      {isPending && !isSkeleton && (
        <span aria-hidden data-spinner className={s.spinner()} />
      )}
    </AriaButton>
  );
}
