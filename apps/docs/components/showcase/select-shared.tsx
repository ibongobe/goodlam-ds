"use client";

import type { SelectSize } from "@goodlam/react";
import { IconUsers, IconWorldPin } from "@tabler/icons-react";
import { type ReactNode, useEffect, useRef } from "react";
import { muted } from "./primitive-shared";

export const SIZES: SelectSize[] = ["48", "44", "40", "36", "32", "28"];

export type SelectDemoState =
  | "default"
  | "hover"
  | "focus"
  | "open"
  | "loading"
  | "skeleton"
  | "disabled"
  | "danger";

export const STATES: SelectDemoState[] = [
  "default",
  "hover",
  "focus",
  "open",
  "loading",
  "skeleton",
  "disabled",
  "danger",
];

const ATTR: Partial<Record<SelectDemoState, [string, string]>> = {
  hover: ["data-hovered", "true"],
  focus: ["data-focused", "true"],
  open: ["aria-expanded", "true"],
};

/** Static demo of hover / focus / open: sets the attribute RAC sets on the trigger (screenshots cannot hover). */
export function ForcedState({
  state,
  children,
}: {
  state: SelectDemoState;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current?.querySelector("[data-select-trigger]");
    const a = ATTR[state];
    if (!el || !a) return;
    const prev = el.getAttribute(a[0]);
    el.setAttribute(a[0], a[1]);
    return () => {
      if (prev == null) el.removeAttribute(a[0]);
      else el.setAttribute(a[0], prev);
    };
  }, [state]);
  return (
    <div ref={ref} className="contents">
      {children}
    </div>
  );
}

export const stateProps = (state: SelectDemoState) => ({
  isPending: state === "loading",
  isSkeleton: state === "skeleton",
  isDisabled: state === "disabled",
  isInvalid: state === "danger",
  errorMessage: state === "danger" ? "Choose at least one option." : undefined,
});

export const iconWorld = <IconWorldPin stroke={1.5} />;
export const iconUsers = <IconUsers stroke={1.5} />;

export const COUNTRIES = [
  { id: "ru", label: "Russia" },
  { id: "kz", label: "Kazakhstan" },
  { id: "am", label: "Armenia" },
  { id: "ge", label: "Georgia" },
  { id: "rs", label: "Serbia", isDisabled: true },
];

export const PLAYERS = [
  { id: "1", label: "Анна Петрова", description: "Капитан" },
  { id: "2", label: "Борис Смирнов" },
  { id: "3", label: "Вера Ковалёва" },
  { id: "4", label: "Глеб Орлов", description: "Запасной" },
  { id: "5", label: "Дарья Лебедева" },
  { id: "6", label: "Егор Волков" },
  { id: "7", label: "Жанна Соколова" },
  { id: "8", label: "Захар Морозов" },
];

export function Caption({ children }: { children: ReactNode }) {
  return (
    <div className="mb-2 text-xs" style={muted}>
      {children}
    </div>
  );
}
