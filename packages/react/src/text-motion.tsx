"use client";
import { useEffect, useRef } from "react";
import { useReducedMotion } from "./motion";

export const TEXT_EFFECTS = [
  "kinetic-center-build",
  "line-by-line-slide",
  "mask-reveal-up",
  "depth-parallax-words",
  "spring-scale-in",
  "per-character-rise",
  "stagger-from-center",
  "stagger-from-edges",
  "typewriter",
  "wave",
  "blur-reveal",
  "special",
  "shimmer",
  "highlight",
  "slide-up",
  "marquee",
  "words-stagger",
  "signature",
  "randomized",
  "gradient-wave",
] as const;
export type TextEffect = (typeof TEXT_EFFECTS)[number];

// Bundlers can shorten 320ms to .32s in CSS custom properties.
export function durationMs(value: string) {
  const match = /^(\d*\.?\d+)(ms|s)$/.exec(value.trim());
  return match ? Number(match[1]) * (match[2] === "s" ? 1000 : 1) : 0;
}

export function TextMotion({
  children,
  effect = "blur-reveal",
  play = 0,
}: {
  children: string;
  effect?: TextEffect;
  /** Increment to replay. Static by default. */
  play?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  const previous = useRef(0);
  useEffect(() => {
    const el = ref.current;
    const replay = play !== previous.current;
    previous.current = play;
    if (
      !el ||
      !play ||
      !replay ||
      reduce ||
      el.closest('[data-motion="reduce"]') ||
      !el.animate ||
      !children.trim() ||
      children.length > 120 ||
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const style = getComputedStyle(el);
    const token = (name: string) =>
      style.getPropertyValue(`--gd-${name}`).trim();
    const duration = durationMs(token("motion-duration-slow"));
    const base = durationMs(token("motion-duration-base"));
    const easing = token("motion-easing-standard");
    const distance = token("motion-distance-medium");
    const brand = token("fg-color-brand");
    if (!duration || !base || !easing || !distance || !brand) return;
    const animations: Animation[] = [];
    const run = (
      node: Element,
      frames: Keyframe[],
      delay = 0,
      time = duration,
      curve = easing,
    ) => {
      const animation = node.animate(frames, {
        duration: time,
        delay,
        easing: curve,
        fill: "backwards",
      });
      animations.push(animation);
      return animation;
    };
    const cleanups: Array<() => void> = [];
    const cleanup = () => {
      for (const a of animations) a.cancel();
      for (const f of cleanups) f();
    };
    const end = { opacity: 1, transform: "none" };
    switch (effect) {
      case "blur-reveal":
        run(el, [
          {
            opacity: 0,
            filter: `blur(${token("motion-distance-short")})`,
          },
          { opacity: 1, filter: "blur(0)" },
        ]);
        break;
      case "slide-up":
        run(el, [{ opacity: 0, transform: `translateY(${distance})` }, end]);
        break;
      case "marquee":
        run(
          el,
          [
            { transform: "translateY(0)", opacity: 1 },
            { transform: "translateY(-100%)", opacity: 0, offset: 0.49 },
            { transform: "translateY(100%)", opacity: 0, offset: 0.5 },
            end,
          ],
          0,
          duration * 2,
        );
        break;
      case "signature":
        run(
          el,
          [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)" }],
          0,
          duration * 2,
        );
        break;
      case "highlight": {
        const mark =
          "linear-gradient(color-mix(in srgb, " +
          brand +
          " 20%, transparent),color-mix(in srgb, " +
          brand +
          " 20%, transparent))";
        run(
          el,
          [
            {
              backgroundSize: "0% 100%",
              backgroundImage: mark,
              backgroundRepeat: "no-repeat",
            },
            {
              backgroundSize: "100% 100%",
              backgroundImage: mark,
              backgroundRepeat: "no-repeat",
              backgroundPosition: "0% 0",
              offset: 0.7,
            },
            {
              backgroundSize: "0% 100%",
              backgroundImage: mark,
              backgroundRepeat: "no-repeat",
              backgroundPosition: "100% 0",
            },
          ],
          0,
          duration * 2,
        );
        break;
      }
      case "shimmer":
      case "gradient-wave": {
        const ink = style.color;
        const gradient =
          effect === "shimmer"
            ? `linear-gradient(105deg,${ink} 40%,${brand} 50%,${ink} 60%)`
            : `linear-gradient(115deg,${ink} 32%,${brand} 42%,${ink} 50%,${brand} 58%,${ink} 68%)`;
        const paint = {
          backgroundImage: gradient,
          backgroundClip: "text",
          backgroundSize: "300% 100%",
          color: "transparent",
        };
        if (
          CSS.supports("background-clip", "text") &&
          !window.matchMedia?.("(forced-colors: active)").matches
        )
          run(
            el,
            [
              { ...paint, backgroundPosition: "100% 0" },
              { ...paint, backgroundPosition: "0% 0" },
            ],
            0,
            duration * 3,
          );
        break;
      }
      case "kinetic-center-build":
      case "line-by-line-slide":
      case "mask-reveal-up":
      case "depth-parallax-words":
      case "spring-scale-in":
      case "per-character-rise":
      case "stagger-from-center":
      case "stagger-from-edges":
      case "typewriter":
      case "wave":
      case "randomized":
      case "special":
      case "words-stagger": {
        const kinetic = effect === "kinetic-center-build";
        const lines =
          effect === "line-by-line-slide" || effect === "mask-reveal-up";
        const words =
          kinetic ||
          effect === "words-stagger" ||
          effect === "depth-parallax-words" ||
          effect === "spring-scale-in";
        const letters = !words && !lines;
        const shuffled = effect === "special" || effect === "randomized";
        if (
          letters &&
          (!Intl.Segmenter ||
            /[\p{Script=Arabic}\p{Script=Syriac}\p{Script=Devanagari}]/u.test(
              children,
            ))
        )
          break;
        const units = lines
          ? children.split("\n")
          : words
            ? children.split(/(\s+)/u)
            : Array.from(
                new Intl.Segmenter(undefined, {
                  granularity: "grapheme",
                }).segment(children),
                (x) => x.segment,
              );
        const count = units.filter((x) => x.trim()).length;
        if (
          (kinetic && (count < 2 || count > 6 || style.direction === "rtl")) ||
          (lines && (count < 2 || count > 4 || count !== units.length)) ||
          (letters && !shuffled && count > 32)
        )
          break;
        const short = token("motion-distance-short");
        const scale = token("motion-scale-enter");
        const spring = token("motion-easing-emphasized");
        if (
          (!short &&
            (kinetic ||
              effect === "mask-reveal-up" ||
              effect === "depth-parallax-words" ||
              effect === "wave")) ||
          (!scale &&
            (effect === "depth-parallax-words" ||
              effect === "spring-scale-in")) ||
          (!spring && effect === "spring-scale-in")
        )
          break;
        const overlay = document.createElement("span");
        overlay.setAttribute("aria-hidden", "true");
        overlay.style.cssText =
          "position:absolute;inset:0;pointer-events:none;user-select:none";
        const source = el.firstElementChild;
        if (!source) break;
        el.append(overlay);
        cleanups.push(() => overlay.remove());
        const ranks = units.map((_, i) => i);
        if (shuffled)
          for (let i = ranks.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [ranks[i], ranks[j]] = [ranks[j] ?? j, ranks[i] ?? i];
          }
        const segments: HTMLSpanElement[] = [];
        for (const unit of units) {
          if (!unit.trim()) {
            overlay.append(unit);
            continue;
          }
          const span = document.createElement("span");
          span.textContent = unit;
          if (lines) {
            const row = document.createElement("span");
            row.style.display = "block";
            if (effect === "mask-reveal-up") row.style.overflow = "hidden";
            span.style.display = "block";
            row.append(span);
            overlay.append(row);
          } else {
            if (!shuffled && effect !== "typewriter")
              span.style.cssText = "display:inline-block;max-width:100%";
            overlay.append(span);
          }
          segments.push(span);
        }
        // Measure the final layout once. Shift the same track as each word joins.
        if (kinetic) {
          // Check wrapping on the unmodified text. Inline blocks can lose kerning
          // and wrap a word even when the authored title fits on a single line.
          overlay.style.whiteSpace = "nowrap";
          overlay.style.overflow = "hidden";
          const boxes = segments.map((span) => span.getBoundingClientRect());
          const last = boxes.at(-1);
          if (
            !last ||
            source.getClientRects().length > 1 ||
            boxes.some((box) => box.top !== last.top)
          ) {
            overlay.remove();
            break;
          }
          const frames = boxes.map((box) => ({
            transform: `translateX(${(last.right - box.right) / 2}px)`,
            easing,
          }));
          run(
            overlay,
            frames,
            duration - base,
            duration * (count - 1),
            "linear",
          );
        }
        const total = kinetic ? duration * (count - 1) + base : duration + base;
        segments.forEach((span, i) => {
          const middle = (count - 1) / 2;
          const radius = Math.abs(i - middle);
          let delay = (i * duration) / count;
          if (shuffled) delay = ((ranks[i] ?? i) * duration) / units.length;
          if (effect === "stagger-from-center")
            delay = ((radius - (middle % 1)) * duration) / Math.max(1, middle);
          if (effect === "stagger-from-edges")
            delay = ((middle - radius) * duration) / Math.max(1, middle);
          if (kinetic) {
            run(
              span,
              [
                {
                  opacity: 0,
                  transform: `translateX(${distance})`,
                  filter: `blur(${short})`,
                },
                { ...end, filter: "blur(0)" },
              ],
              i * duration,
              base,
            );
          } else if (effect === "typewriter") {
            run(
              span,
              [{ opacity: 0 }, { opacity: 0 }],
              0,
              ((i + 1) * total) / count,
            );
          } else if (effect === "wave") {
            run(
              span,
              [
                { transform: "none" },
                { transform: `translateY(-${short})` },
                { transform: "none" },
              ],
              delay,
              base,
            );
          } else if (effect === "spring-scale-in") {
            run(
              span,
              [{ opacity: 0, transform: `scale(${scale})` }, end],
              delay,
              base,
              spring,
            );
          } else if (
            effect === "depth-parallax-words" ||
            effect === "mask-reveal-up"
          ) {
            const transform = lines
              ? "translateY(100%)"
              : `translateY(${distance}) scale(${scale})`;
            run(
              span,
              [
                { opacity: 0, transform, filter: `blur(${short})` },
                { ...end, filter: "blur(0)" },
              ],
              delay,
              base,
            );
          } else if (!shuffled) {
            const transform = lines
              ? `translateX(-${distance})`
              : `translateY(${distance})`;
            run(span, [{ opacity: 0, transform }, end], delay, base);
          } else if (effect === "special") {
            span.style.cssText = "position:relative";
            const symbol = document.createElement("span");
            symbol.style.cssText = `position:absolute;inset:0;color:${brand}`;
            symbol.textContent = ["#", "*", "+", "/"][i % 4] ?? "#";
            span.append(symbol);
            run(
              span,
              [{ color: "transparent" }, { color: "transparent" }],
              0,
              delay + base,
            );
            run(
              symbol,
              [{ opacity: 1 }, { opacity: 0 }],
              0,
              delay + base,
            ).onfinish = () => symbol.remove();
          } else run(span, [{ opacity: 0 }, { opacity: 1 }], delay, base);
        });
        run(source, [{ opacity: 0 }, { opacity: 0 }], 0, total).onfinish = () =>
          overlay.remove();
        break;
      }
    }
    return cleanup;
  }, [children, effect, play, reduce]);
  return (
    <span
      style={{
        display: "inline-block",
        maxWidth: "100%",
        verticalAlign: "bottom",
        overflow: effect === "marquee" ? "hidden" : "visible",
        whiteSpace:
          effect === "line-by-line-slide" || effect === "mask-reveal-up"
            ? "pre-line"
            : undefined,
        overflowWrap: "anywhere",
      }}
    >
      <span
        data-text-motion={effect}
        ref={ref}
        style={{ display: "block", position: "relative" }}
      >
        <span>{children}</span>
      </span>
    </span>
  );
}
