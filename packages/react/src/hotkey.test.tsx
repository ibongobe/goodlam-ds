import { render } from "@testing-library/react";
import axe from "axe-core";
import { describe, expect, it } from "vitest";
import { Hotkey, HotkeyContext } from "./hotkey";

describe("Hotkey", () => {
  it("renders one plate per key and a spoken form (axe clean)", async () => {
    const { container } = render(<Hotkey keys={["⌘", "K"]} />);
    const root = container.querySelector("[data-hotkey]");
    expect(root?.tagName).toBe("KBD");
    expect(root?.querySelectorAll("[aria-hidden] > kbd")).toHaveLength(2);
    expect(root?.querySelector(".sr-only")?.textContent).toBe("Command K");
    const res = await axe.run(container);
    expect(res.violations).toEqual([]);
  });

  it("uses --gd-hotkey-* tokens per size; context sets size and disabled", () => {
    const { container } = render(
      <HotkeyContext.Provider value={{ size: "18", isDisabled: true }}>
        <Hotkey keys={["⇧", "A"]} />
      </HotkeyContext.Provider>,
    );
    const root = container.querySelector("[data-hotkey]");
    expect(root?.hasAttribute("data-disabled")).toBe(true);
    const key = root?.querySelector("[aria-hidden] > kbd");
    expect(key?.className).toContain("h-(--gd-hotkey-size-18-height)");
    expect(key?.className).toContain(
      "bg-(--gd-hotkey-background-color-default)",
    );
    expect(key?.className).toContain(
      "group-data-disabled/hk:text-(--gd-hotkey-foreground-color-disabled)",
    );
    expect(key?.className).not.toMatch(/#[0-9a-f]{3,6}|\d+px/i);
  });
});
