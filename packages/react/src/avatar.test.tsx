import { fireEvent, render, screen } from "@testing-library/react";
import axe from "axe-core";
import { describe, expect, it } from "vitest";
import { Avatar, AvatarGroup } from "./avatar";

describe("Avatar", () => {
  it("text avatar: first letter of name, named by aria-label (axe clean)", async () => {
    const { container } = render(<Avatar name="Evgeny" color="accent" />);
    const el = screen.getByRole("img", { name: "Evgeny" });
    expect(el.textContent).toBe("E");
    expect(el.className).toContain("bg-(--gd-avatar-accent-background)");
    expect(el.className).toContain("size-(--gd-avatar-size-32-box)");
    const res = await axe.run(container);
    expect(res.violations).toEqual([]);
  });

  it("image avatar fades in on load and falls back to the letter on error", () => {
    const { container } = render(
      <Avatar type="image" name="Anna" src="/a.png" size="48" />,
    );
    const img = container.querySelector("img") as HTMLImageElement;
    expect(img.className).toContain("ease-(--gd-avatar-transition-easing)");
    fireEvent.load(img);
    expect(img.dataset.loaded).toBe("");
    fireEvent.error(img);
    expect(container.querySelector("img")).toBeNull();
    expect(screen.getByRole("img", { name: "Anna" }).textContent).toBe("A");
  });

  it("crypto and icon avatars render the passed element", () => {
    render(
      <>
        <Avatar type="crypto" name="Bitcoin" icon={<svg data-testid="btc" />} />
        <Avatar type="icon" name="Team" icon={<svg data-testid="team" />} />
      </>,
    );
    expect(screen.getByTestId("btc")).toBeTruthy();
    expect(screen.getByTestId("team")).toBeTruthy();
    expect(
      screen.getByRole("img", { name: "Bitcoin" }).className,
    ).not.toContain("--gd-avatar-secondary-background");
  });
});

describe("AvatarGroup", () => {
  it("shows up to max avatars; the last one becomes +N (axe clean)", async () => {
    const { container } = render(
      <AvatarGroup aria-label="Project members" size="24">
        {["Anna", "Boris", "Chen", "Dina", "Egor", "Fay", "Gleb"].map((n) => (
          <Avatar key={n} name={n} />
        ))}
      </AvatarGroup>,
    );
    const group = screen.getByRole("group", { name: "Project members" });
    expect(group.querySelectorAll("[data-avatar]").length).toBe(5);
    expect(screen.getByRole("img", { name: "3 more" }).textContent).toBe("+3");
    expect(group.className).toContain(
      "[--gd-avatar-o:var(--gd-avatar-group-size-24-overlap)]",
    );
    expect(group.innerHTML).not.toMatch(/#[0-9a-f]{3,6}/i);
    const res = await axe.run(container);
    expect(res.violations).toEqual([]);
  });

  it("no +N when the avatars fit", () => {
    render(
      <AvatarGroup aria-label="Pair">
        <Avatar name="Anna" />
        <Avatar name="Boris" />
      </AvatarGroup>,
    );
    expect(screen.queryByText(/^\+/)).toBeNull();
  });
});
