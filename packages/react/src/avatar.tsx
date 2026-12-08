"use client";

import {
  Children,
  type CSSProperties,
  isValidElement,
  type ReactElement,
  type ReactNode,
  useState,
} from "react";
import { tv } from "tailwind-variants/lite";

/**
 * Goodlam Avatar and AvatarGroup (t62u). Every visual value is a --gd-avatar-*
 * variable generated from avatar.* tokens.
 * - Sizes 20 | 24 | 28 | 32 | 40 | 48 | 64 | 128; always a circle.
 * - Types: image, icon, text (one letter), crypto (a coin icon element).
 *   Icon and text sit on accent (black) or secondary (gray).
 * - The image fades in when loaded (emphasized easing: appearance) and falls
 *   back to the letter when it fails. Reduced motion → 0 ms.
 * - AvatarGroup: up to max (5) avatars, the last one becomes a gray +N; the
 *   2 px cut-out ring (4 px at 128) is a mask, so it works on any background.
 */
export const avatar = tv({
  slots: {
    root: "relative inline-flex shrink-0 select-none items-center justify-center overflow-hidden rounded-(--gd-avatar-radius) align-middle font-(family-name:--gd-avatar-font-family)",
    image: [
      "absolute inset-0 m-0 size-full max-w-none bg-(--gd-avatar-image-background) object-cover opacity-0",
      "transition-opacity duration-(--gd-avatar-transition-duration) ease-(--gd-avatar-transition-easing)",
      "data-loaded:opacity-100",
    ],
    letter: "font-(--gd-avatar-font-weight) uppercase",
    icon: "inline-flex items-center justify-center",
    coin: "size-full [&>svg]:size-full [&>img]:size-full",
  },
  variants: {
    size: {
      "20": {
        root: "size-(--gd-avatar-size-20-box)",
        letter:
          "text-(length:--gd-avatar-size-20-font-size) leading-(--gd-avatar-size-20-line-height)",
        icon: "size-(--gd-avatar-size-20-icon) [&>svg]:size-full",
      },
      "24": {
        root: "size-(--gd-avatar-size-24-box)",
        letter:
          "text-(length:--gd-avatar-size-24-font-size) leading-(--gd-avatar-size-24-line-height)",
        icon: "size-(--gd-avatar-size-24-icon) [&>svg]:size-full",
      },
      "28": {
        root: "size-(--gd-avatar-size-28-box)",
        letter:
          "text-(length:--gd-avatar-size-28-font-size) leading-(--gd-avatar-size-28-line-height)",
        icon: "size-(--gd-avatar-size-28-icon) [&>svg]:size-full",
      },
      "32": {
        root: "size-(--gd-avatar-size-32-box)",
        letter:
          "text-(length:--gd-avatar-size-32-font-size) leading-(--gd-avatar-size-32-line-height)",
        icon: "size-(--gd-avatar-size-32-icon) [&>svg]:size-full",
      },
      "40": {
        root: "size-(--gd-avatar-size-40-box)",
        letter:
          "text-(length:--gd-avatar-size-40-font-size) leading-(--gd-avatar-size-40-line-height)",
        icon: "size-(--gd-avatar-size-40-icon) [&>svg]:size-full",
      },
      "48": {
        root: "size-(--gd-avatar-size-48-box)",
        letter:
          "text-(length:--gd-avatar-size-48-font-size) leading-(--gd-avatar-size-48-line-height)",
        icon: "size-(--gd-avatar-size-48-icon) [&>svg]:size-full",
      },
      "64": {
        root: "size-(--gd-avatar-size-64-box)",
        letter:
          "text-(length:--gd-avatar-size-64-font-size) leading-(--gd-avatar-size-64-line-height)",
        icon: "size-(--gd-avatar-size-64-icon) [&>svg]:size-full",
      },
      "128": {
        root: "size-(--gd-avatar-size-128-box)",
        letter:
          "text-(length:--gd-avatar-size-128-font-size) leading-(--gd-avatar-size-128-line-height)",
        icon: "size-(--gd-avatar-size-128-icon) [&>svg]:size-full",
      },
    },
    color: {
      accent: {
        root: "bg-(--gd-avatar-accent-background) text-(--gd-avatar-accent-foreground)",
      },
      secondary: {
        root: "bg-(--gd-avatar-secondary-background) text-(--gd-avatar-secondary-foreground)",
      },
      none: { root: "" },
    },
  },
});

