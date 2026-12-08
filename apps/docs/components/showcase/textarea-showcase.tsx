"use client";

import {
  TextArea,
  type TextAreaSize,
  TextField,
  type TextFieldSize,
} from "@goodlam/react";
import rulesDoc from "@goodlam/spec/examples/component-rules/text-area.rules.json";
import components from "@goodlam/spec/examples/components.json";
import baseTokens from "@goodlam/spec/examples/tokens/base.tokens.json";
import componentTokens from "@goodlam/spec/examples/tokens/components.tokens.json";
import { type ReactNode, useEffect, useRef } from "react";
import { RulesDownload } from "./rules-download";
import { Badge, ShowcaseSection } from "./ui";

const muted = { color: "var(--gd-fg-color-secondary)" };
const line = { borderColor: "var(--gd-bg-color-index-4)" };

type AreaState =
  | "default"
  | "hover"
  | "focus"
  | "loading"
  | "skeleton"
  | "disabled"
  | "danger";

type DemoArea = {
  label?: string;
  ariaLabel?: string;
  hideLabel?: boolean;
  placeholder?: string;
  value?: string;
  description?: string;
  errorMessage?: string;
  state?: AreaState;
  size?: string;
  maxLength?: number;
  enforceLimit?: boolean;
  minHeight?: number;
  maxHeight?: number;
  height?: number;
  resizable?: boolean;
  notes?: string;
};
type Example = { label: string; areas?: DemoArea[]; notes?: string };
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

export const STATES: AreaState[] = [
  "default",
  "hover",
  "focus",
  "loading",
  "skeleton",
  "disabled",
  "danger",
];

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

const ATTR: Partial<Record<AreaState, string>> = {
  hover: "data-hovered",
  focus: "data-focus-within",
};

export function DemoTextArea({ a }: { a: DemoArea }) {
  const state = a.state ?? "default";
  return (
    <ForcedState attr={ATTR[state] ?? null}>
      <TextArea
        label={a.label}
        isLabelHidden={a.hideLabel}
        aria-label={a.label ? undefined : a.ariaLabel}
        placeholder={a.placeholder}
        defaultValue={a.value}
        description={a.description}
        errorMessage={a.errorMessage}
        isInvalid={state === "danger"}
        isDisabled={state === "disabled"}
        isPending={state === "loading"}
        isSkeleton={state === "skeleton"}
        maxLength={a.maxLength}
        isLimitEnforced={a.enforceLimit}
        minHeight={a.minHeight}
        maxHeight={a.maxHeight}
        defaultHeight={a.height}
        isResizable={a.resizable}
        size={(a.size ?? "40") as TextAreaSize}
      />
    </ForcedState>
  );
}

type ScaleRow = {
  height: number;
  typography: string;
  fontSize: number;
  lineHeight: number;
  icon: number;
  radius: number;
  textField: Record<string, number | string>;
  textArea: Record<string, number | string>;
};
const sizeScale = (
  components as unknown as {
    sizeScale: { sizes: Record<string, ScaleRow> };
  }
).sizeScale;
const SIZES: TextAreaSize[] = ["48", "44", "40", "36", "32", "28"];

// --- token resolver: follows text-area -> text-field -> base aliases ------
type Tok = { $value: unknown; $description?: string };
const at = (root: unknown, path: string): Tok | undefined =>
  path
    .split(".")
    .reduce<unknown>(
      (o, k) => (o == null ? o : (o as Record<string, unknown>)[k]),
      (root as Record<string, unknown>) ?? {},
    ) as Tok | undefined;
const lookup = (path: string) =>
  at(componentTokens, path) ?? at(baseTokens, path);
function resolve(path: string): { chain: string[]; value: string } {
  const chain: string[] = [];
  let v: unknown = at(componentTokens, path)?.$value;
  for (let i = 0; i < 6 && typeof v === "string" && /^\{.+\}$/.test(v); i++) {
    const next = v.slice(1, -1);
    chain.push(next);
    v = lookup(next)?.$value;
  }
  if (v && typeof v === "object" && "value" in v)
    return {
      chain,
      value: `${(v as { value: number }).value}${(v as { unit?: string }).unit ?? ""}`,
    };
  return { chain, value: typeof v === "string" ? v : "" };
}

