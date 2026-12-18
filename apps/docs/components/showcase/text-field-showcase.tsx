"use client";

import { Button, TextField, type TextFieldSize } from "@goodlam/react";
import rulesDoc from "@goodlam/spec/examples/component-rules/text-field.rules.json";
import components from "@goodlam/spec/examples/components.json";
import { IconArrowLeft, IconWorldPin, IconX } from "@tabler/icons-react";
import { type ReactNode, useEffect, useRef } from "react";
import { RulesDownload } from "./rules-download";
import { Badge, ShowcaseSection } from "./ui";

const muted = { color: "var(--gd-fg-color-secondary)" };
const line = { borderColor: "var(--gd-bg-color-index-4)" };

type FieldState =
  | "default"
  | "hover"
  | "focus"
  | "loading"
  | "skeleton"
  | "disabled"
  | "danger";

type DemoField = {
  label?: string;
  ariaLabel?: string;
  placeholder?: string;
  value?: string;
  description?: string;
  errorMessage?: string;
  state?: FieldState;
  iconBefore?: string;
  iconAfter?: string;
  slotBefore?: string;
  slotAfter?: string;
  size?: string;
  notes?: string;
};
type DemoRowButton = {
  variant:
    | "accent"
    | "primary"
    | "tinted"
    | "secondary"
    | "ghost"
    | "danger"
    | "danger-tinted";
  size: string;
  label?: string;
  shape?: "pill" | "rounded";
};
type Example = {
  label: string;
  fields?: DemoField[];
  buttons?: DemoRowButton[];
  notes?: string;
};
type Rule = {
  id: string;
  class: "strict" | "recommendation";
  status: string;
  summary: string;
  rationale?: string;
  do?: Example;
  dont?: Example;
};

const doc = rulesDoc as unknown as {
  purpose: { summary: string; whenToUse: string[] };
  whenNotToUse: Array<{ case: string }>;
  do: string[];
  dont: string[];
  contentRules: Array<{ id: string; summary: string }>;
  sizeUsage: Array<{ size: string; use: string; status: string }>;
  groupRules: Rule[];
};

export const STATES: FieldState[] = [
  "default",
  "hover",
  "focus",
  "loading",
  "skeleton",
  "disabled",
  "danger",
];

/** Which states come from Evgeny's Figma sample (node 91:14376). */
const SOURCED: Record<FieldState, boolean> = {
  default: true,
  hover: false,
  focus: true,
  loading: false,
  skeleton: false,
  disabled: false,
  danger: false,
};

/** Static demo of hover / focus: sets the data-* attribute RAC sets on the field. */
function ForcedState({
  attr,
  children,
}: {
  attr: string | null;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current?.querySelector('[role="presentation"]');
    if (!el || !attr) return;
    el.setAttribute(attr, "true");
    return () => el.removeAttribute(attr);
  }, [attr]);
  return (
    <div ref={ref} className="contents">
      {children}
    </div>
  );
}

const ATTR: Partial<Record<FieldState, string>> = {
  hover: "data-hovered",
  focus: "data-focus-within",
};

const icon = (name?: string) =>
  name === "world" ? (
    <IconWorldPin stroke={1.5} />
  ) : name === "arrow" ? (
    <IconArrowLeft stroke={1.5} />
  ) : name === "x" ? (
    <IconX stroke={1.5} />
  ) : name ? (
    <span className="text-(length:--tf-fs)">{name}</span>
  ) : undefined;

type ScaleRow = {
  height: number;
  typography: string;
  fontSize: number;
  lineHeight: number;
  icon: number;
  radius: number;
  button: Record<string, number | string>;
  textField: Record<string, number | string>;
};
const sizeScale = (
  components as unknown as {
    sizeScale: {
      notes: string;
      textToIcon: { rule: string };
      sizes: Record<string, ScaleRow>;
    };
  }
).sizeScale;
const SIZES: TextFieldSize[] = ["48", "44", "40", "36", "32", "28"];

