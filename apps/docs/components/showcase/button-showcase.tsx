"use client";

import { Button, TextField } from "@goodlam/react";
import components from "@goodlam/spec/examples/components.json";
import { IconArrowRight, IconChevronDown, IconPlus } from "@tabler/icons-react";
import { DemoButtonView, SIZES, STATES, VARIANTS } from "./button-shared";
import { ButtonAntiPatterns, ButtonUsageRules } from "./button-usage";
import { RulesDownload } from "./rules-download";
import { Badge, ShowcaseSection } from "./ui";

const muted = { color: "var(--gd-fg-color-secondary)" };

const PROPS: Array<[string, string, string, string]> = [
  [
    "variant",
    '"accent" | "primary" | "tinted" | "secondary" | "ghost" | "danger" | "danger-tinted"',
    '"accent"',
    "Visual type. accent and primary are emphasis types: at most one per group.",
  ],
  [
    "size",
    '"48" | "44" | "40" | "36" | "32" | "28"',
    '"40"',
    "Height in px. Padding, font, icon and gap come from button.size.N tokens.",
  ],
  [
    "shape",
    '"pill" | "rounded"',
    '"pill"',
    "pill: fully rounded. rounded: the TextField radius of the same size, for a button in one row with a field (t59u).",
  ],
  [
    "children",
    "ReactNode",
    "—",
    "Label. Omit it with an icon for an icon-only button.",
  ],
  [
    "iconBefore / iconAfter",
    "ReactNode",
    "—",
    "Icon slots, sized by button.size.N.icon-size.",
  ],
  [
    "isPending",
    "boolean",
    "false",
    "Loading: animated gradient spinner, label hidden but its width kept, aria-busy=true, presses ignored.",
  ],
  [
    "isDisabled",
    "boolean",
    "false",
    "Disabled fills from button.<type>.*.disabled.",
  ],
  [
    "isSkeleton",
    "boolean",
    "false",
    "Placeholder while content loads: skeleton fill, not focusable, aria-hidden.",
  ],
  [
    "fullWidth",
    "boolean",
    "false",
    "Stretches to the container (mobile stacks).",
  ],
  [
    "aria-label",
    "string",
    "—",
    "Accessible name for icon-only buttons (an accessibility requirement, not a design rule; icon-only buttons are fully allowed).",
  ],
  [
    "onPress, type, autoFocus, …",
    "RAC ButtonProps",
    "—",
    "Everything else from react-aria-components Button.",
  ],
];

const BG_SHADES: Array<[string, string]> = [
  ["bg.color.index-0", "var(--gd-bg-color-index-0)"],
  ["bg.color.default", "var(--gd-bg-color-default)"],
  ["bg.color.index-2", "var(--gd-bg-color-index-2)"],
  ["bg.color.index-4", "var(--gd-bg-color-index-4)"],
];

const RADII = Object.entries(
  (
    components as unknown as {
      sizeScale: { sizes: Record<string, { radius: number }> };
    }
  ).sizeScale.sizes,
)
  .map(([size, row]) => `${size} → ${row.radius}px`)
  .join(", ");

const GAPS = Object.entries(
  (
    components as unknown as {
      sizeScale: {
        sizes: Record<
          string,
          {
            icon: number;
            button: {
              gap: number;
              labelPaddingInline: number;
              iconLabelGap: number;
            };
          }
        >;
      };
    }
  ).sizeScale.sizes,
);
const OLD_GAP: Record<string, number> = {
  "48": 14,
  "44": 14,
  "40": 14,
  "36": 10,
  "32": 10,
  "28": 8,
};

const USAGE = `import { Button } from "@goodlam/react";

<div style={{ display: "flex", gap: "var(--gd-button-group-gap-40)" }}>
  <Button variant="secondary">Cancel</Button>
  <Button variant="primary" isPending={saving} onPress={save}>
    Save changes
  </Button>
</div>`;

