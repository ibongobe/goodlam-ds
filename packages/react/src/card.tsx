"use client";

import { Children, isValidElement, type ReactNode, useState } from "react";
import { Button } from "./button";
import { MOTION_REDUCE_SPATIAL } from "./motion";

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

export function CardSlider({ children }: { children: ReactNode }) {
  const items = Children.toArray(children);
  const keys = items.map(slideKey);
  const [active, setActive] = useState(keys[0] ?? "slide");
  const index = Math.max(0, keys.indexOf(active));
  const last = Math.max(0, items.length - 1);
  return (
    <div data-card-layout="slider">
      <div className="overflow-hidden">
        <div
          className={`flex transition-transform duration-(--gd-card-transition-duration) ease-(--gd-card-transition-easing) ${MOTION_REDUCE_SPATIAL}`}
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {items.map((child) => (
            <div key={slideKey(child)} className="w-full shrink-0">
              {child}
            </div>
          ))}
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between gap-2">
        <Button
          variant="ghost"
          size="32"
          aria-label="Previous"
          isDisabled={index <= 0}
          onPress={() => {
            const prev = keys[Math.max(0, index - 1)];
            if (prev) setActive(prev);
          }}
        >
          Prev
        </Button>
        <div className="flex items-center gap-2">
          {items.map((child, dot) => (
            <button
              key={slideKey(child)}
              type="button"
              data-dot=""
              aria-label={`Slide ${dot + 1}`}
              aria-current={slideKey(child) === active ? "true" : undefined}
              className="size-2 rounded-full bg-(--gd-fg-color-muted) aria-[current=true]:bg-(--gd-fg-color-default)"
              onClick={() => setActive(slideKey(child))}
            />
          ))}
        </div>
        <Button
          variant="ghost"
          size="32"
          aria-label="Next"
          isDisabled={index >= last}
          onPress={() => {
            const next = keys[Math.min(last, index + 1)];
            if (next) setActive(next);
          }}
        >
          Next
        </Button>
      </div>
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
