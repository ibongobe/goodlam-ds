"use client";

import components from "@goodlam/spec/examples/components.json";
import type { ReactNode } from "react";
import { RulesDownload } from "./rules-download";
import { Badge, ShowcaseSection } from "./ui";

/**
 * Shared sections for the primitive showcases (Label, Badge, Checkbox, Radio,
 * Switch, Avatar): theme × mode preview, style description from
 * components.json tokenBindings, motion, rules from the rules JSON, props and
 * code.
 */
export const muted = { color: "var(--gd-fg-color-secondary)" };
export const line = { borderColor: "var(--gd-bg-color-index-4)" };

type Rule = {
  id: string;
  class: "strict" | "recommendation";
  status: string;
  summary: string;
  rationale?: string;
  do?: { label: string; notes?: string };
  dont?: { label: string; notes?: string };
};
export type RulesDoc = {
  purpose: { summary: string; whenToUse: string[] };
  whenNotToUse: Array<{ case: string }>;
  do: string[];
  dont: string[];
  contentRules: Array<{ id: string; summary: string }>;
  groupRules: Rule[];
  variantUsage?: Array<{ variant: string; use: string; status: string }>;
  sizeUsage?: Array<{ size: string; use: string; status: string }>;
};
type Binding = {
  part: string;
  property: string;
  token: string;
  state?: string;
  variant?: Record<string, string>;
};
type Comp = {
  id: string;
  name: string;
  notes?: string;
  tokenBindings: Binding[];
  states: Array<{ id: string; source: string; description?: string }>;
};

export function comp(id: string): Comp {
  const c = (components as unknown as { components: Comp[] }).components.find(
    (x) => x.id === id,
  );
  if (!c) throw new Error(`components.json has no ${id}`);
  return c;
}

const MODES = [
  { theme: "light", mode: "base", title: "Light" },
  { theme: "dark", mode: "base", title: "Dark" },
  { theme: "light", mode: "high-contrast", title: "Light · high contrast" },
  { theme: "dark", mode: "high-contrast", title: "Dark · high contrast" },
] as const;

/**
 * The same content in light, dark and both high-contrast modes. Each panel
 * sets data-theme / data-mode, exactly as an app sets them on its root.
 */
export function ModesPreview({ children }: { children: ReactNode }) {
  return (
    <ShowcaseSection title="Themes and high contrast">
      <p className="mb-4 text-sm" style={muted}>
        High contrast is a theme-level mode: set{" "}
        <code>data-mode=&quot;high-contrast&quot;</code> (or let{" "}
        <code>prefers-contrast: more</code> apply it) once on the root, and
        every component switches to higher-contrast colors and harder shadows
        through the role and theme tokens. There is no per-component contrast
        prop.
      </p>
      <div className="grid gap-3 md:grid-cols-2">
        {MODES.map((m) => (
          <div
            key={m.title}
            data-theme={m.theme}
            data-mode={m.mode}
            className="gd-showcase rounded-[var(--gd-radius-12)] border p-4"
            style={{
              background: "var(--gd-bg-color-default)",
              borderColor: "var(--gd-bg-color-index-4)",
              color: "var(--gd-fg-color-default)",
            }}
          >
            <div className="mb-3 text-xs font-semibold" style={muted}>
              {m.title}
            </div>
            {children}
          </div>
        ))}
      </div>
    </ShowcaseSection>
  );
}

