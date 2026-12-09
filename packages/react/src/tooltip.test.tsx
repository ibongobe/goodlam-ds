import { act, fireEvent, render, screen } from "@testing-library/react";
import axe from "axe-core";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Button } from "./button";
import {
  computeTooltipPosition,
  Tooltip,
  TooltipActions,
  TooltipBody,
  TooltipMedia,
  TooltipTitle,
} from "./tooltip";

const mouse = { pointerType: "mouse" };
const hover = (el: Element) => fireEvent.pointerOver(el, mouse);
const leave = (el: Element, to: Element | null = document.body) =>
  fireEvent.pointerOut(el, { ...mouse, relatedTarget: to });
const tab = () => fireEvent.keyDown(document.body, { key: "Tab" });

function Plain(props: Partial<Parameters<typeof Tooltip>[0]>) {
  return (
    <Tooltip content="Copy link" {...props}>
      <button type="button" aria-label="Copy">
        C
      </button>
    </Tooltip>
  );
}

function Rich(props: Partial<Parameters<typeof Tooltip>[0]>) {
  return (
    <Tooltip
      variant="rich"
      content={
        <>
          <TooltipMedia>
            <span data-testid="art" />
          </TooltipMedia>
          <TooltipTitle>Live scoreboard</TooltipTitle>
          <TooltipBody>Scores update every 10 seconds.</TooltipBody>
          <TooltipActions>
            <button type="button">Not now</button>
            <button type="button">Pin board</button>
          </TooltipActions>
        </>
      }
      {...props}
    >
      <button type="button">Scoreboard</button>
    </Tooltip>
  );
}

beforeEach(() => {
  vi.useFakeTimers();
  // Reset the shared warm-up between tests.
  vi.setSystemTime(Date.now() + 60_000);
});
afterEach(() => {
  vi.useRealTimers();
});

