import { render } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { durationMs, TextMotion } from "./text-motion";

it("handles authored and compact CSS times", () => {
  expect(["320ms", ".32s", "0.2s", "0ms", "", "320"].map(durationMs)).toEqual([
    320, 320, 200, 0, 0, 0,
  ]);
});

it("plays once, cleans up replays and leaves reduced or long titles static", () => {
  const { container, rerender } = render(
    <div>
      <TextMotion>Title</TextMotion>
    </div>,
  );
  const el = container.querySelector<HTMLElement>("[data-text-motion]");
  if (!el) throw new Error("Missing TextMotion target");
  el.style.cssText =
    "--gd-motion-duration-slow:.32s;--gd-motion-duration-base:.2s;--gd-motion-distance-medium:8px;--gd-motion-easing-standard:ease;--gd-fg-color-brand:teal";
  const cancel = vi.fn();
  const animate = vi.fn(() => ({ cancel }) as unknown as Animation);
  el.animate = animate;
  const play = (n: number, reduce = false, title = "Title") =>
    rerender(
      <div data-motion={reduce ? "reduce" : "full"}>
        <TextMotion effect="slide-up" play={n}>
          {title}
        </TextMotion>
      </div>,
    );
  play(0);
  expect(animate).not.toHaveBeenCalled();
  play(1);
  expect(animate).toHaveBeenCalledWith(
    expect.any(Array),
    expect.objectContaining({ duration: 320 }),
  );
  play(1);
  play(2);
  expect(cancel).toHaveBeenCalledTimes(1);
  play(3, true);
  play(4, false, "x".repeat(121));
  expect(animate).toHaveBeenCalledTimes(2);
  expect(el.textContent).toHaveLength(121);
});

it.each([
  ["kinetic-center-build", "One more track", [0, 320, 640]],
  ["stagger-from-center", "A👨‍👩‍👧B", [320, 0, 320]],
  ["stagger-from-edges", "ABC", [0, 320, 0]],
  ["line-by-line-slide", "One\nTwo", [0, 160]],
  ["mask-reveal-up", "One\nTwo", [0, 160]],
  ["per-character-rise", "AB", [0, 160]],
  ["wave", "AB", [0, 160]],
  ["spring-scale-in", "One two", [0, 160]],
  ["depth-parallax-words", "One two", [0, 160]],
  ["typewriter", "AB", [0, 0]],
] as const)(
  "keeps a single accessible source and plays %s once",
  (effect, title, delays) => {
    const { container, rerender, unmount } = render(
      <TextMotion effect={effect}>{title}</TextMotion>,
    );
    const el = container.querySelector<HTMLElement>("[data-text-motion]");
    if (!el) throw new Error("Missing text");
    el.style.cssText =
      "--gd-motion-duration-slow:.32s;--gd-motion-duration-base:.2s;--gd-motion-distance-medium:8px;--gd-motion-distance-short:4px;--gd-motion-scale-enter:.96;--gd-motion-easing-emphasized:ease;--gd-motion-easing-standard:ease;--gd-fg-color-brand:teal";
    const original = Object.getOwnPropertyDescriptor(
      HTMLElement.prototype,
      "animate",
    );
    const observed: number[] = [];
    const times: number[] = [];
    const cancel = vi.fn();
    Object.defineProperty(HTMLElement.prototype, "animate", {
      configurable: true,
      value(
        this: HTMLElement,
        _frames: Keyframe[],
        opts: KeyframeAnimationOptions,
      ) {
        if (this.parentElement?.closest('[aria-hidden="true"]')) {
          observed.push(opts.delay ?? 0);
          times.push(Number(opts.duration));
        }
        return { cancel };
      },
    });
    try {
      rerender(
        <TextMotion effect={effect} play={1}>
          {title}
        </TextMotion>,
      );
      expect(observed).toEqual(delays);
      if (effect === "typewriter") expect(times).toEqual([260, 520]);
      expect(el.firstElementChild?.textContent).toBe(title);
      expect(el.querySelectorAll('[aria-hidden="true"]')).toHaveLength(1);
      rerender(
        <TextMotion effect={effect} play={0}>
          {title}
        </TextMotion>,
      );
      expect(el.children).toHaveLength(1);
      expect(cancel).toHaveBeenCalled();
    } finally {
      unmount();
      if (original)
        Object.defineProperty(HTMLElement.prototype, "animate", original);
      else Reflect.deleteProperty(HTMLElement.prototype, "animate");
    }
  },
);
