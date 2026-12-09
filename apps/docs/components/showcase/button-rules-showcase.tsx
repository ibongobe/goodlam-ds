"use client";

import { TextField, type TextFieldSize } from "@goodlam/react";
import rulesDoc from "@goodlam/spec/examples/component-rules/button.rules.json";
import components from "@goodlam/spec/examples/tokens/components.tokens.json";
import { IconCheck, IconX } from "@tabler/icons-react";
import {
  type DemoButton,
  DemoButtonView,
  SIZES,
  tokenVar,
} from "./button-shared";
import { RulesDownload } from "./rules-download";
import { Badge, ShowcaseSection } from "./ui";

export type Example = {
  label: string;
  buttons?: DemoButton[];
  fields?: Array<{ ariaLabel?: string; placeholder?: string; size?: string }>;
  direction?: "row" | "column";
  gapToken?: string;
  notes?: string;
};
export type GroupRule = {
  id: string;
  class: "strict" | "recommendation";
  status: string;
  severity?: string;
  summary: string;
  rationale?: string;
  mcpCheck?: string;
  tokens?: string[];
  do?: Example;
  dont?: Example;
};

export const rules = (rulesDoc as unknown as { groupRules: GroupRule[] })
  .groupRules;
const gapTokens = (
  components as unknown as {
    button: { group: { gap: Record<string, { $value: string }> } };
  }
).button.group.gap;
const px = (ref: string) => Number(ref.replace(/[{}]/g, "").split(".").pop());

const muted = { color: "var(--gd-fg-color-secondary)" };
const line = { borderColor: "var(--gd-bg-color-index-4)" };

export function Group({ example }: { example: Example }) {
  const buttons = example.buttons ?? [];
  const size = buttons[0]?.size ?? "40";
  const gap = example.gapToken
    ? tokenVar(example.gapToken)
    : `var(--gd-button-group-gap-${size})`;
  const column = example.direction === "column";
  return (
    <div
      className={
        column ? "flex max-w-80 flex-col" : "flex flex-wrap items-center"
      }
      style={{ gap }}
    >
      {example.fields?.map((f) => (
        <div key={JSON.stringify(f)} className="w-56">
          <TextField
            aria-label={f.ariaLabel}
            placeholder={f.placeholder}
            size={(f.size ?? "40") as TextFieldSize}
          />
        </div>
      ))}
      {buttons.map((b) => (
        <DemoButtonView
          key={`${b.variant}-${b.size}-${b.label ?? b.state ?? b.ariaLabel}`}
          b={b}
        />
      ))}
    </div>
  );
}

export function Panel({
  kind,
  example,
}: {
  kind: "do" | "dont";
  example: Example;
}) {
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
      <div className="flex items-center gap-1.5 text-xs font-semibold">
        <span
          className="inline-flex size-4 items-center justify-center rounded-full"
          style={{
            background: ok
              ? "var(--gd-color-green-500)"
              : "var(--gd-color-red-500)",
            color: "var(--gd-color-neutral-0)",
          }}
        >
          {ok ? (
            <IconCheck stroke={1.5} size={12} />
          ) : (
            <IconX stroke={1.5} size={12} />
          )}
        </span>
        {ok ? "Do" : "Don't"} — {example.label}
      </div>
      <Group example={example} />
      {example.notes ? (
        <div className="text-xs" style={muted}>
          {example.notes}
        </div>
      ) : null}
      {example.gapToken ? (
        <div className="font-mono text-[11px]" style={muted}>
          gap {example.gapToken}
        </div>
      ) : null}
    </div>
  );
}

function RuleCard({ rule }: { rule: GroupRule }) {
  const strict = rule.class === "strict";
  return (
    <article
      id={rule.id}
      className="scroll-mt-28 rounded-[var(--gd-radius-16)] border p-5"
      style={line}
    >
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <span
          className="rounded-[var(--gd-radius-6)] px-1.5 py-0.5 text-[11px] font-bold tracking-wide"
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
        <Badge tone={rule.status === "accepted" ? "ok" : "warn"}>
          {rule.status}
        </Badge>
        <code className="text-xs">{rule.id}</code>
      </div>
      <p className="mb-1 text-sm font-medium">{rule.summary}</p>
      {rule.rationale ? (
        <p className="mb-2 text-xs" style={muted}>
          {rule.rationale}
        </p>
      ) : null}
      <p className="mb-4 text-xs" style={muted}>
        {rule.mcpCheck ? (
          <>
            MCP <code>check_violations</code> id: <code>{rule.mcpCheck}</code>
          </>
        ) : (
          "Guidance for agents and designers; not enforced by MCP."
        )}
      </p>
      <div className="grid gap-3 md:grid-cols-2">
        {rule.do ? <Panel kind="do" example={rule.do} /> : null}
        {rule.dont ? <Panel kind="dont" example={rule.dont} /> : null}
      </div>
    </article>
  );
}

function GapPerSize() {
  return (
    <div className="space-y-3">
      {SIZES.map((size) => {
        const ref = gapTokens[size]?.$value ?? "";
        return (
          <div key={size} className="flex flex-wrap items-center gap-4">
            <div className="w-40 font-mono text-xs">
              <div>size {size}</div>
              <div style={muted}>
                gap {px(ref)} px · {ref}
              </div>
            </div>
            <div className="flex items-center">
              <DemoButtonView
                b={{ variant: "secondary", size, label: "Cancel" }}
              />
              <span
                aria-hidden
                className="self-stretch"
                style={{
                  width: `var(--gd-button-group-gap-${size})`,
                  background:
                    "repeating-linear-gradient(45deg, var(--gd-color-red-300) 0 2px, transparent 2px 4px)",
                }}
              />
              <DemoButtonView b={{ variant: "primary", size, label: "Save" }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function ButtonRulesShowcase() {
  const strict = rules.filter((r) => r.class === "strict");
  const rec = rules.filter((r) => r.class === "recommendation");
  return (
    <>
      <ShowcaseSection>
        <p className="text-sm" style={muted}>
          Source of truth: <code>packages/spec/rules/button.rules.md</code> (the
          agent rules file you can download below). The live examples come from
          its machine mirror <code>button.rules.json</code>, which{" "}
          <code>pnpm validate</code> keeps in sync. Every example is the real
          Button. STRICT rules are enforced by MCP <code>check_violations</code>{" "}
          with a <code>group</code> input; RECOMMENDATION rules are guidance.
          Rules with status <em>proposal</em> are derived from UX heuristics and
          wait for Evgeny&apos;s confirmation. Button styles live in the tokens,
          not in the rules.
        </p>
      </ShowcaseSection>

      <RulesDownload rulesPage={false} />

      <ShowcaseSection title="Spacing per size">
        <p className="mb-4 text-sm" style={muted}>
          Gap tokens <code>button.group.gap.N</code> (hatched). 40 → 8 px is the
          given value; the others are height × 0.2 rounded to the nearest 2 px
          step (proposal).
        </p>
        <GapPerSize />
      </ShowcaseSection>

      <ShowcaseSection title={`STRICT (${strict.length})`}>
        <div className="space-y-4">
          {strict.map((r) => (
            <RuleCard key={r.id} rule={r} />
          ))}
        </div>
      </ShowcaseSection>

      <ShowcaseSection title={`RECOMMENDATION (${rec.length})`}>
        <div className="space-y-4">
          {rec.map((r) => (
            <RuleCard key={r.id} rule={r} />
          ))}
        </div>
      </ShowcaseSection>
    </>
  );
}