const STYLE_GROUPS: Array<{ title: string; note: string; paths: string[] }> = [
  {
    title: "Height range",
    note: "The field starts at the minimum and the user drags the handle up to the maximum; the text scrolls inside beyond it. One range for every size; the minHeight, maxHeight and defaultHeight props override it per field (proposal).",
    paths: ["text-area.height.min", "text-area.height.max"],
  },
  {
    title: "Resize handle",
    note: "Two diagonal strokes in a 24 × 24 px hit area at the bottom-right (proposal).",
    paths: [
      "text-area.handle.size",
      "text-area.handle.hit-size",
      "text-area.handle.color.default",
      "text-area.handle.color.active",
    ],
  },
  {
    title: "Counter (helper row, right)",
    note: "Shown when maxLength is set. Evgeny (t68u): danger color when exceeded.",
    paths: [
      "text-area.counter.font.size",
      "text-area.counter.line-height",
      "text-area.counter.gap",
      "text-area.counter.color.default",
      "text-area.counter.color.exceeded",
    ],
  },
  {
    title: "Motion",
    note: "Colors and strokes only; the height follows the pointer. prefers-reduced-motion collapses the durations to 0 ms.",
    paths: ["text-area.transition.duration", "text-area.transition.easing"],
  },
  {
    title: "Shared with TextField (aliases)",
    note: "The same values, so a TextField, dark or high-contrast change reaches the Textarea.",
    paths: [
      "text-area.border.color.default",
      "text-area.border.color.focus",
      "text-area.background.color.default",
      "text-area.danger.border.color",
      "text-area.label.font.size",
      "text-area.helper.font.size",
      "text-area.state-layer.opacity.hover",
    ],
  },
];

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
      <div className="flex flex-col gap-3">
        {ex.areas?.map((a) => (
          <div key={JSON.stringify(a)} className="w-full max-w-[320px]">
            <DemoTextArea a={a} />
            {a.notes ? (
              <div className="mt-1 text-[11px]" style={muted}>
                {a.notes}
              </div>
            ) : null}
          </div>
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
    "Visible label, associated with the textarea. Optional: without it pass aria-label.",
  ],
  [
    "isLabelHidden",
    "boolean",
    "false",
    "Hide the label visually and keep it for assistive tech (Figma: Label off).",
  ],
  ["placeholder", "string", "—", "Hint or example while the field is empty."],
  [
    "labelDescription",
    "ReactNode",
    "—",
    "Gray line under the label (Label description), added to aria-describedby.",
  ],
  ["description", "ReactNode", "—", "Helper text, left of the helper row."],
  [
    "errorMessage",
    "ReactNode",
    "—",
    "Shown instead of the helper text while isInvalid (RAC FieldError).",
  ],
  [
    "maxLength",
    "number",
    "—",
    "Character limit. Shows the counter (42/200) at the right of the helper row. Soft limit: the counter and the field turn danger when the text is longer.",
  ],
  [
    "isLimitEnforced",
    "boolean",
    "false",
    "Also set the native maxlength: typing and pasting stop at the limit.",
  ],
  [
    "minHeight / maxHeight",
    "number (px)",
    "80 / 256 (tokens)",
    "Height range the handle moves in. Defaults come from text-area.height.min / max.",
  ],
  [
    "defaultHeight",
    "number (px)",
    "min",
    "Starting height, between min and max.",
  ],
  [
    "onHeightChange",
    "(height: number) => void",
    "—",
    "Called while the user drags or uses the keyboard on the handle.",
  ],
  [
    "isResizable",
    "boolean",
    "true",
    "Show the resize handle at the bottom-right.",
  ],
  [
    "isInvalid",
    "boolean",
    "false",
    "Danger. Also set when the text is longer than maxLength.",
  ],
  ["isDisabled", "boolean", "false", "Disabled fill and text; no handle."],
  [
    "isPending",
    "boolean",
    "false",
    "Loading: spinner at the top-right, aria-busy; the field stays editable.",
  ],
  [
    "isSkeleton",
    "boolean",
    "false",
    "Placeholder while the form loads: skeleton fill, not focusable, aria-hidden.",
  ],
  [
    "size",
    '"48" | "44" | "40" | "36" | "32" | "28"',
    '"40"',
    "Same sizes as TextField and Button. Sets text, paddings and radius, not the height.",
  ],
  ["aria-label", "string", "—", "Accessible name when there is no label."],
  [
    "value, defaultValue, onChange, name, …",
    "RAC TextFieldProps",
    "—",
    "Everything else from react-aria-components TextField.",
  ],
];

const USAGE = `import { TextArea } from "@goodlam/react";

<TextArea
  label="Bio"
  size="40"
  placeholder="Tell people about yourself"
  description="Shown on your public profile."
  maxLength={200}
  isInvalid={Boolean(error)}
  errorMessage={error}
/>

// Label hidden, still named for screen readers.
<TextArea label="Reply" isLabelHidden placeholder="Write a reply" />

// Another height range (px).
<TextArea label="Notes" minHeight={120} maxHeight={320} />`;

const MCP_CALL = `// MCP: check_violations
{
  "textArea": {
    "size": "40",
    "minHeight": 120,
    "maxHeight": 320,
    "hasLabel": true
  }
}
// -> { "violations": [] }

// A hand-made counter and a fixed CSS height:
{ "textArea": { "cssHeight": "300px", "customCounter": true } }
// -> text-area-height-range, text-area-counter-from-max-length`;

const MATRIX_COPY = {
  label: "Feedback",
  placeholder: "Tell us what happened",
  value:
    "The export button is hard to find. I looked in the toolbar first, then in the menu.",
  description: "We read every message.",
};

export function TextAreaShowcase() {
  const rules = doc.groupRules;
  return (
    <>
      <ShowcaseSection>
        <p className="mb-4 text-sm" style={muted}>
          The real <code>@goodlam/react</code> Textarea (React Aria Components +
          tailwind-variants), styled only by <code>--gd-text-area-*</code>{" "}
          variables generated from the JSON tokens. It is the TextField, taller:
          the same states, sizes, paddings, radius and type, a 13 px label and
          an 11 px helper, plus a drag handle at the bottom-right, a height
          range and a character counter. Use the Theme and Mode switchers above
          for light, dark and high contrast. Component status: placeholder
          (waiting for approval).
        </p>
        <div className="grid max-w-[720px] gap-6 sm:grid-cols-2">
          <TextArea
            label="Bio"
            placeholder="Tell people about yourself"
            description="Shown on your public profile."
            maxLength={200}
            defaultValue="Product designer in Berlin."
          />
          <TextArea
            label="Reply"
            isLabelHidden
            placeholder="Write a reply (label hidden)"
            maxLength={120}
          />
        </div>
      </ShowcaseSection>

      <RulesDownload component="text-area" rulesHref="#rules" />

      <ShowcaseSection title="Style description">
        <p className="mb-4 text-sm" style={muted}>
          What is the same as the TextField: stroke, fill, text and placeholder
          colors, states, danger, the 13/20 label and 11/18 helper, the inline
          paddings, radius and text size of every size. What is new: the height
          range, the block padding (= the field padding, so the text sits the
          same distance from every edge), the handle, the counter and the motion
          tokens. Tokens: <code>text-area.*</code> in components.tokens.json;
          every shared one aliases <code>text-field.*</code>.
        </p>
        <div className="overflow-x-auto">
          <table className="mb-6 w-full text-left text-xs">
            <thead>
              <tr style={muted}>
                <th className="py-2 pr-4 font-medium">Size</th>
                <th className="py-2 pr-4 font-medium">Text / line</th>
                <th className="py-2 pr-4 font-medium">Padding inline</th>
                <th className="py-2 pr-4 font-medium">Padding block</th>
                <th className="py-2 pr-4 font-medium">Text inset</th>
                <th className="py-2 font-medium">Radius</th>
              </tr>
            </thead>
            <tbody>
              {SIZES.map((size) => {
                const row = sizeScale.sizes[size];
                return (
                  <tr key={size} className="border-t font-mono" style={line}>
                    <td className="py-2 pr-4">{size}</td>
                    <td className="py-2 pr-4">
                      {row.fontSize}/{row.lineHeight}
                    </td>
                    <td className="py-2 pr-4">{row.textField.paddingInline}</td>
                    <td className="py-2 pr-4">{row.textArea.paddingBlock}</td>
                    <td className="py-2 pr-4">
                      {Number(row.textField.paddingInline) +
                        Number(row.textField.inputPaddingInline)}
                    </td>
                    <td className="py-2">{row.radius}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          {STYLE_GROUPS.map((g) => (
            <div key={g.title}>
              <h3 className="mb-1 text-base font-semibold">{g.title}</h3>
              <p className="mb-2 text-xs" style={muted}>
                {g.note}
              </p>
              <table className="w-full text-left text-xs">
                <tbody>
                  {g.paths.map((p) => {
                    const r = resolve(p);
                    return (
                      <tr key={p} className="border-t align-top" style={line}>
                        <td className="py-1.5 pr-3 font-mono">{p}</td>
                        <td className="py-1.5 font-mono" style={muted}>
                          {r.chain.length ? `{${r.chain[0]}}` : ""}
                          {r.value ? ` = ${r.value}` : ""}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ))}
        </div>
        <p className="mt-4 text-xs" style={muted}>
          High contrast: <code>data-mode=&quot;high-contrast&quot;</code> on the
          theme root. When high contrast mode is enabled (it applies to the
          whole theme at the top level), components use higher-contrast colors
          and harder shadows. The Textarea needs no override of its own: its
          tokens alias the TextField tokens, which carry the HC values (stroke{" "}
          <code>fg.color.muted</code>).
        </p>
      </ShowcaseSection>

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

      <ShowcaseSection title="Height and handle">
        <p className="mb-4 text-sm" style={muted}>
          Drag the grip at the bottom-right, or focus it (Tab) and use ArrowDown
          / ArrowUp (one line), Home and End. The field stays between{" "}
          <code>text-area.height.min</code> and <code>height.max</code>; the
          text scrolls inside beyond that. Left: the default (minimum). Middle:
          a taller start (<code>defaultHeight</code>). Right: a short range (
          <code>maxHeight</code> 120) with long text scrolling inside.
        </p>
        <div
          id="height-handle"
          className="grid max-w-[900px] gap-6 md:grid-cols-3"
        >
          <DemoTextArea
            a={{ label: "Default", placeholder: "Minimum height, 80 px" }}
          />
          <DemoTextArea
            a={{
              label: "Taller start",
              height: 160,
              placeholder: "Starts at 160 px",
            }}
          />
          <DemoTextArea
            a={{
              label: "Short range",
              maxHeight: 120,
              minHeight: 80,
              value:
                "A long answer keeps going past the end of the box. The handle stops at the maximum, and the text scrolls inside the field instead of growing the page. One more sentence, so there is something to scroll.",
            }}
          />
        </div>
      </ShowcaseSection>

      <ShowcaseSection title="Counter">
        <p className="mb-4 text-sm" style={muted}>
          Shown when <code>maxLength</code> is set, at the right of the helper
          row. Past the limit the counter and the field turn danger (soft
          limit); <code>isLimitEnforced</code> stops typing at the limit
          instead.
        </p>
        <div id="counter" className="grid max-w-[900px] gap-6 md:grid-cols-3">
          {(
            [
              [
                "Counter only",
                { label: "Summary", value: "Quarterly report", maxLength: 120 },
              ],
              [
                "With helper",
                {
                  label: "Summary",
                  value: "Quarterly report",
                  maxLength: 120,
                  description: "Shown in the digest.",
                },
              ],
              [
                "Exceeded",
                {
                  label: "Summary",
                  value: "Quarterly report with all the numbers and a note",
                  maxLength: 30,
                  errorMessage: "Cut the summary to 30 characters.",
                  state: "danger",
                },
              ],
            ] as Array<[string, DemoArea]>
          ).map(([title, a]) => (
            <div key={title}>
              <div className="mb-2 text-xs font-medium" style={muted}>
                {title}
              </div>
              <DemoTextArea a={a} />
            </div>
          ))}
        </div>
        <div className="mt-6 max-w-[300px]">
          <div className="mb-2 text-xs font-medium" style={muted}>
            Soft limit, live: type past 20 characters
          </div>
          <DemoTextArea
            a={{
              label: "Try it",
              value: "Type a few more words here",
              maxLength: 20,
            }}
          />
        </div>
      </ShowcaseSection>

      <ShowcaseSection title="Label on and off">
        <p className="mb-4 text-sm" style={muted}>
          The label is optional (Figma boolean Label). Hidden with{" "}
          <code>isLabelHidden</code> it stays the accessible name; with no label
          pass <code>aria-label</code>.
        </p>
        <div id="label" className="grid max-w-[900px] gap-6 md:grid-cols-3">
          {(
            [
              ["Label on", { label: "Comment", placeholder: "Add a comment" }],
              [
                "Label hidden",
                {
                  label: "Comment",
                  hideLabel: true,
                  placeholder: "Add a comment",
                },
              ],
              [
                "No label, aria-label",
                { ariaLabel: "Comment", placeholder: "Add a comment" },
              ],
            ] as Array<[string, DemoArea]>
          ).map(([title, a]) => (
            <div key={title}>
              <div className="mb-2 text-xs font-medium" style={muted}>
                {title}
              </div>
              <DemoTextArea a={a} />
            </div>
          ))}
        </div>
      </ShowcaseSection>

      <ShowcaseSection title="Rules">
        <p id="rules" className="mb-4 text-sm" style={muted}>
          STRICT rules fail MCP <code>check_violations</code> (input{" "}
          <code>textArea</code>). Accepted rules come from Evgeny (t60u, t62u,
          t68u); the rest are proposals for review.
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

      <ShowcaseSection title="MCP data">
        <p className="mb-3 text-sm" style={muted}>
          <code>get_component_rules</code> with <code>text-area</code> returns
          the rules MD, its JSON mirror, the component API and the size scale;{" "}
          <code>get_tokens</code> lists the <code>text-area.*</code> tokens;{" "}
          <code>check_violations</code> accepts a <code>textArea</code> input
          for the STRICT rules.
        </p>
        <pre
          className="overflow-x-auto rounded-[var(--gd-radius-10)] p-4 text-xs leading-5"
          style={{ background: "var(--gd-bg-color-index-4)" }}
        >
          <code>{MCP_CALL}</code>
        </pre>
      </ShowcaseSection>

      <ShowcaseSection title="Sizes">
        <p className="mb-4 text-sm" style={muted}>
          The same sizes as TextField and Button. Each row: the TextField of
          that size (for comparison; the text starts at the same inset), an
          empty Textarea, and a filled, focused Textarea with a counter.
        </p>
        <div className="overflow-x-auto">
          <table className="text-xs">
            <thead>
              <tr style={muted}>
                <th className="pr-4 pb-2 text-left font-medium">Size</th>
                <th className="px-3 pb-2 text-left font-medium">TextField</th>
                <th className="px-3 pb-2 text-left font-medium">Textarea</th>
                <th className="px-3 pb-2 text-left font-medium">
                  Filled + focus + counter
                </th>
              </tr>
            </thead>
            <tbody>
              {SIZES.map((size) => (
                <tr key={size} className="align-top">
                  <td className="py-2 pr-4 font-mono">{size}</td>
                  <td className="w-[252px] px-3 py-2">
                    <TextField
                      aria-label={`TextField ${size}`}
                      placeholder="Search"
                      size={size as TextFieldSize}
                    />
                  </td>
                  <td className="w-[252px] px-3 py-2">
                    <DemoTextArea
                      a={{
                        ariaLabel: `Size ${size}`,
                        placeholder: "Search",
                        size,
                      }}
                    />
                  </td>
                  <td className="w-[252px] px-3 py-2">
                    <DemoTextArea
                      a={{
                        ariaLabel: `Size ${size} filled`,
                        value: "invoice 2024",
                        size,
                        state: "focus",
                        maxLength: 200,
                      }}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ShowcaseSection>

      <ShowcaseSection title="States × content">
        <p className="mb-4 text-sm" style={muted}>
          {STATES.length} states × 2 contents = {STATES.length * 2} fields,
          matching the Figma Textarea set. Hover and focus are static copies of
          the live states (the data-* attributes RAC sets); every field is
          interactive. All states follow the TextField and wait for review.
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
                  </td>
                  {(["placeholder", "filled"] as const).map((content) => (
                    <td key={content} className="w-[300px] px-3 py-3">
                      <DemoTextArea
                        a={{
                          label: MATRIX_COPY.label,
                          placeholder: MATRIX_COPY.placeholder,
                          value:
                            content === "filled"
                              ? MATRIX_COPY.value
                              : undefined,
                          description: MATRIX_COPY.description,
                          errorMessage:
                            state === "danger"
                              ? "Tell us a little more about what you tried."
                              : undefined,
                          maxLength: 200,
                          state,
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