export function ButtonShowcase() {
  return (
    <>
      <ShowcaseSection>
        <p className="mb-4 text-sm" style={muted}>
          The real <code>@goodlam/react</code> Button (React Aria Components +
          tailwind-variants), styled only by <code>--gd-button-*</code>{" "}
          variables generated from the JSON tokens. Use the Theme and Mode
          switchers above for light, dark and high contrast. Hover, pressed and
          focus below are static copies of the live states (the same data-*
          attributes RAC sets); every button is interactive.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="accent" iconBefore={<IconPlus stroke={1.5} />}>
            New project
          </Button>
          <Button variant="primary" iconAfter={<IconArrowRight stroke={1.5} />}>
            Continue
          </Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="secondary">Outline</Button>
          <Button variant="danger">Delete</Button>
          <Button variant="ghost">Ghost</Button>
          <Button
            variant="ghost"
            iconBefore={<IconPlus stroke={1.5} />}
            aria-label="Add"
          />
        </div>
        <p className="mt-6 mb-3 text-sm" style={muted}>
          Trailing icon (<code>iconAfter</code>; Figma boolean Icon after and
          swap Icon after): a chevron for a control that opens a menu, as the
          Tabs &quot;More&quot;. Icons are Tabler, 1.5 stroke.
        </p>
        <div
          className="flex flex-wrap items-center gap-3"
          data-trailing-icons=""
        >
          <Button variant="ghost" iconAfter={<IconChevronDown stroke={1.5} />}>
            More
          </Button>
          <Button
            variant="secondary"
            iconAfter={<IconChevronDown stroke={1.5} />}
          >
            Sort
          </Button>
          <Button
            variant="secondary"
            size="36"
            iconAfter={<IconChevronDown stroke={1.5} />}
          >
            Filter
          </Button>
          <Button
            variant="primary"
            size="32"
            iconAfter={<IconArrowRight stroke={1.5} />}
          >
            Next
          </Button>
        </div>
      </ShowcaseSection>

      <RulesDownload />
      <ButtonUsageRules />
      <ButtonAntiPatterns />

      <ShowcaseSection title="Code">
        <pre
          className="overflow-x-auto rounded-[var(--gd-radius-10)] p-4 text-xs leading-5"
          style={{ background: "var(--gd-bg-color-index-4)" }}
        >
          <code>{USAGE}</code>
        </pre>
      </ShowcaseSection>

      <ShowcaseSection title="Props">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr style={muted}>
                <th className="py-2 pr-4 font-medium">Prop</th>
                <th className="py-2 pr-4 font-medium">Type</th>
                <th className="py-2 pr-4 font-medium">Default</th>
                <th className="py-2 font-medium">Notes</th>
              </tr>
            </thead>
            <tbody>
              {PROPS.map(([name, type, def, notes]) => (
                <tr
                  key={name}
                  className="border-t align-top"
                  style={{ borderColor: "var(--gd-bg-color-index-4)" }}
                >
                  <td className="py-2 pr-4 font-mono text-xs">{name}</td>
                  <td className="py-2 pr-4 font-mono text-xs">{type}</td>
                  <td className="py-2 pr-4 font-mono text-xs">{def}</td>
                  <td className="py-2 text-xs">{notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ShowcaseSection>

      <ShowcaseSection title="Secondary on background shades">
        <p className="mb-4 text-sm" style={muted}>
          The secondary fill is translucent: neutral 500 with alpha (
          <code>button.secondary.background.color.default</code> →{" "}
          <code>color.neutral-alpha.15</code> in light, <code>.30</code> in
          dark, <code>.40</code> in dark high contrast). On the default page
          background it matches the previous solid fill; on other shades it
          keeps the same relative tone.
        </p>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {BG_SHADES.map(([name, bg]) => (
            <div
              key={name}
              className="flex flex-col items-start gap-3 rounded-[var(--gd-radius-10)] border p-4"
              style={{
                background: bg,
                borderColor: "var(--gd-bg-color-index-4)",
              }}
            >
              <code className="text-xs" style={muted}>
                {name}
              </code>
              <Button variant="secondary">Secondary</Button>
            </div>
          ))}
        </div>
      </ShowcaseSection>

      <ShowcaseSection title="Icon and label spacing">
        <p className="mb-4 text-sm" style={muted}>
          Since t60u the icon sits closer to the label: the distance is the icon
          gap plus the label padding, about 8 px at size 40 (it was 14). Only
          the 40 value is Evgeny&apos;s; the other sizes keep the old ratio
          (8/14) and wait for review.
        </p>
        <div className="mb-6 overflow-x-auto">
          <table className="text-xs">
            <thead>
              <tr style={muted}>
                <th className="pr-4 pb-2 text-left font-medium">Size</th>
                <th className="pr-4 pb-2 text-left font-medium">Icon</th>
                <th className="pr-4 pb-2 text-left font-medium">Gap</th>
                <th className="pr-4 pb-2 text-left font-medium">
                  Label padding
                </th>
                <th className="pr-4 pb-2 text-left font-medium">
                  Icon to label
                </th>
                <th className="pb-2 text-left font-medium">Was</th>
              </tr>
            </thead>
            <tbody>
              {GAPS.map(([size, row]) => (
                <tr key={size} className="font-mono">
                  <td className="py-1 pr-4">{size}</td>
                  <td className="py-1 pr-4">{row.icon}</td>
                  <td className="py-1 pr-4">{row.button.gap}</td>
                  <td className="py-1 pr-4">{row.button.labelPaddingInline}</td>
                  <td className="py-1 pr-4">{row.button.iconLabelGap}</td>
                  <td className="py-1" style={muted}>
                    {OLD_GAP[size]}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div id="button-icons" className="space-y-3">
          {SIZES.map((size) => (
            <div key={size} className="flex flex-wrap items-center gap-3">
              <span className="w-10 font-mono text-xs" style={muted}>
                {size}
              </span>
              <Button
                size={size}
                variant="secondary"
                iconBefore={<IconPlus stroke={1.5} />}
              >
                Add member
              </Button>
              <Button
                size={size}
                variant="secondary"
                iconBefore={<IconPlus stroke={1.5} />}
              >
                Export
              </Button>
              <Button
                size={size}
                variant="accent"
                iconAfter={<IconArrowRight stroke={1.5} />}
              >
                Continue
              </Button>
            </div>
          ))}
        </div>
      </ShowcaseSection>

      <ShowcaseSection title="Shape: pill and rounded">
        <p className="mb-4 text-sm" style={muted}>
          <code>shape=&quot;rounded&quot;</code> (t59u) uses the TextField
          corner radius of the same size and may be used anywhere (t60u); in a
          row with a field it lines up with the field. Radius per size: {RADII}.
          Text and icon follow the shared size table: 13 px text pairs with an
          18 px icon.
        </p>
        <div className="space-y-3">
          {SIZES.map((size) => (
            <div key={size} className="flex flex-wrap items-center gap-3">
              <span className="w-10 font-mono text-xs" style={muted}>
                {size}
              </span>
              <Button size={size} iconBefore={<IconPlus stroke={1.5} />}>
                Pill
              </Button>
              <Button
                size={size}
                shape="rounded"
                iconBefore={<IconPlus stroke={1.5} />}
              >
                Rounded
              </Button>
              <div className="flex w-80 items-center gap-(--gd-button-group-gap-40)">
                <TextField
                  aria-label={`Search, size ${size}`}
                  placeholder="Search"
                  size={size}
                />
                <Button size={size} shape="rounded" variant="secondary">
                  Search
                </Button>
              </div>
            </div>
          ))}
        </div>
      </ShowcaseSection>

      <ShowcaseSection title="Variants × sizes × states">
        <p className="mb-4 text-sm" style={muted}>
          {VARIANTS.length} types × {SIZES.length} sizes × {STATES.length}{" "}
          states = {VARIANTS.length * SIZES.length * STATES.length} buttons,
          matching Figma set 33:393.
        </p>
        <div className="space-y-8">
          {VARIANTS.map((variant) => (
            <div key={variant}>
              <h3 className="mb-2 flex items-center gap-2 text-base font-semibold">
                {variant}
                {variant === "accent" || variant === "primary" ? (
                  <Badge tone="ok">emphasis</Badge>
                ) : null}
              </h3>
              <div className="overflow-x-auto">
                <table className="text-xs">
                  <thead>
                    <tr style={muted}>
                      <th className="pr-3 pb-2 text-left font-medium">State</th>
                      {SIZES.map((size) => (
                        <th
                          key={size}
                          className="px-2 pb-2 text-left font-medium"
                        >
                          {size}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {STATES.map((state) => (
                      <tr key={state}>
                        <td className="pr-3 py-1.5 font-mono" style={muted}>
                          {state}
                        </td>
                        {SIZES.map((size) => (
                          <td key={size} className="px-2 py-1.5">
                            <DemoButtonView b={{ variant, size, state }} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      </ShowcaseSection>
    </>
  );
}
