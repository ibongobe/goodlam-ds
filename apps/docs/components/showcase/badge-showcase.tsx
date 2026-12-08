"use client";

import { Badge as DsBadge } from "@goodlam/react";
import rulesDoc from "@goodlam/spec/examples/component-rules/badge.rules.json";
import { useState } from "react";
import {
  CodeBlock,
  comp,
  line,
  ModesPreview,
  MotionNote,
  muted,
  PropsTable,
  type RulesDoc,
  RulesSections,
  StylesTable,
} from "./primitive-shared";
import { ShowcaseSection } from "./ui";

const doc = rulesDoc as unknown as RulesDoc;
const VARIANTS = [
  ["neutral", "Neutral"],
  ["danger", "Failed"],
  ["warning", "Pending"],
  ["success", "Active"],
  ["violet", "Beta"],
  ["blue", "Info"],
] as const;
const SIZES = ["16", "20", "24", "28"] as const;

/** Measured text contrast (packages/tokens/tests/badge-contrast.test.ts). */
const BELOW_AA = [
  ["light and dark", "warning filled", "white on orange 600", "3.83:1"],
  ["light and dark", "success filled", "white on green 600", "3.34:1"],
];

function Matrix() {
  return (
    <div className="flex flex-col gap-3">
      {(["filled", "tinted"] as const).map((appearance) => (
        <div key={appearance} className="flex flex-wrap items-center gap-2">
          <span className="w-14 text-xs" style={muted}>
            {appearance}
          </span>
          {VARIANTS.map(([variant, text]) => (
            <DsBadge key={variant} variant={variant} appearance={appearance}>
              {text}
            </DsBadge>
          ))}
        </div>
      ))}
    </div>
  );
}

function Replay() {
  const [key, setKey] = useState(0);
  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        className="rounded border px-2 py-1 text-xs"
        style={line}
        onClick={() => setKey((k) => k + 1)}
      >
        Replay entrance
      </button>
      <span key={key} className="flex gap-2">
        <DsBadge variant="success">Active</DsBadge>
        <DsBadge variant="danger" appearance="tinted">
          Failed
        </DsBadge>
        <DsBadge role="img" aria-label="3 selected" bullet={false}>
          3
        </DsBadge>
      </span>
    </div>
  );
}

export function BadgeShowcase() {
  return (
    <>
      <ShowcaseSection>
        <p className="mb-4 text-sm" style={muted}>
          The real <code>@goodlam/react</code> Badge, styled only by{" "}
          <code>--gd-badge-*</code> variables. {comp("badge").notes} Component
          status: placeholder (waiting for approval).
        </p>
        <Matrix />
      </ShowcaseSection>
      <ShowcaseSection title="Sizes">
        <div className="flex flex-col gap-3">
          {SIZES.map((size) => (
            <div key={size} className="flex flex-wrap items-center gap-2">
              <span className="w-14 text-xs" style={muted}>
                {size}
              </span>
              <DsBadge size={size}>12</DsBadge>
              <DsBadge size={size} variant="success" appearance="tinted">
                Active
              </DsBadge>
              <DsBadge size={size} variant="warning" bullet={false}>
                Pending
              </DsBadge>
              <DsBadge
                size={size}
                variant="blue"
                appearance="tinted"
                bullet={false}
              >
                Info
              </DsBadge>
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs" style={muted}>
          Text per size: 16 → 9/14, 20 and 24 → 11/18, 28 → 13/20. Padding
          4/6/8/10, gap 2/4/4/6, bullet 4/6/6/8 (derived, proposal).
        </p>
      </ShowcaseSection>
      <ModesPreview>
        <Matrix />
      </ModesPreview>
      <ShowcaseSection title="Contrast">
        <p className="mb-2 text-sm" style={muted}>
          Every text/fill pair reaches WCAG AA 4.5:1 in all four modes except
          these (kept for the solid orange and green look; high contrast uses
          step 700 and passes):
        </p>
        <table className="text-left text-xs">
          <tbody>
            {BELOW_AA.map((r) => (
              <tr key={r.join()} className="border-t" style={line}>
                {r.map((c) => (
                  <td key={c} className="py-1.5 pr-6">
                    {c}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </ShowcaseSection>
      <StylesTable id="badge" />
      <MotionNote>
        <div className="flex flex-col gap-3">
          <span>
            A badge enters with a fade and a scale from 0.8 (
            <code>@starting-style</code>, <code>badge.transition.*</code>:
            motion.duration.base, easing emphasized because it is an
            appearance). Color changes use the same transition.
          </span>
          <Replay />
        </div>
      </MotionNote>
      <RulesSections
        id="badge"
        doc={doc}
        examples={{
          "badge-tokens-only": {
            do: (
              <DsBadge variant="warning" appearance="tinted">
                Expiring
              </DsBadge>
            ),
          },
          "badge-meaning-color": {
            do: (
              <span className="flex gap-2">
                <DsBadge variant="success">Active</DsBadge>
                <DsBadge variant="danger">Failed</DsBadge>
              </span>
            ),
          },
          "badge-count-label": {
            do: (
              <DsBadge role="img" aria-label="3 selected" bullet={false}>
                3
              </DsBadge>
            ),
          },
        }}
      />
      <CodeBlock
        code={`import { Badge } from "@goodlam/react";

<Badge variant="success">Active</Badge>
<Badge variant="warning" appearance="tinted" size="24">Pending</Badge>

// A bare count needs context
<Badge role="img" aria-label="3 selected" bullet={false}>3</Badge>`}
      />
      <PropsTable
        rows={[
          ["children", "ReactNode", "—", "Short status text or a number."],
          [
            "variant",
            '"neutral" | "danger" | "warning" | "success" | "violet" | "blue"',
            '"neutral"',
            "Color by meaning (Evgeny, t62u).",
          ],
          [
            "appearance",
            '"filled" | "tinted"',
            '"filled"',
            "Solid with white text, or translucent tint with colored text.",
          ],
          ["size", '"16" | "20" | "24" | "28"', '"20"', "Height in px."],
          ["bullet", "boolean", "true", "Leading bullet (Figma: Bullet)."],
          [
            "…span props",
            "HTMLAttributes",
            "—",
            "aria-label, role, id and the rest.",
          ],
        ]}
      />
    </>
  );
}
