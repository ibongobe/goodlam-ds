"use client";

import type { ButtonSize, ButtonVariant } from "@goodlam/react";
import rulesDoc from "@goodlam/spec/examples/component-rules/button.rules.json";
import { Panel, rules } from "./button-rules-showcase";
import { DemoButtonView } from "./button-shared";
import { Badge, ShowcaseSection } from "./ui";

type Usage = { use: string; avoid?: string; status: string };
const doc = rulesDoc as unknown as {
  purpose: { summary: string; whenToUse: string[] };
  whenNotToUse: Array<{ case: string }>;
  do: string[];
  dont: string[];
  contentRules: Array<{ id: string; summary: string; severity: string }>;
  variantUsage: Array<Usage & { variant: ButtonVariant }>;
  sizeUsage: Array<Usage & { size: ButtonSize }>;
};

const muted = { color: "var(--gd-fg-color-secondary)" };
const line = { borderColor: "var(--gd-bg-color-index-4)" };
const LABEL: Record<ButtonVariant, string> = {
  accent: "Continue",
  primary: "Get started",
  tinted: "Cancel",
  secondary: "Back",
  ghost: "Dismiss",
  danger: "Delete project",
  "danger-tinted": "Remove",
};

function UsageTable({
  rows,
}: {
  rows: Array<{ key: string; demo: React.ReactNode } & Usage>;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <tbody>
          {rows.map((r) => (
            <tr key={r.key} className="border-t align-top" style={line}>
              <td className="w-48 py-3 pr-4">{r.demo}</td>
              <td className="py-3 pr-4 text-xs">
                <div className="mb-1 font-mono">{r.key}</div>
                <div>{r.use}</div>
                {r.avoid ? (
                  <div className="mt-1" style={muted}>
                    Avoid: {r.avoid}
                  </div>
                ) : null}
              </td>
              <td className="py-3">
                <Badge tone={r.status === "accepted" ? "ok" : "warn"}>
                  {r.status}
                </Badge>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function ButtonUsageRules() {
  return (
    <ShowcaseSection title="Usage rules">
      <p className="mb-2 text-sm">{doc.purpose.summary}</p>
      <ul className="mb-4 list-disc pl-5 text-sm">
        {doc.purpose.whenToUse.map((w) => (
          <li key={w}>{w}</li>
        ))}
      </ul>
      <h3 className="mt-6 mb-2 text-base font-semibold">
        When to use each variant
      </h3>
      <UsageTable
        rows={doc.variantUsage.map((u) => ({
          ...u,
          key: u.variant,
          demo: (
            <DemoButtonView
              b={{ variant: u.variant, size: "40", label: LABEL[u.variant] }}
            />
          ),
        }))}
      />
      <h3 className="mt-6 mb-2 text-base font-semibold">
        When to use each size
      </h3>
      <UsageTable
        rows={doc.sizeUsage.map((u) => ({
          ...u,
          key: `${u.size} px`,
          demo: (
            <DemoButtonView
              b={{ variant: "accent", size: u.size, label: "Save" }}
            />
          ),
        }))}
      />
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
      <p className="mt-4 text-xs" style={muted}>
        Variant and size guidance is a proposal for review. Full rules:{" "}
        <a href="/docs/button-rules" className="underline">
          Button rules
        </a>
        .
      </p>
    </ShowcaseSection>
  );
}

export function ButtonAntiPatterns() {
  return (
    <ShowcaseSection title="Anti-patterns">
      <p className="mb-2 text-sm" style={muted}>
        Live Don&apos;t examples with the real Button. STRICT ones fail MCP{" "}
        <code>check_violations</code>; each links to its rule with the correct
        version.
      </p>
      <ul className="mb-4 list-disc pl-5 text-sm">
        {doc.dont.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
      <div className="grid gap-3 md:grid-cols-2">
        {rules
          .filter((r) => r.dont)
          .map((r) => (
            <div key={r.id} className="flex flex-col gap-2">
              <div className="flex items-center gap-2 text-[11px]">
                <span
                  className="rounded-[var(--gd-radius-6)] px-1.5 py-0.5 font-bold"
                  style={{
                    background:
                      r.class === "strict"
                        ? "var(--gd-color-red-100)"
                        : "var(--gd-color-blue-100)",
                    color:
                      r.class === "strict"
                        ? "var(--gd-color-red-900)"
                        : "var(--gd-color-blue-900)",
                  }}
                >
                  {r.class === "strict" ? "STRICT" : "RECOMMENDATION"}
                </span>
                <a
                  href={`/docs/button-rules#${r.id}`}
                  className="font-mono underline"
                >
                  {r.id}
                </a>
              </div>
              {r.dont ? <Panel kind="dont" example={r.dont} /> : null}
            </div>
          ))}
      </div>
    </ShowcaseSection>
  );
}