/** Style description: every token binding from components.json. */
export function StylesTable({ id }: { id: string }) {
  const c = comp(id);
  return (
    <ShowcaseSection title="Styles">
      <p className="mb-3 text-sm" style={muted}>
        Every visual value is a <code>--gd-{id}-*</code> variable from the JSON
        tokens; the table is read from <code>components.json</code>{" "}
        (tokenBindings). Status stays placeholder until Evgeny approves.
      </p>
      <div className="max-h-[420px] overflow-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr style={muted}>
              <th className="py-2 pr-4 font-medium">Part</th>
              <th className="py-2 pr-4 font-medium">When</th>
              <th className="py-2 pr-4 font-medium">Property</th>
              <th className="py-2 font-medium">Token</th>
            </tr>
          </thead>
          <tbody>
            {c.tokenBindings.map((b) => (
              <tr
                key={`${b.part}-${b.property}-${b.token}-${b.state ?? ""}`}
                className="border-t"
                style={line}
              >
                <td className="py-1.5 pr-4 font-mono">{b.part}</td>
                <td className="py-1.5 pr-4 font-mono" style={muted}>
                  {b.state ??
                    (b.variant
                      ? Object.entries(b.variant)
                          .map(([k, v]) => `${k}=${v}`)
                          .join(" ")
                      : "—")}
                </td>
                <td className="py-1.5 pr-4 font-mono">{b.property}</td>
                <td className="py-1.5 font-mono">{b.token}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </ShowcaseSection>
  );
}

export function MotionNote({ children }: { children: ReactNode }) {
  return (
    <ShowcaseSection title="Motion">
      <div className="text-sm">{children}</div>
      <p className="mt-2 text-xs" style={muted}>
        Motion tokens (accepted): <code>motion.duration.fast</code> 120 ms,{" "}
        <code>base</code> 200 ms, <code>slow</code> 320 ms.{" "}
        <code>motion.easing.standard</code> cubic-bezier(0.2, 0, 0, 1) is for
        color and state changes (hover, pressed, focus, disabled, checked
        fills); <code>motion.easing.emphasized</code> cubic-bezier(0.3, 1.4,
        0.6, 1) is for movement and appearance (switch thumb, check mark and
        radio dot pop-in, badge and popover enter). They are design tokens, not
        a user-facing setting. <code>prefers-reduced-motion: reduce</code> sets
        every duration to 0 ms.
      </p>
    </ShowcaseSection>
  );
}

export function StatesTable({ id }: { id: string }) {
  const c = comp(id);
  return (
    <div className="mt-4 overflow-x-auto">
      <table className="w-full text-left text-xs">
        <tbody>
          {c.states.map((s) => (
            <tr key={s.id} className="border-t align-top" style={line}>
              <td className="w-40 py-1.5 pr-4 font-mono">{s.id}</td>
              <td className="py-1.5 pr-4">{s.description}</td>
              <td className="py-1.5">
                <Badge tone={s.source.startsWith("evgeny") ? "ok" : "warn"}>
                  {s.source.startsWith("evgeny") ? "Evgeny" : "derived"}
                </Badge>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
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

/** Usage rules, rules with Do / Don't, anti-patterns (from the rules JSON). */
export function RulesSections({
  id,
  doc,
  examples,
}: {
  id: string;
  doc: RulesDoc;
  /** Optional live Do / Don't renders keyed by rule id. */
  examples?: Record<string, { do?: ReactNode; dont?: ReactNode }>;
}) {
  const usage = [
    ...(doc.variantUsage ?? []).map((u) => ({ k: u.variant, ...u })),
    ...(doc.sizeUsage ?? []).map((u) => ({ k: `${u.size} px`, ...u })),
  ];
  return (
    <>
      <RulesDownload component={id} rulesHref="#rules" />
      <ShowcaseSection title="Usage rules">
        <p className="mb-2 text-sm">{doc.purpose.summary}</p>
        <ul className="mb-4 list-disc pl-5 text-sm">
          {doc.purpose.whenToUse.map((w) => (
            <li key={w}>{w}</li>
          ))}
        </ul>
        {usage.length ? (
          <table className="w-full text-left text-sm">
            <tbody>
              {usage.map((u) => (
                <tr key={u.k} className="border-t align-top" style={line}>
                  <td className="w-28 py-2 pr-4 font-mono text-xs">{u.k}</td>
                  <td className="py-2 pr-4 text-xs">{u.use}</td>
                  <td className="py-2">
                    <Badge tone={u.status === "accepted" ? "ok" : "warn"}>
                      {u.status}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : null}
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
          <code>component</code>). Accepted rules come from Evgeny; the rest are
          proposals for review.
        </p>
        <div className="space-y-6">
          {doc.groupRules.map((r) => (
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
                {(["do", "dont"] as const).map((k) =>
                  r[k] ? (
                    <div
                      key={k}
                      className="flex flex-col gap-2 rounded-[var(--gd-radius-12)] border p-4"
                      style={{
                        borderColor:
                          k === "do"
                            ? "var(--gd-color-green-500)"
                            : "var(--gd-color-red-500)",
                      }}
                    >
                      <div className="text-xs font-semibold">
                        {k === "do" ? "Do" : "Don't"} — {r[k]?.label}
                      </div>
                      {examples?.[r.id]?.[k] ?? null}
                      {r[k]?.notes ? (
                        <div className="text-xs" style={muted}>
                          {r[k]?.notes}
                        </div>
                      ) : null}
                    </div>
                  ) : null,
                )}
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
          {doc.groupRules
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

export function PropsTable({
  rows,
}: {
  rows: Array<[string, string, string, string]>;
}) {
  return (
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
            {rows.map(([name, type, def, notes]) => (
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
  );
}

export function CodeBlock({ code }: { code: string }) {
  return (
    <ShowcaseSection title="Code">
      <pre
        className="overflow-x-auto rounded-[var(--gd-radius-10)] p-4 text-xs leading-5"
        style={{ background: "var(--gd-bg-color-index-4)" }}
      >
        <code>{code}</code>
      </pre>
    </ShowcaseSection>
  );
}
