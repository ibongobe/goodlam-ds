/**
 * Shared Markdown renderer for component rules. Used by
 * scripts/build-component-rules-md.mjs (docs/components/<id>-rules.md) and by
 * the docs site (/rules/<id>.rules.md), so the two never drift.
 */
const describe = (ex) => {
  if (!ex) return "";
  const btns = (ex.buttons ?? [])
    .map((b) => {
      const bits = [b.variant, b.size];
      if (b.state) bits.push(b.state);
      if (b.iconOnly)
        bits.push(
          b.ariaLabel
            ? `icon-only, aria-label "${b.ariaLabel}"`
            : "icon-only, no label",
        );
      if (b.fullWidth) bits.push("full width");
      return `${b.label ? `“${b.label}” ` : ""}(${bits.join(", ")})`;
    })
    .join(" · ");
  const extra = [
    ex.direction === "column" ? "stacked" : null,
    ex.gapToken ? `gap ${ex.gapToken}` : null,
  ]
    .filter(Boolean)
    .join(", ");
  return `${ex.label}: ${btns}${extra ? ` — ${extra}` : ""}`;
};

const tokenValue = (compTokens, ref) => {
  let node = compTokens;
  for (const k of ref.slice(1, -1).split(".")) node = node?.[k];
  const v = node?.$value;
  return typeof v === "string" ? v.replace(/^\{size\.(\d+)\}$/, "$1 px") : "";
};

/**
 * Renders a component rules document as Markdown for humans and agents.
 * @param {any} doc parsed <id>.rules.json
 * @param {any} compTokens parsed tokens/components.tokens.json (for gap values)
 * @returns {string}
 */
export function renderComponentRulesMd(doc, compTokens) {
  const L = [];
  L.push(
    `# ${doc.componentId[0].toUpperCase()}${doc.componentId.slice(1)} rules`,
    "",
  );
  L.push(
    `> Generated from \`packages/spec/examples/component-rules/${doc.componentId}.rules.json\`. Do not edit by hand.`,
    "",
  );
  L.push(`Status: **${doc.meta.status}**. ${doc.meta.notes}`, "");
  L.push("## Purpose", "", doc.purpose.summary, "");
  for (const w of doc.purpose.whenToUse) L.push(`- ${w}`);
  L.push("", "## When not to use", "");
  for (const w of doc.whenNotToUse)
    L.push(`- ${w.case}${w.useInstead ? ` Use \`${w.useInstead}\`.` : ""}`);
  if (doc.variantUsage?.length) {
    L.push(
      "",
      "## Usage by variant",
      "",
      "| Variant | Use for | Avoid | Status |",
      "| --- | --- | --- | --- |",
    );
    for (const u of doc.variantUsage)
      L.push(
        `| \`${u.variant}\` | ${u.use} | ${u.avoid ?? ""} | ${u.status} |`,
      );
  }
  if (doc.sizeUsage?.length) {
    L.push(
      "",
      "## Usage by size",
      "",
      "| Size | Use for | Avoid | Status |",
      "| --- | --- | --- | --- |",
    );
    for (const u of doc.sizeUsage)
      L.push(`| ${u.size} px | ${u.use} | ${u.avoid ?? ""} | ${u.status} |`);
  }
  L.push("", "## Do", "");
  for (const x of doc.do) L.push(`- ${x}`);
  L.push("", "## Don't (anti-patterns)", "");
  for (const x of doc.dont) L.push(`- ${x}`);
  if (doc.contentRules?.length) {
    L.push("", "## Content rules", "");
    for (const c of doc.contentRules)
      L.push(`- \`${c.id}\` (${c.severity}): ${c.summary}`);
  }
  if (doc.antiSlop?.length) {
    L.push("", "## Anti-slop", "");
    for (const a of doc.antiSlop) L.push(`- \`${a.id}\`: ${a.howItApplies}`);
  }
  const groups = doc.groupRules ?? [];
  const gap = groups.find((r) => r.tokens?.length);
  if (gap) {
    L.push(
      "",
      "## Group spacing",
      "",
      "| Button size | Gap | Token |",
      "| --- | --- | --- |",
    );
    for (const t of gap.tokens)
      L.push(
        `| ${t.match(/\.(\d+)\}$/)?.[1] ?? ""} px | ${tokenValue(compTokens, t)} | \`${t}\` |`,
      );
  }
  for (const cls of ["strict", "recommendation"]) {
    const list = groups.filter((r) => r.class === cls);
    if (!list.length) continue;
    L.push(
      "",
      cls === "strict"
        ? "## STRICT rules (prohibitions, checked by MCP `check_violations`)"
        : "## RECOMMENDATIONS (agent guidance)",
      "",
    );
    for (const r of list) {
      L.push(
        `### \`${r.id}\` — ${cls.toUpperCase()} · ${r.status === "accepted" ? "accepted" : "PROPOSAL for review"}`,
        "",
      );
      L.push(r.summary, "");
      if (r.rationale) L.push(`Why: ${r.rationale}`, "");
      if (r.do) L.push(`- ✅ Do — ${describe(r.do)}`);
      if (r.dont) L.push(`- ❌ Don't — ${describe(r.dont)}`);
      L.push("");
    }
  }
  L.push("## Agent instructions", "", "Must:");
  for (const m of doc.agentInstructions.must) L.push(`- ${m}`);
  L.push("", "Must not:");
  for (const m of doc.agentInstructions.mustNot) L.push(`- ${m}`);
  L.push("", "Stop and ask when:");
  for (const m of doc.agentInstructions.stopWhen) L.push(`- ${m}`);
  return `${L.join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trimEnd()}\n`;
}
