"use client";

import { Children, isValidElement, type ReactNode, useState } from "react";
import { Button } from "./button";
import { ICON_CHEVRON_RIGHT } from "./icons";

/**
 * Card surfaces. No 1px stroke: index-1 fill, card.shadow, radius 24 or 20.
 * Layouts: grid, bento, strip (right fade + peek), slider, featured, compact row.
 */
const SURFACE =
  "border-0 bg-(--gd-card-background-color) shadow-(--gd-card-shadow) text-(--gd-fg-color-default)";

export type CardRadius = "standard" | "compact";

export function Card({
  radius = "standard",
  layout = "surface",
  title,
  children,
  className,
}: {
  radius?: CardRadius;
  layout?:
    | "surface"
    | "grid"
    | "bento"
    | "strip"
    | "slider"
    | "featured"
    | "row";
  title?: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  if (layout === "row") radius = "compact";
  const box =
    radius === "compact"
      ? "rounded-(--gd-card-radius-compact) p-(--gd-card-padding-compact)"
      : "rounded-(--gd-card-radius-standard) p-(--gd-card-padding-standard)";
  return (
    <section
      data-card=""
      data-radius={radius}
      data-layout={layout}
      className={`${SURFACE} ${box} flex min-w-0 flex-col gap-3 ${className ?? ""}`}
    >
      {title != null && (
        <h2 className="text-(length:--gd-typography-size-body-secondary) leading-(--gd-typography-line-height-body-secondary) font-medium">
          {title}
        </h2>
      )}
      {children}
    </section>
  );
}

export function CardGrid({
  columns = 2,
  children,
}: {
  columns?: 2 | 3;
  children: ReactNode;
}) {
  const cols = columns === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2";
  return (
    <div
      data-card-layout="grid"
      data-columns={columns}
      className={`grid grid-cols-1 gap-(--gd-card-gap) ${cols}`}
    >
      {children}
    </div>
  );
}

export function CardBento({ children }: { children: ReactNode }) {
  return (
    <div
      data-card-layout="bento"
      className="grid grid-cols-2 gap-(--gd-card-gap) sm:grid-cols-3 [&>*:first-child]:col-span-2"
    >
      {children}
    </div>
  );
}

export function CardStrip({ children }: { children: ReactNode }) {
  return (
    <div data-card-layout="strip" className="relative">
      <div className="flex gap-(--gd-card-gap) overflow-x-auto pe-(--gd-card-peek) [&>*]:w-64 [&>*]:shrink-0">
        {children}
      </div>
      <div
        aria-hidden="true"
        data-card-fade=""
        className="pointer-events-none absolute inset-y-0 right-0 w-(--gd-card-peek) bg-[linear-gradient(to_right,transparent,var(--gd-card-fade-color))]"
      />
    </div>
  );
}

function slideKey(child: ReactNode): string {
  return isValidElement(child) && child.key != null
    ? String(child.key)
    : "slide";
}

export function CardSlider({
  children,
  title,
}: {
  children: ReactNode;
  title?: ReactNode;
}) {
  const items = Children.toArray(children);
  const keys = items.map(slideKey);
  const [active, setActive] = useState(keys[0]);
  const index = Math.max(0, keys.indexOf(active ?? ""));
  const last = items.length - 1;
  if (!items.length) return null;
  return (
    <div data-card-layout="slider">
      <div className="mb-2 flex items-center justify-between gap-2">
        {title}
        {last > 0 && (
          <div className="ms-auto flex gap-2">
            <Button
              variant="ghost"
              size="32"
              aria-label="Previous"
              iconBefore={
                <span className="block rotate-180">{ICON_CHEVRON_RIGHT}</span>
              }
              isDisabled={index === 0}
              onPress={() => setActive(keys[index - 1])}
            />
            <Button
              variant="ghost"
              size="32"
              aria-label="Next"
              iconBefore={ICON_CHEVRON_RIGHT}
              isDisabled={index === last}
              onPress={() => setActive(keys[index + 1])}
            />
          </div>
        )}
      </div>
      <div className="overflow-hidden">
        <div
          data-slide-track=""
          className="flex transition-transform duration-(--gd-card-transition-duration) ease-(--gd-card-transition-easing) motion-reduce:transition-none group-data-[motion=reduce]/motion:transition-none"
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {items.map((child, i) => (
            <div
              key={slideKey(child)}
              inert={i !== index}
              className="w-full min-w-0 shrink-0"
            >
              {child}
            </div>
          ))}
        </div>
      </div>
      {last > 0 && (
        <div className="mt-2 flex flex-wrap justify-center">
          <span className="sr-only" aria-live="polite" aria-atomic="true">
            Slide {index + 1} of {items.length}
          </span>
          {items.map((child, dot) => (
            <button
              key={slideKey(child)}
              type="button"
              data-dot=""
              aria-label={`Slide ${dot + 1}`}
              aria-current={dot === index ? "true" : undefined}
              className="grid size-(--gd-size-24) cursor-pointer place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-current"
              onClick={() => setActive(keys[dot])}
            >
              <span
                aria-hidden="true"
                className={`h-(--gd-size-8) rounded-full ${dot === index ? "w-(--gd-size-16) bg-(--gd-fg-color-default)" : "w-(--gd-size-8) bg-(--gd-fg-color-muted)"}`}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function CardFeatured({
  featured,
  children,
}: {
  featured: ReactNode;
  children: ReactNode;
}) {
  return (
    <div
      data-card-layout="featured"
      className="grid gap-(--gd-card-gap) lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]"
    >
      <div>{featured}</div>
      <div className="flex flex-col gap-(--gd-card-gap)">{children}</div>
    </div>
  );
}

export function CardRow({ children }: { children: ReactNode }) {
  return (
    <div data-card-layout="row" className="flex flex-col gap-(--gd-card-gap)">
      {children}
    </div>
  );
}
