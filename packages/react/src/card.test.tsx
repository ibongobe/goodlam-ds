import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  Card,
  CardBento,
  CardFeatured,
  CardGrid,
  CardRow,
  CardSlider,
  CardStrip,
} from "./card";

describe("Card", () => {
  it("uses surface fill, shadow, and the 24 radius, with no border width", () => {
    render(<Card title="Plan">Body</Card>);
    const card = screen.getByText("Body").closest("[data-card]");
    expect(card?.className).toContain("bg-(--gd-card-background-color)");
    expect(card?.className).toContain("shadow-(--gd-card-shadow)");
    expect(card?.className).toContain("rounded-(--gd-card-radius-standard)");
    expect(card?.className).toContain("border-0");
    expect(card?.className).not.toContain("border-(length:");
  });

  it("uses the 20 radius for compact cards", () => {
    render(
      <Card radius="compact" title="Row">
        Compact
      </Card>,
    );
    expect(
      screen.getByText("Compact").closest("[data-card]")?.className,
    ).toContain("rounded-(--gd-card-radius-compact)");
  });

  it("lays out grid, bento, strip, featured, and row", () => {
    const { rerender } = render(
      <CardGrid columns={3}>
        <Card>A</Card>
        <Card>B</Card>
      </CardGrid>,
    );
    expect(document.querySelector("[data-card-layout=grid]")).toHaveAttribute(
      "data-columns",
      "3",
    );
    rerender(
      <CardBento>
        <Card>A</Card>
        <Card>B</Card>
      </CardBento>,
    );
    expect(document.querySelector("[data-card-layout=bento]")).toBeTruthy();
    rerender(
      <CardStrip>
        <Card>A</Card>
        <Card>B</Card>
      </CardStrip>,
    );
    expect(document.querySelector("[data-card-fade]")?.className).toContain(
      "--gd-card-fade-color",
    );
    rerender(
      <CardFeatured featured={<Card>Hero</Card>}>
        <Card radius="compact">Side</Card>
      </CardFeatured>,
    );
    expect(document.querySelector("[data-card-layout=featured]")).toBeTruthy();
    rerender(
      <CardRow>
        <Card radius="compact">One</Card>
      </CardRow>,
    );
    expect(document.querySelector("[data-card-layout=row]")).toBeTruthy();
  });

  it("moves the slider with the card motion tokens", () => {
    render(
      <CardSlider>
        <Card>First</Card>
        <Card>Second</Card>
      </CardSlider>,
    );
    const track = document.querySelector("[data-slide-track]");
    expect(track?.className).toContain(
      "duration-(--gd-card-transition-duration)",
    );
    expect(track?.className).toContain("ease-(--gd-card-transition-easing)");
    expect(screen.getByText("Second").closest("[inert]")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByText("First").closest("[inert]")).toBeTruthy();
    expect(screen.getByText("Second").closest("[inert]")).toBeNull();
    expect(screen.getByRole("button", { name: "Slide 2" })).toHaveAttribute(
      "aria-current",
      "true",
    );
  });
});
