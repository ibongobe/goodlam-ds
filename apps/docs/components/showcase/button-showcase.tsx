"use client";

import { Button } from "@goodlam/react";
import { IconArrowRight, IconPlus } from "@tabler/icons-react";
import { DemoButtonView, SIZES, STATES, VARIANTS } from "./button-shared";
import { ButtonAntiPatterns, ButtonUsageRules } from "./button-usage";
import { RulesDownload } from "./rules-download";
import { Badge, ShowcaseSection } from "./ui";

const muted = { color: "var(--gd-text-color-secondary)" };

const PROPS: Array<[string, string, string, string]> = [
  [
    "variant",
    '"accent" | "primary" | "secondary" | "outline" | "danger" | "ghost"',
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
          <Button variant="accent" iconBefore={<IconPlus />}>
            New project
          </Button>
          <Button variant="primary" iconAfter={<IconArrowRight />}>
            Continue
          </Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="danger">Delete</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="ghost" iconBefore={<IconPlus />} aria-label="Add" />
        </div>
      </ShowcaseSection>

      <RulesDownload />
      <ButtonUsageRules />
      <ButtonAntiPatterns />

      <ShowcaseSection title="Code">
        <pre
          className="overflow-x-auto rounded-[var(--gd-radius-10)] p-4 text-xs leading-5"
          style={{ background: "var(--gd-background-color-index-4)" }}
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
                  style={{ borderColor: "var(--gd-background-color-index-4)" }}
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
