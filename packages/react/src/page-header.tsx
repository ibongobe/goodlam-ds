"use client";

/** PageHeader (t72u): breadcrumbs, title, badges, actions and a meta line. */

import type { ReactNode } from "react";
import { useLayout } from "./layout-core";

export interface Breadcrumb {
  label: string;
  href?: string;
}

export interface PageHeaderProps {
  title: ReactNode;
  breadcrumbs?: Breadcrumb[];
  /** Status badges next to the title. */
  badges?: ReactNode;
  /** Meta line under the title (owner avatar, updated time). */
  meta?: ReactNode;
  /** Secondary actions from 1024 px. */
  actions?: ReactNode;
  /** What replaces `actions` below 1024 px, usually one overflow menu button. */
  compactActions?: ReactNode;
  /** The primary action from 768 px; on phones pass it to AppShell mobileAction. */
  primaryAction?: ReactNode;
}

export function PageHeader({
  title,
  breadcrumbs,
  badges,
  meta,
  actions,
  compactActions,
  primaryAction,
}: PageHeaderProps) {
  const { breakpoint } = useLayout();
  const wide = breakpoint === "desktop" || breakpoint === "wide";
  return (
    <header className="flex flex-col gap-2 pb-(--gl-header-gap)">
      {/* Phones: the top bar back button replaces the breadcrumbs (small link targets). */}
      {breadcrumbs && breadcrumbs.length > 0 && breakpoint !== "mobile" && (
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1.5 text-sm text-(--gd-fg-color-secondary)">
            {breadcrumbs.map((b, i) => {
              const last = i === breadcrumbs.length - 1;
              return (
                <li
                  key={`${b.label}${b.href ?? ""}`}
                  className="flex items-center gap-1.5"
                >
                  {last || !b.href ? (
                    <span
                      aria-current={last ? "page" : undefined}
                      className={last ? "text-(--gd-fg-color-default)" : ""}
                    >
                      {b.label}
                    </span>
                  ) : (
                    <a
                      href={b.href}
                      className="inline-flex min-h-6 items-center hover:text-(--gd-fg-color-default)"
                    >
                      {b.label}
                    </a>
                  )}
                  {!last && (
                    <span
                      aria-hidden="true"
                      className="text-(--gd-fg-color-muted)"
                    >
                      /
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
        </nav>
      )}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
          <h1 className="min-w-0 truncate font-semibold text-(length:--gd-layout-title-font-size) leading-(--gd-layout-title-line-height)">
            {title}
          </h1>
          {badges}
        </div>
        {(actions || compactActions || primaryAction) && (
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {wide ? actions : compactActions}
            {breakpoint !== "mobile" && primaryAction}
          </div>
        )}
      </div>
      {meta && (
        <div className="flex flex-wrap items-center gap-2 text-sm text-(--gd-fg-color-secondary)">
          {meta}
        </div>
      )}
    </header>
  );
}