export const avatarGroup = tv({
  slots: {
    root: "inline-flex items-center",
    item: [
      "inline-flex shrink-0 not-first:ms-[calc(var(--gd-avatar-o)*-1)]",
      "not-last:[mask-image:radial-gradient(circle_at_calc(var(--gd-avatar-s)*1.5-var(--gd-avatar-o))_50%,transparent_calc(var(--gd-avatar-s)/2+var(--gd-avatar-r)),black_calc(var(--gd-avatar-s)/2+var(--gd-avatar-r)+0.5px))]",
    ],
    more: "bg-(--gd-avatar-more-background) text-(--gd-avatar-more-foreground)",
  },
  variants: {
    size: {
      "20": {
        root: "[--gd-avatar-s:var(--gd-avatar-size-20-box)] [--gd-avatar-o:var(--gd-avatar-group-size-20-overlap)] [--gd-avatar-r:var(--gd-avatar-group-size-20-ring)]",
      },
      "24": {
        root: "[--gd-avatar-s:var(--gd-avatar-size-24-box)] [--gd-avatar-o:var(--gd-avatar-group-size-24-overlap)] [--gd-avatar-r:var(--gd-avatar-group-size-24-ring)]",
      },
      "28": {
        root: "[--gd-avatar-s:var(--gd-avatar-size-28-box)] [--gd-avatar-o:var(--gd-avatar-group-size-28-overlap)] [--gd-avatar-r:var(--gd-avatar-group-size-28-ring)]",
      },
      "32": {
        root: "[--gd-avatar-s:var(--gd-avatar-size-32-box)] [--gd-avatar-o:var(--gd-avatar-group-size-32-overlap)] [--gd-avatar-r:var(--gd-avatar-group-size-32-ring)]",
      },
      "40": {
        root: "[--gd-avatar-s:var(--gd-avatar-size-40-box)] [--gd-avatar-o:var(--gd-avatar-group-size-40-overlap)] [--gd-avatar-r:var(--gd-avatar-group-size-40-ring)]",
      },
      "48": {
        root: "[--gd-avatar-s:var(--gd-avatar-size-48-box)] [--gd-avatar-o:var(--gd-avatar-group-size-48-overlap)] [--gd-avatar-r:var(--gd-avatar-group-size-48-ring)]",
      },
      "64": {
        root: "[--gd-avatar-s:var(--gd-avatar-size-64-box)] [--gd-avatar-o:var(--gd-avatar-group-size-64-overlap)] [--gd-avatar-r:var(--gd-avatar-group-size-64-ring)]",
      },
      "128": {
        root: "[--gd-avatar-s:var(--gd-avatar-size-128-box)] [--gd-avatar-o:var(--gd-avatar-group-size-128-overlap)] [--gd-avatar-r:var(--gd-avatar-group-size-128-ring)]",
      },
    },
  },
});

export type AvatarSize = "20" | "24" | "28" | "32" | "40" | "48" | "64" | "128";
export type AvatarType = "image" | "icon" | "text" | "crypto";

