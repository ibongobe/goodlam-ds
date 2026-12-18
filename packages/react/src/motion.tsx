"use client";

import {
  type CSSProperties,
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useLayoutEffect,
  useState,
} from "react";

/**
 * Goodlam Motion. Presets are the only public animation API.
 * Durations, easings, distances and scales are --gd-motion-* tokens.
 * prefers-reduced-motion and MotionProvider drop spatial transforms and
 * collapse motion.duration.* to 0ms.
 */
export const MOTION_PRESETS = [
  "fade",
  "scale-fade",
  "slide-up",
  "slide-down",
  "collapse",
  "press",
  "popover",
  "tooltip",
  "tabs-indicator",
] as const;

export type MotionPreset = (typeof MOTION_PRESETS)[number];

/** Spatial motion is removed when the OS or MotionProvider asks for less motion. */
export const MOTION_REDUCE_SPATIAL =
  "motion-reduce:transform-none group-data-[motion=reduce]/motion:transform-none";

const MotionContext = createContext(false);

function useOsReducedMotion(): boolean {
  const [os, setOs] = useState(false);
  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setOs(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);
  return os;
}

export function useReducedMotion(): boolean {
  const forced = useContext(MotionContext);
  const os = useOsReducedMotion();
  return forced || os;
}

const ZERO_DURATION = {
  "--gd-motion-duration-fast": "0ms",
  "--gd-motion-duration-base": "0ms",
  "--gd-motion-duration-slow": "0ms",
} as CSSProperties;

export function MotionProvider({
  children,
  reduceMotion = false,
}: {
  children: ReactNode;
  /** Product setting. The OS preference is honored even when this is false. */
  reduceMotion?: boolean;
}) {
  const os = useOsReducedMotion();
  const reduce = reduceMotion || os;
  return (
    <MotionContext.Provider value={reduce}>
      <div
        className="group/motion contents"
        data-motion={reduce ? "reduce" : "full"}
        style={reduce ? ZERO_DURATION : undefined}
      >
        {children}
      </div>
    </MotionContext.Provider>
  );
}

const SHELL = [
  "transition-[opacity,transform,grid-template-rows] duration-(--m-dur) ease-(--m-ease)",
  MOTION_REDUCE_SPATIAL,
  "data-[state=exit]:opacity-0 data-[state=enter]:opacity-100",
].join(" ");

const PRESET_CLASS: Record<MotionPreset, string> = {
  fade: "[--m-dur:var(--gd-motion-duration-base)] [--m-ease:var(--gd-motion-easing-emphasized)]",
  "scale-fade":
    "[--m-dur:var(--gd-motion-duration-base)] [--m-ease:var(--gd-motion-easing-emphasized)] data-[state=exit]:scale-(--gd-motion-scale-enter)",
  "slide-up":
    "[--m-dur:var(--gd-motion-duration-base)] [--m-ease:var(--gd-motion-easing-emphasized)] data-[state=exit]:translate-y-(--gd-motion-distance-medium)",
  "slide-down":
    "[--m-dur:var(--gd-motion-duration-base)] [--m-ease:var(--gd-motion-easing-emphasized)] data-[state=exit]:-translate-y-(--gd-motion-distance-medium)",
  collapse:
    "[--m-dur:var(--gd-motion-duration-base)] [--m-ease:var(--gd-motion-easing-emphasized)] grid data-[state=exit]:grid-rows-[0fr] data-[state=enter]:grid-rows-[1fr]",
  press:
    "[--m-dur:var(--gd-motion-duration-fast)] [--m-ease:var(--gd-motion-easing-standard)] data-[state=exit]:scale-(--gd-motion-scale-pressed)",
  popover:
    "[--m-dur:var(--gd-motion-duration-base)] [--m-ease:var(--gd-motion-easing-emphasized)] data-[state=exit]:translate-y-(--gd-motion-distance-short) data-[state=exit]:duration-(--gd-motion-duration-fast)",
  tooltip:
    "[--m-dur:var(--gd-motion-duration-base)] [--m-ease:var(--gd-motion-easing-emphasized)] data-[state=exit]:translate-y-(--gd-motion-distance-short) data-[state=exit]:duration-(--gd-motion-duration-fast)",
  "tabs-indicator":
    "[--m-dur:var(--gd-motion-duration-base)] [--m-ease:var(--gd-motion-easing-emphasized)]",
};

export interface MotionProps {
  /** Named preset. A duration or easing string is not part of this API. */
  preset: MotionPreset;
  /** When false, the exit preset plays and the node unmounts. */
  present?: boolean;
  children?: ReactNode;
  className?: string;
}

export function Motion({
  preset = "fade",
  present = true,
  children,
  className,
}: MotionProps) {
  const reduce = useReducedMotion();
  const [mounted, setMounted] = useState(present);
  const [state, setState] = useState<"enter" | "exit">(
    present ? "enter" : "exit",
  );

  useLayoutEffect(() => {
    if (present) {
      setMounted(true);
      if (reduce) {
        setState("enter");
        return;
      }
      setState("exit");
      const id = requestAnimationFrame(() => setState("enter"));
      return () => cancelAnimationFrame(id);
    }
    setState("exit");
    if (reduce) setMounted(false);
  }, [present, reduce]);

  if (!mounted) return null;
  return (
    <div
      data-preset={preset}
      data-state={state}
      className={[SHELL, PRESET_CLASS[preset], className]
        .filter(Boolean)
        .join(" ")}
      onTransitionEnd={(event) => {
        if (event.target !== event.currentTarget) return;
        if (!present) setMounted(false);
      }}
    >
      {preset === "collapse" ? (
        <div className="min-h-0 overflow-hidden">{children}</div>
      ) : (
        children
      )}
    </div>
  );
}