export function DemoTextField({ f }: { f: DemoField }) {
  const state = f.state ?? "default";
  return (
    <ForcedState attr={ATTR[state] ?? null}>
      <TextField
        label={f.label}
        aria-label={f.label ? undefined : f.ariaLabel}
        placeholder={f.placeholder}
        defaultValue={f.value}
        description={f.description}
        errorMessage={f.errorMessage}
        isInvalid={state === "danger"}
        isDisabled={state === "disabled"}
        isPending={state === "loading"}
        isSkeleton={state === "skeleton"}
        size={(f.size ?? "40") as TextFieldSize}
        iconBefore={icon(f.iconBefore)}
        slotBefore={icon(f.slotBefore)}
        slotAfter={icon(f.slotAfter)}
        iconAfter={icon(f.iconAfter)}
      />
    </ForcedState>
  );
}

function RuleTag({ r }: { r: Rule }) {
  const strict = r.class === "strict";
  return (
    <span className="inline-flex items-center gap-2 text-[11px]">
      <span
        className="rounded-[var(--gd-radius-6)] px-1.5 py-0.5 font-bold"
        style={{
          background: strict
            ? "var(--gd-color-red-100)"
            : "var(--gd-color-blue-100)",
          color: strict
            ? "var(--gd-color-red-900)"
            : "var(--gd-color-blue-900)",
        }}
      >
        {strict ? "STRICT" : "RECOMMENDATION"}
      </span>
      <Badge tone={r.status === "accepted" ? "ok" : "warn"}>{r.status}</Badge>
    </span>
  );
}

function ExamplePanel({ kind, ex }: { kind: "do" | "dont"; ex: Example }) {
  const ok = kind === "do";
  return (
    <div
      className="flex flex-col gap-3 rounded-[var(--gd-radius-12)] border p-4"
      style={{
        borderColor: ok
          ? "var(--gd-color-green-500)"
          : "var(--gd-color-red-500)",
      }}
    >
      <div className="text-xs font-semibold">
        {ok ? "Do" : "Don't"} — {ex.label}
      </div>
      <div
        className={
          ex.buttons?.length
            ? "flex flex-wrap items-end gap-(--gd-button-group-gap-40)"
            : "flex flex-col gap-3"
        }
      >
        {ex.fields?.map((f) => (
          <div key={JSON.stringify(f)} className="w-full max-w-[280px] flex-1">
            <DemoTextField f={f} />
            {f.notes ? (
              <div className="mt-1 text-[11px]" style={muted}>
                {f.notes}
              </div>
            ) : null}
          </div>
        ))}
        {ex.buttons?.map((b) => (
          <Button
            key={JSON.stringify(b)}
            variant={b.variant}
            size={b.size as TextFieldSize}
            shape={b.shape}
          >
            {b.label}
          </Button>
        ))}
      </div>
      {ex.notes ? (
        <div className="text-xs" style={muted}>
          {ex.notes}
        </div>
      ) : null}
    </div>
  );
}

const PROPS: Array<[string, string, string, string]> = [
  [
    "label",
    "ReactNode",
    "—",
    "Visible label, associated with the input (the Label primitive).",
  ],
  [
    "labelDescription",
    "ReactNode",
    "—",
    "Gray line under the label (Label description), added to aria-describedby.",
  ],
  [
    "isLabelHidden",
    "boolean",
    "false",
    "Hide the label visually; it still names the input.",
  ],
  ["placeholder", "string", "—", "Hint or example while the field is empty."],
  ["description", "ReactNode", "—", "Helper text under the field."],
  [
    "errorMessage",
    "ReactNode",
    "—",
    "Shown instead of the helper text while isInvalid (RAC FieldError).",
  ],
  [
    "isInvalid",
    "boolean",
    "false",
    "Danger: danger stroke and helper color, aria-invalid on the input.",
  ],
  ["isDisabled", "boolean", "false", "Disabled fill and text."],
  [
    "isPending",
    "boolean",
    "false",
    "Loading: spinner in the icon-after place, aria-busy; slot after and clear stay, the field stays editable.",
  ],
  [
    "isSkeleton",
    "boolean",
    "false",
    "Placeholder while the form loads: skeleton fill, not focusable, aria-hidden.",
  ],
  [
    "iconBefore",
    "ReactNode",
    "—",
    "Decorative leading icon (Tabler), text-field.size.N.icon.size.",
  ],
  [
    "iconAfter",
    "ReactNode",
    "—",
    "Decorative trailing icon (Tabler), the last element, for example the sample's arrow. Separate from slotAfter. Replaced by the spinner while loading.",
  ],
  [
    "slotBefore / slotAfter",
    "ReactNode",
    "—",
    "Slots before the text and after the clear button (any node: a unit, a badge). They stay while loading.",
  ],
  [
    "isClearable",
    "boolean",
    "true",
    'Clear (x): a plain <button type="button" aria-label="Clear"> shown when filled and focused or hovered; 14 px light gray circle in a 24 × 24 px hit area; returns focus to the input (t59u, t60u).',
  ],
  [
    "size",
    '"48" | "44" | "40" | "36" | "32" | "28"',
    '"40"',
    "Same heights as Button (t59u). Padding, text, icon and radius follow the size table.",
  ],
  [
    "aria-label",
    "string",
    "—",
    "Accessible name when there is no visible label.",
  ],
  [
    "value, defaultValue, onChange, type, name, …",
    "RAC TextFieldProps",
    "—",
    "Everything else from react-aria-components TextField.",
  ],
];

