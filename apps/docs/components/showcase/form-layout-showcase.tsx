"use client";

import { Button, type TextFieldSize } from "@goodlam/react";
import rulesDoc from "@goodlam/spec/examples/component-rules/form-layout.rules.json";
import { RulesDownload } from "./rules-download";
import { DemoTextField } from "./text-field-showcase";
import { Badge, ShowcaseSection } from "./ui";

const muted = { color: "var(--gd-fg-color-secondary)" };
const line = { borderColor: "var(--gd-bg-color-index-4)" };

type StackItem = {
  kind: "field" | "button" | "text";
  label?: string;
  text?: string;
  value?: string;
  placeholder?: string;
  description?: string;
  size?: string;
  variant?:
    | "accent"
    | "primary"
    | "tinted"
    | "secondary"
    | "ghost"
    | "danger"
    | "danger-tinted";
  shape?: "pill" | "rounded";
};
type Example = {
  label: string;
  direction?: "row" | "column";
  gapToken?: string;
  gap?: number;
  stack?: StackItem[];
  notes?: string;
};
type Rule = {
  id: string;
  class: "strict" | "recommendation";
  status: string;
  summary: string;
  rationale?: string;
  tokens?: string[];
  do?: Example;
  dont?: Example;
};
type Layout = Record<
  string,
  { value: number | string; token?: string; status: string }
>;

const doc = rulesDoc as unknown as {
  purpose: { summary: string; whenToUse: string[] };
  whenNotToUse: Array<{ case: string }>;
  do: string[];
  dont: string[];
  groupRules: Rule[];
  layout: Layout;
};

const GAP_ROWS: Array<[string, string, string, string]> = [
  [
    "Vertical form: input → next input, input → text, text → input (whole field blocks, helper included)",
    "16 px",
    "form.gap.vertical",
    "accepted",
  ],
  [
    "Input + button in a row",
    "button group gap of the size: 8 px at 40 (48: 10)",
    "form.gap.row = button.group.gap.N",
    "accepted",
  ],
  [
    "Input + text in a row",
    "at least 16 px",
    "form.gap.input-text",
    "accepted",
  ],
  [
    "Label → field, field → helper",
    "8 px, owned by the field",
    "text-field.gap",
    "sample",
  ],
  ["Last field → form actions", "32 px", "form.gap.actions", "accepted"],
  ["Form section → next section", "32 px", "form.gap.section", "accepted"],
];

function Stack({ ex }: { ex: Example }) {
  const row = ex.direction === "row";
  const gapTokens: Record<string, string> = {
    "{form.gap.vertical}": "var(--gd-form-gap-vertical)",
    "{form.gap.row}": "var(--gd-form-gap-row)",
    "{form.gap.input-text}": "var(--gd-form-gap-input-text)",
    "{form.gap.actions}": "var(--gd-form-gap-actions)",
    "{form.gap.section}": "var(--gd-form-gap-section)",
  };
  const gap = (ex.gapToken && gapTokens[ex.gapToken]) || `${ex.gap ?? 0}px`;
  return (
    <div
      className={row ? "flex flex-wrap items-end" : "flex flex-col"}
      style={{ gap }}
    >
      {ex.stack?.map((it) =>
        it.kind === "field" ? (
          <div
            key={JSON.stringify(it)}
            className={row ? "min-w-0 flex-1" : "w-full max-w-[280px]"}
          >
            <DemoTextField
              f={{
                label: it.label,
                placeholder: it.placeholder,
                value: it.value,
                description: it.description,
                size: it.size,
              }}
            />
          </div>
        ) : it.kind === "text" ? (
          <p
            key={JSON.stringify(it)}
            className="text-[13px] leading-5"
            style={muted}
          >
            {it.text}
          </p>
        ) : (
          <Button
            key={JSON.stringify(it)}
            variant={it.variant}
            size={(it.size ?? "40") as TextFieldSize}
            shape={it.shape}
          >
            {it.label}
          </Button>
        ),
      )}
    </div>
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
        {ex.stack ? (
          <span className="ml-2 font-mono font-normal" style={muted}>
            gap {ex.gap} px
          </span>
        ) : null}
      </div>
      {ex.stack ? <Stack ex={ex} /> : null}
      {ex.notes ? (
        <div className="text-xs" style={muted}>
          {ex.notes}
        </div>
      ) : null}
    </div>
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

export function FormLayoutShowcase() {
  const rules = doc.groupRules;
  return (
    <>
      <ShowcaseSection>
        <p className="mb-4 text-sm" style={muted}>
          {doc.purpose.summary} Accepted by Evgeny (t60u, t66u):{" "}
          <strong>16 px</strong> vertical between stacked inputs and text,
          measured between whole field blocks including helper text; the input +
          button row gap is the button group gap (8 px at 40); input + text in a
          row at least 16 px; last field to form actions 32 px; sections 32 px;
          a button in a row always aligns to the field box. Everything marked
          proposal waits for his answers.
        </p>
        <div className="max-w-[320px]">
          <Stack ex={rules[0].do as Example} />
        </div>
      </ShowcaseSection>

      <RulesDownload component="form-layout" rulesHref="#rules" />

      <ShowcaseSection title="Usage rules">
        <ul className="mb-4 list-disc pl-5 text-sm">
          {doc.purpose.whenToUse.map((w) => (
            <li key={w}>{w}</li>
          ))}
        </ul>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr style={muted}>
                <th className="py-2 pr-4 font-medium">Case</th>
                <th className="py-2 pr-4 font-medium">Gap</th>
                <th className="py-2 pr-4 font-medium">Token</th>
                <th className="py-2 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {GAP_ROWS.map(([c, gap, token, status]) => (
                <tr key={c} className="border-t align-top" style={line}>
                  <td className="py-2 pr-4 text-xs">{c}</td>
                  <td className="py-2 pr-4 font-mono text-xs">{gap}</td>
                  <td className="py-2 pr-4 font-mono text-xs">{token}</td>
                  <td className="py-2">
                    <Badge tone={status === "accepted" ? "ok" : "warn"}>
                      {status}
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
          The STRICT rule fails MCP <code>check_violations</code> (input{" "}
          <code>formLayout</code>). The accepted values come from Evgeny (t60u,
          t66u); the rest are proposals for review.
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
    </>
  );
}
