"use client";

/** Card (t72u): one surface, or a header strip with a nested inner card (KPI). */

import { type CSSProperties, type ReactNode, useId } from "react";

export interface CardProps {
  title?: ReactNode;
  icon?: ReactNode;
  /** Right side of the card header (a menu button, a link, a Tabs switch). */
  actions?: ReactNode;
  /** default: one surface. strip: a header strip with a nested inner card (KPI). */
  variant?: "default" | "strip";
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
  /** Section element with an accessible name from the title. */
  "aria-label"?: string;
}

export function Card({
  title,
  icon,
  actions,
  variant = "default",
  children,
  className,
  style,
  "aria-label": ariaLabel,
}: CardProps) {
  const id = useId();
  const header = (title || actions) && (
    <div className="flex min-h-6 items-center gap-2">
      {icon && (
        <span
          aria-hidden="true"
          className="grid size-5 place-items-center text-(--gd-fg-color-secondary) [&>svg]:size-4"
        >
          {icon}
        </span>
      )}
      {title && (
        <h2
          id={id}
          className={`min-w-0 flex-1 truncate text-sm ${variant === "strip" ? "text-(--gd-fg-color-secondary)" : "font-semibold"}`}
        >
          {title}
        </h2>
      )}
      {actions && (
        <div className="ms-auto flex items-center gap-1">{actions}</div>
      )}
    </div>
  );
  const labelled = ariaLabel
    ? { "aria-label": ariaLabel }
    : title
      ? { "aria-labelledby": id }
      : {};
  if (variant === "strip")
    return (
      <section
        {...labelled}
        className={`flex min-w-0 flex-col gap-1 rounded-(--gl-card-r) border-(length:--gl-card-bw) border-(--gl-card-bd) bg-(--gl-strip-bg) p-1 ${className ?? ""}`}
        style={style}
      >
        {header && <div className="px-2 py-1">{header}</div>}
        <div className="flex min-w-0 flex-1 flex-col gap-2 rounded-(--gl-inner-r) border-(length:--gl-inner-bw) border-(--gl-card-bd) bg-(--gl-card-bg) p-(--gl-card-p)">
          {children}
        </div>
      </section>
    );
  return (
    <section
      {...labelled}
      className={`flex min-w-0 flex-col gap-3 rounded-(--gl-card-r) border-(length:--gl-card-bw) border-(--gl-card-bd) bg-(--gl-card-bg) p-(--gl-card-p) ${className ?? ""}`}
      style={style}
    >
      {header}
      {children}
    </section>
  );
}