export interface AvatarProps {
  className?: string;
  style?: CSSProperties;
  /** 20, 24, 28, 32, 40, 48, 64 or 128 (t62u). Default 32. */
  size?: AvatarSize;
  /** image | icon | text | crypto (t62u). Default text. */
  type?: AvatarType;
  /** Background for icon and text: accent (black) or secondary (gray). Default secondary. */
  color?: "accent" | "secondary";
  /** Person or coin name: the accessible name and the letter fallback. */
  name?: string;
  /** Image URL (type image). */
  src?: string;
  /** Icon element (type icon) or coin icon element (type crypto), e.g. a web3icons token. */
  icon?: ReactNode;
  /** The letter (type text). Defaults to the first letter of name. */
  children?: ReactNode;
  /** Decorative avatar next to a visible name. */
  "aria-hidden"?: boolean;
}

export function Avatar({
  className,
  style,
  size = "32",
  type = "text",
  color = "secondary",
  name,
  src,
  icon,
  children,
  "aria-hidden": ariaHidden,
}: AvatarProps) {
  const [state, setState] = useState<"loading" | "loaded" | "error">("loading");
  const showImage = type === "image" && src && state !== "error";
  const fill = type === "crypto" || showImage ? "none" : color;
  const s = avatar({ size, color: fill });
  const letter = children ?? name?.trim().charAt(0) ?? "";
  const content = (
    <>
      {showImage ? (
        // biome-ignore lint/performance/noImgElement: framework-agnostic DS component; apps pass optimized URLs.
        <img
          src={src}
          alt=""
          className={s.image()}
          data-loaded={state === "loaded" ? "" : undefined}
          ref={(el) => {
            // An image cached before hydration never fires onLoad.
            if (el?.complete && el.naturalWidth > 0) setState("loaded");
          }}
          onLoad={() => setState("loaded")}
          onError={() => setState("error")}
        />
      ) : type === "icon" ? (
        <span className={s.icon()} aria-hidden="true">
          {icon}
        </span>
      ) : type === "crypto" ? (
        <span className={s.coin()} aria-hidden="true">
          {icon}
        </span>
      ) : (
        <span className={s.letter()} aria-hidden="true">
          {letter}
        </span>
      )}
    </>
  );
  if (ariaHidden)
    return (
      <span
        data-avatar=""
        data-type={type}
        aria-hidden="true"
        className={s.root({ className })}
        style={style}
      >
        {content}
      </span>
    );
  return (
    <span
      data-avatar=""
      data-type={type}
      role="img"
      aria-label={name}
      className={s.root({ className })}
      style={style}
    >
      {content}
    </span>
  );
}

export interface AvatarGroupProps {
  className?: string;
  style?: CSSProperties;
  /** Size for every avatar. Default 32. */
  size?: AvatarSize;
  /** Most avatars shown, counting the +N (t62u: up to 5). Default 5. */
  max?: 2 | 3 | 4 | 5;
  /** Group name, e.g. “Project members”. */
  "aria-label"?: string;
  /** Avatar elements. */
  children: ReactNode;
}

export function AvatarGroup({
  className,
  style,
  size = "32",
  max = 5,
  "aria-label": ariaLabel,
  children,
}: AvatarGroupProps) {
  const g = avatarGroup({ size });
  const items = Children.toArray(children).filter(
    isValidElement,
  ) as ReactElement<AvatarProps>[];
  const overflow = items.length > max;
  const shown = overflow ? items.slice(0, max - 1) : items;
  const rest = items.length - shown.length;
  return (
    // biome-ignore lint/a11y/useSemanticElements: a fieldset is for form controls; this is a visual group of avatars.
    <div
      role="group"
      aria-label={ariaLabel}
      data-avatar-group=""
      className={g.root({ className })}
      style={style}
    >
      {shown.map((item, i) => (
        <span key={item.key ?? i} className={g.item()}>
          <Avatar {...item.props} size={size} />
        </span>
      ))}
      {overflow && (
        <span className={g.item()}>
          <span
            data-avatar=""
            data-type="more"
            role="img"
            aria-label={`${rest} more`}
            className={avatar({ size, color: "none" }).root({
              className: g.more(),
            })}
          >
            <span className={avatar({ size }).letter()} aria-hidden="true">
              +{rest}
            </span>
          </span>
        </span>
      )}
    </div>
  );
}
