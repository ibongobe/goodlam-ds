import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { List } from "./list";

const ROWS = [
  { id: "a", label: "Inbox", section: "Mail" },
  { id: "b", label: "Sent", section: "Mail", description: "Last hour" },
  { id: "c", label: "Design", section: "Work" },
];

describe("List", () => {
  it("renders sections and divided hairlines", () => {
    render(<List items={ROWS} variant="divided" />);
    expect(screen.getByText("Mail").className).toContain("uppercase");
    expect(screen.getByText("Mail").className).toContain(
      "--gd-list-section-color",
    );
    const row = screen.getByText("Inbox").closest("li");
    expect(row?.className).toContain("--gd-list-divider-color");
    expect(row?.className).toContain("--gd-list-item-foreground-color-default");
  });

  it("paints scroll fades with the index-1 surface token", () => {
    const { rerender } = render(<List items={ROWS} fade="both" />);
    const box = document.querySelector("[data-fade=both]");
    expect(box?.className).toContain("--gd-list-fade-color");
    expect(box?.className).toContain("to_bottom");
    expect(box?.className).toContain("to_top");
    rerender(<List items={ROWS} fade="top" />);
    expect(document.querySelector("[data-fade=top]")?.className).toContain(
      "to_bottom",
    );
  });

  it("uses a borderless rounded inset surface", () => {
    render(<List items={ROWS} variant="inset" />);
    const box =
      document.querySelector("[data-variant=inset] [data-fade]") ??
      document.querySelector("[data-fade=none]");
    expect(box?.className).toContain("bg-(--gd-list-background-color)");
    expect(box?.className).toContain("rounded-(--gd-list-radius-standard)");
    expect(box?.className).not.toContain("border-(length:");
  });

  it("selects rows and shows the bulk bar", () => {
    render(
      <List
        items={ROWS}
        selectable
        bulkActions={<button type="button">Archive</button>}
      />,
    );
    fireEvent.click(screen.getByRole("checkbox", { name: "Inbox" }));
    expect(screen.getByText("1 selected")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Archive" })).toBeInTheDocument();
  });

  it("shows the dashed empty state and loading skeletons", () => {
    const { rerender } = render(<List items={[]} />);
    expect(screen.getByText("Nothing found")).toBeInTheDocument();
    expect(document.querySelector("[data-list-empty]")?.innerHTML).toContain(
      "border-dashed",
    );
    rerender(<List items={[]} loading />);
    expect(document.querySelector("[data-list-loading]")).toBeTruthy();
  });
});

it("passes only visible selected IDs to bulk actions and forgets removed rows", () => {
  const view = (items: typeof ROWS) => (
    <List
      selectable
      items={items}
      bulkActions={(ids) => <span>{ids.join(",")}</span>}
    />
  );
  const { rerender } = render(view(ROWS));
  fireEvent.click(screen.getByRole("checkbox", { name: "Inbox" }));
  expect(screen.getByText("a")).toBeInTheDocument();
  expect(document.querySelector("ul > div")).toBeNull();
  rerender(view(ROWS.slice(1)));
  rerender(view(ROWS));
  expect(screen.queryByText("1 selected")).toBeNull();
});