const USAGE = `import { Button, TextField } from "@goodlam/react";
import { IconArrowLeft, IconWorldPin } from "@tabler/icons-react";

<TextField
  label="Work email"
  type="email"
  size="40"
  placeholder="name@company.com"
  description="We send the invoice here."
  iconBefore={<IconWorldPin stroke={1.5} />}
  slotBefore="https://"
  slotAfter="USD"
  iconAfter={<IconArrowLeft stroke={1.5} />}
  isInvalid={Boolean(error)}
  errorMessage={error}
/>

// In one row with a field: same size, rounded shape.
<Button size="40" shape="rounded">Subscribe</Button>`;

const MATRIX_COPY = {
  label: "Organization ID",
  placeholder: "org-…",
  value: "org-4821",
  description: "Identifier used in API requests.",
};

export function TextFieldShowcase() {
  const rules = doc.groupRules;
  return (
    <>
      <ShowcaseSection>
        <p className="mb-4 text-sm" style={muted}>
          The real <code>@goodlam/react</code> TextField (React Aria Components
          + tailwind-variants), styled only by <code>--gd-text-field-*</code>{" "}
          variables generated from the JSON tokens. Source: Evgeny&apos;s Figma
          sample (default and focused field) and his t59u feedback (Inter, 13 px
          body text, page-colored fill in light, clear button, slots, Button
          sizes) and t60u (13 px label, 24 px clear hit area, icon after
          separate from slot after, light gray clear button); Figma component
          set TextField with 6 sizes × 7 states × 2 contents. Use the Theme and
          Mode switchers above for light, dark and high contrast. Component
          status: placeholder (waiting for approval).
        </p>
        <div className="grid max-w-[560px] gap-6 sm:grid-cols-2">
          <TextField
            label="Website"
            placeholder="example.com"
            description="Shown on your public profile."
            iconBefore={<IconWorldPin stroke={1.5} />}
          />
          <TextField
            label="Search"
            defaultValue="invoice 2024"
            description="Hover or focus to see the clear button."
            iconAfter={<IconArrowLeft stroke={1.5} />}
          />
        </div>
        <div className="mt-6 flex max-w-[560px] items-end gap-(--gd-button-group-gap-40)">
          <TextField
            aria-label="Work email"
            type="email"
            placeholder="name@company.com"
          />
          <Button shape="rounded">Subscribe</Button>
        </div>
      </ShowcaseSection>

      <RulesDownload component="text-field" rulesHref="#rules" />

      <ShowcaseSection title="Usage rules">
        <p className="mb-2 text-sm">{doc.purpose.summary}</p>
        <ul className="mb-4 list-disc pl-5 text-sm">
          {doc.purpose.whenToUse.map((w) => (
            <li key={w}>{w}</li>
          ))}
        </ul>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <tbody>
              {doc.sizeUsage.map((u) => (
                <tr key={u.size} className="border-t align-top" style={line}>
                  <td className="w-24 py-3 pr-4 font-mono text-xs">
                    {u.size} px
                  </td>
                  <td className="py-3 pr-4 text-xs">{u.use}</td>
                  <td className="py-3">
                    <Badge tone={u.status === "accepted" ? "ok" : "warn"}>
                      {u.status}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div>
            <h3 className="mb-2 text-base font-semibold">Do</h3>
            <ul className="list-disc pl-5 text-sm">
              {doc.do.map((x) => (
                <li key={x}>{x}</li>
              ))}
              {doc.contentRules.map((c) => (
                <li key={c.id}>{c.summary}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="mb-2 text-base font-semibold">When not to use</h3>
            <ul className="list-disc pl-5 text-sm">
              {doc.whenNotToUse.map((w) => (
                <li key={w.case}>{w.case}</li>
              ))}
            </ul>
          </div>
        </div>
      </ShowcaseSection>

      <ShowcaseSection title="Rules">
        <p id="rules" className="mb-4 text-sm" style={muted}>
          STRICT rules fail MCP <code>check_violations</code> (input{" "}
          <code>textField</code>). Accepted rules come from Evgeny (t57u, t59u,
          t60u); the rest are proposals for review.
        </p>
        <div className="space-y-6">
          {rules.map((r) => (
            <div key={r.id} id={r.id} className="border-t pt-4" style={line}>
              <div className="mb-1 flex flex-wrap items-center gap-2">
                <code className="text-sm font-semibold">{r.id}</code>
                <RuleTag r={r} />
              </div>
              <p className="text-sm">{r.summary}</p>
              {r.rationale ? (
                <p className="mt-1 text-xs" style={muted}>
                  Why: {r.rationale}
                </p>
              ) : null}
              <div className="mt-3 grid gap-3 md:grid-cols-2">
                {r.do ? <ExamplePanel kind="do" ex={r.do} /> : null}
                {r.dont ? <ExamplePanel kind="dont" ex={r.dont} /> : null}
              </div>
            </div>
          ))}
        </div>
      </ShowcaseSection>

      <ShowcaseSection title="Anti-patterns">
        <ul className="list-disc pl-5 text-sm">
          {doc.dont.map((x) => (
            <li key={x}>{x}</li>
          ))}
          {rules
            .filter((r) => r.dont)
            .map((r) => (
              <li key={r.id}>
                <a href={`#${r.id}`} className="font-mono underline">
                  {r.id}
                </a>{" "}
                — {r.dont?.label}
              </li>
            ))}
        </ul>
      </ShowcaseSection>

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
                <tr key={name} className="border-t align-top" style={line}>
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

      <ShowcaseSection title="Sizes">
        <p className="mb-4 text-sm" style={muted}>
          Same heights as Button (t59u). {sizeScale.textToIcon.rule} Each row:
          placeholder, filled and focused (the clear button shows), and a{" "}
          <code>shape=&quot;rounded&quot;</code> Button of the same size.
        </p>
        <div className="overflow-x-auto">
          <table className="text-xs">
            <thead>
              <tr style={muted}>
                <th className="pr-4 pb-2 text-left font-medium">Size</th>
                <th className="pr-4 pb-2 text-left font-medium">
                  Text / icon / padding / radius
                </th>
                <th className="px-3 pb-2 text-left font-medium">Placeholder</th>
                <th className="px-3 pb-2 text-left font-medium">
                  Filled + focus
                </th>
                <th className="px-3 pb-2 text-left font-medium">Button</th>
              </tr>
            </thead>
            <tbody>
              {SIZES.map((size) => {
                const row = sizeScale.sizes[size];
                return (
                  <tr key={size} className="align-middle">
                    <td className="py-2 pr-4 font-mono">{size}</td>
                    <td className="py-2 pr-4 font-mono" style={muted}>
                      {row.fontSize}/{row.lineHeight} · {row.icon} ·{" "}
                      {row.textField.paddingInline} · {row.radius}
                    </td>
                    <td className="w-[252px] px-3 py-2">
                      <DemoTextField
                        f={{
                          ariaLabel: `Size ${size}`,
                          placeholder: "Search",
                          size,
                          iconBefore: "world",
                          iconAfter: "arrow",
                        }}
                      />
                    </td>
                    <td className="w-[252px] px-3 py-2">
                      <DemoTextField
                        f={{
                          ariaLabel: `Size ${size} filled`,
                          value: "invoice 2024",
                          size,
                          state: "focus",
                          iconBefore: "world",
                          iconAfter: "arrow",
                        }}
                      />
                    </td>
                    <td className="px-3 py-2">
                      <Button size={size} shape="rounded">
                        Search
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-xs" style={muted}>
          {sizeScale.notes}
        </p>
      </ShowcaseSection>

      <ShowcaseSection title="Icon after vs slot after">
        <p className="mb-4 text-sm" style={muted}>
          Element order (Figma node 111:578): icon before, slot before, text,
          clear, slot after, icon after. <code>iconAfter</code> is a decorative
          trailing icon; <code>slotAfter</code> takes any node and sits before
          it, after the clear button. While loading the spinner takes the
          icon-after place and slot after stays.
        </p>
        <div
          id="icon-after-vs-slot-after"
          className="grid max-w-[900px] gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {(
            [
              ["Icon after only", { iconAfter: "arrow" }],
              ["Slot after only", { slotAfter: "USD" }],
              [
                "Both, filled and focused",
                {
                  slotAfter: "USD",
                  iconAfter: "arrow",
                  value: "120",
                  state: "focus",
                },
              ],
              [
                "Both, loading",
                {
                  slotAfter: "USD",
                  iconAfter: "arrow",
                  value: "120",
                  state: "loading",
                },
              ],
              [
                "Slot before and after",
                {
                  slotBefore: "https://",
                  slotAfter: ".com",
                  iconBefore: "world",
                  value: "goodlam",
                },
              ],
              [
                "Clear, hovered",
                {
                  slotAfter: "USD",
                  iconAfter: "arrow",
                  value: "120",
                  state: "hover",
                },
              ],
            ] as Array<[string, DemoField]>
          ).map(([title, f]) => (
            <div key={title}>
              <div className="mb-2 text-xs font-medium" style={muted}>
                {title}
              </div>
              <DemoTextField
                f={{ ariaLabel: title, placeholder: "Amount", ...f }}
              />
            </div>
          ))}
        </div>
      </ShowcaseSection>

      <ShowcaseSection title="States × content">
        <p className="mb-4 text-sm" style={muted}>
          {STATES.length} states × 2 contents = {STATES.length * 2} fields,
          matching the Figma TextField set. Hover and focus are static copies of
          the live states (the data-* attributes RAC sets); every field is
          interactive. Filled fields in hover and focus show the clear button
          (t59u). <Badge tone="ok">sample</Badge> states come from the Figma
          sample; <Badge tone="warn">derived</Badge> states follow Button
          conventions and wait for review.
        </p>
        <div className="overflow-x-auto">
          <table className="text-xs">
            <thead>
              <tr style={muted}>
                <th className="pr-4 pb-2 text-left font-medium">State</th>
                <th className="px-3 pb-2 text-left font-medium">Placeholder</th>
                <th className="px-3 pb-2 text-left font-medium">Filled</th>
              </tr>
            </thead>
            <tbody>
              {STATES.map((state) => (
                <tr key={state} className="align-top">
                  <td className="py-3 pr-4">
                    <div className="font-mono" style={muted}>
                      {state}
                    </div>
                    <Badge tone={SOURCED[state] ? "ok" : "warn"}>
                      {SOURCED[state] ? "sample" : "derived"}
                    </Badge>
                  </td>
                  {(["placeholder", "filled"] as const).map((content) => (
                    <td key={content} className="w-[272px] px-3 py-3">
                      <DemoTextField
                        f={{
                          label: MATRIX_COPY.label,
                          placeholder: MATRIX_COPY.placeholder,
                          value:
                            content === "filled"
                              ? MATRIX_COPY.value
                              : undefined,
                          description: MATRIX_COPY.description,
                          errorMessage:
                            state === "danger"
                              ? "Use the ID from your API settings."
                              : undefined,
                          state,
                          iconBefore: "world",
                          iconAfter: "arrow",
                        }}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ShowcaseSection>
    </>
  );
}
