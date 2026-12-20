import { fireEvent, render, screen } from "@testing-library/react";
import axe from "axe-core";
import { describe, expect, it, vi } from "vitest";
import { TextArea } from "./textarea";

function press(el: Element, type: "pointerdown" | "mousedown" = "pointerdown") {
  const EventCtor = type === "pointerdown" ? PointerEvent : MouseEvent;
  const event = new EventCtor(type, { bubbles: true, cancelable: true });
  el.dispatchEvent(event);
  return event;
}

describe("TextArea", () => {
  it("pressing the field box focuses the textarea; the resize handle keeps the press", () => {
    render(<TextArea label="Comment" />);
    const area = screen.getByRole("textbox");
    const field = area.parentElement as HTMLElement;
    expect(area.className).toContain("h-full");
    expect(area.className).toContain("min-w-0");
    expect(field.className).toContain("cursor-text");

    const edge = press(field);
    expect(edge.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(area);

    area.blur();
    press(field, "mousedown");
    expect(document.activeElement).toBe(area);

    area.blur();
    const handle = screen.getByRole("separator", { name: "Resize" });
    press(handle);
    expect(document.activeElement).not.toBe(area);
  });

  it("a disabled textarea does not focus from a press on the box", () => {
    render(<TextArea label="Comment" isDisabled />);
    const area = screen.getByRole("textbox");
    const down = press(area.parentElement as HTMLElement);
    expect(down.defaultPrevented).toBe(false);
    expect(document.activeElement).not.toBe(area);
  });

  it("is a multi-line textbox named by its label", () => {
    render(<TextArea label="Comment" placeholder="Write a comment" />);
    const area = screen.getByLabelText("Comment");
    expect(area.tagName).toBe("TEXTAREA");
    expect(area).toHaveAttribute("placeholder", "Write a comment");
  });

  it("links the helper text as the description", () => {
    render(<TextArea label="Comment" description="Visible to your team." />);
    expect(screen.getByRole("textbox")).toHaveAccessibleDescription(
      "Visible to your team.",
    );
  });

  it("accepts typed values (controlled and uncontrolled)", () => {
    render(<TextArea label="Comment" defaultValue="Hi" />);
    const area = screen.getByRole("textbox") as HTMLTextAreaElement;
    expect(area.value).toBe("Hi");
    fireEvent.change(area, { target: { value: "Hello" } });
    expect(area.value).toBe("Hello");
  });

  it("label can be hidden visually and stays the accessible name", () => {
    render(<TextArea label="Comment" isLabelHidden />);
    const label = screen.getByText("Comment");
    expect(label.closest("[data-label]")?.className ?? "").toContain("sr-only");
    expect(
      screen.getByRole("textbox", { name: "Comment" }),
    ).toBeInTheDocument();
  });

  it("works without a label when aria-label is given", () => {
    const { container } = render(<TextArea aria-label="Notes" />);
    expect(container.querySelector("label")).toBeNull();
    expect(screen.getByRole("textbox", { name: "Notes" })).toBeInTheDocument();
  });

  describe("counter", () => {
    it("is shown only when maxLength is set", () => {
      const none = render(<TextArea label="Comment" defaultValue="Hello" />);
      expect(none.container.querySelector("[data-counter]")).toBeNull();
      none.unmount();
      const { container } = render(
        <TextArea label="Comment" defaultValue="Hello" maxLength={200} />,
      );
      const counter = container.querySelector("[data-counter]");
      expect(counter).toHaveTextContent("5/200");
      expect(counter).not.toHaveAttribute("data-exceeded");
    });

    it("updates while typing and is part of the description", () => {
      const { container } = render(
        <TextArea label="Comment" maxLength={10} description="Be brief." />,
      );
      fireEvent.change(screen.getByRole("textbox"), {
        target: { value: "abcd" },
      });
      expect(container.querySelector("[data-counter]")).toHaveTextContent(
        "4/10",
      );
      expect(screen.getByRole("textbox")).toHaveAccessibleDescription(
        "Be brief. 4 of 10 characters",
      );
    });

    it("soft limit: typing past maxLength turns the counter and the field danger", () => {
      const { container } = render(
        <TextArea label="Comment" maxLength={5} defaultValue="abc" />,
      );
      const area = screen.getByRole("textbox");
      expect(area).not.toHaveAttribute("maxlength");
      expect(area).not.toHaveAttribute("aria-invalid", "true");
      fireEvent.change(area, { target: { value: "abcdefg" } });
      expect(container.querySelector("[data-counter]")).toHaveAttribute(
        "data-exceeded",
      );
      expect(container.querySelector("[data-counter]")).toHaveTextContent(
        "7/5",
      );
      expect(area).toHaveAttribute("aria-invalid", "true");
      expect(container.firstElementChild).toHaveAttribute("data-invalid");
    });

    it("isLimitEnforced also sets the native maxlength", () => {
      render(<TextArea label="Comment" maxLength={5} isLimitEnforced />);
      expect(screen.getByRole("textbox")).toHaveAttribute("maxlength", "5");
    });

    it("sits at the right of the helper row, also without a helper", () => {
      const { container } = render(<TextArea label="Comment" maxLength={50} />);
      const counter = container.querySelector("[data-counter]");
      expect(counter?.className).toContain("ml-auto");
      expect(counter?.parentElement?.children).toHaveLength(1);
    });
  });

  it("danger: aria-invalid and the error message replaces the helper", () => {
    render(
      <TextArea
        label="Comment"
        isInvalid
        description="Visible to your team."
        errorMessage="Write at least 20 characters."
      />,
    );
    const area = screen.getByRole("textbox");
    expect(area).toHaveAttribute("aria-invalid", "true");
    expect(area).toHaveAccessibleDescription("Write at least 20 characters.");
    expect(screen.queryByText("Visible to your team.")).toBeNull();
  });

  it("disabled disables the textarea and hides the handle", () => {
    const { container } = render(<TextArea label="Comment" isDisabled />);
    expect(screen.getByRole("textbox")).toBeDisabled();
    expect(container.querySelector("[data-handle]")).toBeNull();
  });

  it("loading: spinner and aria-busy, stays editable", () => {
    const { container } = render(<TextArea label="Comment" isPending />);
    expect(screen.getByRole("textbox")).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("textbox")).not.toBeDisabled();
    expect(container.querySelector("[data-spinner]")).not.toBeNull();
  });

  it("skeleton is disabled, has no handle and is hidden from assistive tech", () => {
    const { container } = render(
      <TextArea label="Comment" isSkeleton maxLength={10} />,
    );
    const root = container.firstElementChild;
    expect(root).toHaveAttribute("data-skeleton");
    expect(root).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelector("textarea")).toBeDisabled();
    expect(container.querySelector("[data-handle]")).toBeNull();
  });

  describe("resize handle", () => {
    it("is a focusable horizontal separator with a 24 px hit area", () => {
      render(<TextArea label="Comment" />);
      const handle = screen.getByRole("separator", { name: "Resize" });
      expect(handle).toHaveAttribute("aria-orientation", "horizontal");
      expect(handle).toHaveAttribute("tabindex", "0");
      expect(handle.className).toContain(
        "size-(--gd-text-area-handle-hit-size)",
      );
      expect(handle.className).toContain("cursor-ns-resize");
    });

    it("isResizable={false} removes it", () => {
      render(<TextArea label="Comment" isResizable={false} />);
      expect(screen.queryByRole("separator")).toBeNull();
    });

    it("the keyboard resizes: ArrowDown grows, ArrowUp shrinks, and onHeightChange reports", () => {
      const onHeightChange = vi.fn();
      render(
        <TextArea
          label="Comment"
          defaultHeight={100}
          onHeightChange={onHeightChange}
        />,
      );
      const handle = screen.getByRole("separator");
      // jsdom has no layout: give the field a real box.
      const field = handle.parentElement as HTMLElement;
      Object.defineProperty(field, "offsetHeight", {
        configurable: true,
        get: () => Number.parseFloat(field.style.getPropertyValue("--ta-h")),
      });
      fireEvent.keyDown(handle, { key: "ArrowDown" });
      expect(onHeightChange).toHaveBeenLastCalledWith(120);
      expect(field.style.getPropertyValue("--ta-h")).toBe("120px");
      fireEvent.keyDown(handle, { key: "ArrowUp" });
      expect(onHeightChange).toHaveBeenLastCalledWith(100);
      expect(handle).toHaveAttribute("aria-valuenow", "100");
    });

    it("pointer drag follows the pointer", () => {
      const onHeightChange = vi.fn();
      render(
        <TextArea
          label="Comment"
          defaultHeight={100}
          onHeightChange={onHeightChange}
        />,
      );
      const handle = screen.getByRole("separator");
      const field = handle.parentElement as HTMLElement;
      Object.defineProperty(field, "offsetHeight", {
        configurable: true,
        get: () => Number.parseFloat(field.style.getPropertyValue("--ta-h")),
      });
      handle.setPointerCapture = vi.fn();
      fireEvent.pointerDown(handle, { clientY: 200, button: 0, pointerId: 1 });
      expect(handle).toHaveAttribute("data-dragging");
      fireEvent.pointerMove(handle, { clientY: 260, pointerId: 1 });
      expect(onHeightChange).toHaveBeenLastCalledWith(160);
      fireEvent.pointerUp(handle, { pointerId: 1 });
      expect(handle).not.toHaveAttribute("data-dragging");
    });
  });

  it("min and max height props override the tokens; the defaults are the tokens", () => {
    const def = render(<TextArea label="Comment" />);
    const f1 = def.container.querySelector("[data-handle]")
      ?.parentElement as HTMLElement;
    expect(f1.style.getPropertyValue("--ta-min")).toBe(
      "var(--gd-text-area-height-min)",
    );
    expect(f1.style.getPropertyValue("--ta-max")).toBe(
      "var(--gd-text-area-height-max)",
    );
    def.unmount();
    const { container } = render(
      <TextArea label="Comment" minHeight={120} maxHeight={400} />,
    );
    const f2 = container.querySelector("[data-handle]")
      ?.parentElement as HTMLElement;
    expect(f2.style.getPropertyValue("--ta-min")).toBe("120px");
    expect(f2.style.getPropertyValue("--ta-max")).toBe("400px");
  });

  it("maps each size onto text-area.size.N tokens", () => {
    for (const size of ["48", "44", "40", "36", "32", "28"] as const) {
      const { container, unmount } = render(
        <TextArea label="Comment" size={size} />,
      );
      const root = container.firstElementChild as HTMLElement;
      expect(root).toHaveAttribute("data-size", size);
      expect(root.style.getPropertyValue("--ta-pb")).toBe(
        `var(--gd-text-area-size-${size}-padding-block)`,
      );
      expect(root.style.getPropertyValue("--ta-r")).toBe(
        `var(--gd-text-area-size-${size}-border-radius)`,
      );
      unmount();
    }
  });

  it("is styled only by --gd-text-area tokens and animates through them", () => {
    const { container } = render(
      <TextArea label="Comment" maxLength={20} description="Hint" />,
    );
    const html = container.innerHTML;
    expect(html).toContain("--gd-text-area-size-40-padding-block");
    expect(html).toContain("--gd-text-area-border-color-focus");
    expect(html).toContain("--gd-text-area-state-layer-opacity-hover");
    expect(html).toContain("duration-(--gd-text-area-transition-duration)");
    expect(html).toContain("ease-(--gd-text-area-transition-easing)");
    expect(html).toContain("motion-reduce:transition-none");
    expect(html).not.toMatch(/#[0-9a-f]{6}/i);
    expect(html).not.toContain("--gd-text-field");
  });

  it("has no axe violations (default, counter, danger, disabled)", async () => {
    const { container } = render(
      <div>
        <TextArea label="Comment" maxLength={100} description="Hint" />
        <TextArea
          label="Bio"
          isInvalid
          errorMessage="Too short"
          defaultValue="x"
        />
        <TextArea label="Notes" isDisabled />
        <TextArea aria-label="Reply" isLabelHidden />
      </div>,
    );
    const result = await axe.run(container, {
      rules: { "color-contrast": { enabled: false } },
    });
    expect(result.violations).toEqual([]);
  });

  it("uses the Label primitive: label description is described, helper too", () => {
    render(
      <TextArea
        label="Workspace"
        labelDescription="Shown to your team."
        description="Helper text."
      />,
    );
    const input = screen.getByRole("textbox", { name: "Workspace" });
    const ids = (input.getAttribute("aria-describedby") ?? "").split(" ");
    const texts = ids.map((id) => document.getElementById(id)?.textContent);
    expect(texts).toContain("Shown to your team.");
    expect(texts).toContain("Helper text.");
    expect(document.querySelector("[data-label]")).not.toBeNull();
  });

  it("hides the label visually with isLabelHidden and keeps the name", () => {
    render(<TextArea label="Search" isLabelHidden />);
    expect(screen.getByRole("textbox", { name: "Search" })).toBeTruthy();
    expect(document.querySelector("[data-label]")?.className ?? "").toContain(
      "sr-only",
    );
  });
});