describe("Tooltip (plain)", () => {
  it("opens on hover after the delay; role tooltip described by the trigger; axe clean", async () => {
    const { container } = render(<Plain />);
    const trigger = screen.getByRole("button", { name: "Copy" });
    hover(trigger);
    act(() => vi.advanceTimersByTime(400));
    expect(screen.queryByRole("tooltip")).toBeNull();
    act(() => vi.advanceTimersByTime(150));
    const tip = screen.getByRole("tooltip");
    expect(tip).toHaveTextContent("Copy link");
    expect(trigger.getAttribute("aria-describedby")).toBe(tip.id);
    expect(tip.dataset.variant).toBe("plain");
    expect(tip.querySelector("[data-tooltip-arrow]")).not.toBeNull();
    // Rendered right after the trigger.
    expect(trigger.nextElementSibling).toBe(tip);
    vi.useRealTimers();
    const r = await axe.run(container);
    expect(r.violations).toEqual([]);
  });

  it("closes on pointer leave after closeDelay, and stays open while hovered", () => {
    render(<Plain />);
    const trigger = screen.getByRole("button", { name: "Copy" });
    hover(trigger);
    act(() => vi.advanceTimersByTime(500));
    const tip = screen.getByRole("tooltip");
    // Moving onto the tooltip keeps it open (WCAG 1.4.13 hoverable).
    leave(trigger, tip);
    act(() => vi.advanceTimersByTime(500));
    expect(screen.getByRole("tooltip")).toBeInTheDocument();
    leave(tip);
    act(() => vi.advanceTimersByTime(50));
    expect(screen.getByRole("tooltip")).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(60));
    expect(screen.queryByRole("tooltip")).toBeNull();
    expect(trigger).not.toHaveAttribute("aria-describedby");
  });

  it("keyboard focus opens at once; Escape and blur close", () => {
    render(<Plain />);
    const trigger = screen.getByRole("button", { name: "Copy" });
    tab();
    act(() => trigger.focus());
    expect(screen.getByRole("tooltip")).toBeInTheDocument();
    fireEvent.keyDown(trigger, { key: "Escape" });
    expect(screen.queryByRole("tooltip")).toBeNull();
    act(() => trigger.blur());
    tab();
    act(() => trigger.focus());
    expect(screen.getByRole("tooltip")).toBeInTheDocument();
    act(() => trigger.blur());
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("mouse focus does not open it; pressing the trigger hides it; touch never opens it", () => {
    render(<Plain />);
    const trigger = screen.getByRole("button", { name: "Copy" });
    fireEvent.pointerDown(trigger, mouse);
    act(() => trigger.focus());
    expect(screen.queryByRole("tooltip")).toBeNull();
    hover(trigger);
    act(() => vi.advanceTimersByTime(500));
    expect(screen.getByRole("tooltip")).toBeInTheDocument();
    fireEvent.pointerDown(trigger, mouse);
    expect(screen.queryByRole("tooltip")).toBeNull();
    leave(trigger);
    act(() => trigger.blur());
    fireEvent.pointerOver(trigger, { pointerType: "touch" });
    fireEvent.click(trigger);
    act(() => vi.advanceTimersByTime(1000));
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("controlled, disabled, maxWidth, arrow off, keeps the child's own aria-describedby", () => {
    const onOpenChange = vi.fn();
    const { rerender } = render(
      <Tooltip
        content="Archive"
        isOpen
        onOpenChange={onOpenChange}
        hasArrow={false}
        maxWidth={180}
        placement="bottom end"
      >
        <button type="button" aria-describedby="hint">
          A
        </button>
      </Tooltip>,
    );
    const tip = screen.getByRole("tooltip");
    expect(tip.querySelector("[data-tooltip-arrow]")).toBeNull();
    expect(tip.getAttribute("style")).toContain("--tt-max: 180px");
    expect(tip.dataset.placement).toBe("bottom");
    expect(screen.getByRole("button").getAttribute("aria-describedby")).toBe(
      `hint ${tip.id}`,
    );
    fireEvent.keyDown(document.body, { key: "Escape" });
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(screen.getByRole("tooltip")).toBeInTheDocument();
    rerender(
      <Tooltip content="Archive" isOpen isDisabled>
        <button type="button">A</button>
      </Tooltip>,
    );
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("shows one tooltip at a time and skips the delay while warm", () => {
    render(
      <>
        <Tooltip content="First">
          <button type="button">1</button>
        </Tooltip>
        <Tooltip content="Second">
          <button type="button">2</button>
        </Tooltip>
      </>,
    );
    const [a, b] = screen.getAllByRole("button") as [HTMLElement, HTMLElement];
    hover(a);
    act(() => vi.advanceTimersByTime(500));
    expect(screen.getByRole("tooltip")).toHaveTextContent("First");
    leave(a, b);
    hover(b);
    expect(screen.getAllByRole("tooltip")).toHaveLength(1);
    expect(screen.getByRole("tooltip")).toHaveTextContent("Second");
  });
});

describe("Tooltip (rich)", () => {
  it("non-modal dialog named by the title; trigger aria-expanded / aria-controls; axe clean", async () => {
    const { container } = render(<Rich />);
    const trigger = screen.getByRole("button", { name: "Scoreboard" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    hover(trigger);
    act(() => vi.advanceTimersByTime(300));
    const dlg = screen.getByRole("dialog", { name: "Live scoreboard" });
    expect(dlg).not.toHaveAttribute("aria-modal");
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(trigger.getAttribute("aria-controls")).toBe(dlg.id);
    expect(trigger).not.toHaveAttribute("aria-describedby");
    expect(
      dlg.querySelector("[data-tooltip-media] [data-testid=art]"),
    ).not.toBeNull();
    // Focus is not moved on open.
    expect(document.activeElement).not.toBe(dlg);
    vi.useRealTimers();
    const r = await axe.run(container);
    expect(r.violations).toEqual([]);
  });

  it("hover bridge: moving onto the panel keeps it open; leaving both closes after closeDelay", () => {
    render(<Rich />);
    const trigger = screen.getByRole("button", { name: "Scoreboard" });
    hover(trigger);
    act(() => vi.advanceTimersByTime(300));
    const pin = screen.getByRole("button", { name: "Pin board" });
    leave(trigger, pin);
    hover(pin);
    act(() => vi.advanceTimersByTime(1000));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    leave(pin);
    act(() => vi.advanceTimersByTime(250));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(60));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("keyboard: focus opens; the actions follow the trigger in Tab order; Escape returns focus", () => {
    render(<Rich />);
    const trigger = screen.getByRole("button", { name: "Scoreboard" });
    tab();
    act(() => trigger.focus());
    const dlg = screen.getByRole("dialog");
    const notNow = screen.getByRole("button", { name: "Not now" });
    expect(
      trigger.compareDocumentPosition(notNow) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(trigger.nextElementSibling).toBe(dlg);
    // Tab from the trigger into the panel.
    tab();
    act(() => notNow.focus());
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    fireEvent.keyDown(notNow, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it("closes when focus leaves the trigger and the panel", () => {
    render(
      <>
        <Rich />
        <button type="button">Next</button>
      </>,
    );
    const trigger = screen.getByRole("button", { name: "Scoreboard" });
    tab();
    act(() => trigger.focus());
    act(() => screen.getByRole("button", { name: "Pin board" }).focus());
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    act(() => screen.getByRole("button", { name: "Next" }).focus());
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("touch: a tap toggles it; a tap outside closes it", () => {
    render(
      <>
        <Rich />
        <p>Outside</p>
      </>,
    );
    const trigger = screen.getByRole("button", { name: "Scoreboard" });
    const touch = { pointerType: "touch" };
    fireEvent.pointerOver(trigger, touch);
    fireEvent.pointerDown(trigger, touch);
    fireEvent.click(trigger);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    fireEvent.pointerDown(trigger, touch);
    fireEvent.click(trigger);
    expect(screen.queryByRole("dialog")).toBeNull();
    fireEvent.pointerDown(trigger, touch);
    fireEvent.click(trigger);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    fireEvent.pointerDown(screen.getByText("Outside"), touch);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("aria-label names a rich tooltip without a title", () => {
    render(
      <Tooltip
        variant="rich"
        aria-label="Replay preview"
        defaultOpen
        content={<TooltipBody>Last 30 seconds.</TooltipBody>}
      >
        <button type="button">Replay</button>
      </Tooltip>,
    );
    expect(
      screen.getByRole("dialog", { name: "Replay preview" }),
    ).toBeInTheDocument();
  });
});

describe("Tooltip with a Goodlam Button trigger (RAC press handling)", () => {
  it("plain: keyboard focus opens and describes the Button; pressing it hides the tooltip", () => {
    render(
      <Tooltip content="Save draft">
        <Button>Save</Button>
      </Tooltip>,
    );
    const b = screen.getByRole("button", { name: "Save" });
    tab();
    act(() => b.focus());
    const tip = screen.getByRole("tooltip");
    expect(b.getAttribute("aria-describedby")).toContain(tip.id);
    fireEvent.pointerDown(b, mouse);
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("rich: a tap on the Button toggles the panel; aria-expanded follows", () => {
    render(
      <Tooltip
        variant="rich"
        aria-label="Details"
        content={<TooltipBody>Body</TooltipBody>}
      >
        <Button>Details</Button>
      </Tooltip>,
    );
    const b = screen.getByRole("button", { name: "Details" });
    const touch = { pointerType: "touch" };
    fireEvent.pointerOver(b, touch);
    fireEvent.pointerDown(b, touch);
    fireEvent.pointerUp(b, touch);
    fireEvent.click(b);
    expect(screen.getByRole("dialog", { name: "Details" })).toBeInTheDocument();
    expect(b).toHaveAttribute("aria-expanded", "true");
    fireEvent.pointerDown(b, touch);
    fireEvent.pointerUp(b, touch);
    fireEvent.click(b);
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

describe("computeTooltipPosition", () => {
  const vp = { vw: 800, vh: 600, arrowMin: 16 };
  const size = { width: 120, height: 26 };
  it("top center with the arrow on the trigger center", () => {
    const p = computeTooltipPosition(
      { top: 300, left: 400, width: 32, height: 32 },
      size,
      "top",
      vp,
    );
    expect(p).toEqual({ x: 356, y: 266, side: "top", arrow: 60 });
  });
  it("flips to the other side when there is no room", () => {
    const p = computeTooltipPosition(
      { top: 10, left: 400, width: 32, height: 32 },
      size,
      "top",
      vp,
    );
    expect(p.side).toBe("bottom");
    expect(p.y).toBe(50);
    const r = computeTooltipPosition(
      { top: 300, left: 760, width: 32, height: 32 },
      size,
      "right",
      vp,
    );
    expect(r.side).toBe("left");
  });
  it("shifts inside the viewport and clamps the arrow away from the corners", () => {
    const p = computeTooltipPosition(
      { top: 300, left: 0, width: 24, height: 24 },
      size,
      "top",
      vp,
    );
    expect(p.x).toBe(8);
    expect(p.arrow).toBe(16);
  });
  it("start / end alignment, mirrored in RTL", () => {
    const a = { top: 300, left: 400, width: 200, height: 32 };
    expect(computeTooltipPosition(a, size, "bottom start", vp).x).toBe(400);
    expect(computeTooltipPosition(a, size, "bottom end", vp).x).toBe(480);
    expect(
      computeTooltipPosition(a, size, "bottom start", { ...vp, rtl: true }).x,
    ).toBe(480);
    expect(
      computeTooltipPosition(a, { width: 120, height: 80 }, "left start", vp).y,
    ).toBe(300);
  });
});
