/**
 * Generates docs/components/<id>-rules.md from examples/component-rules/<id>.rules.json.
 * Do not edit the generated Markdown by hand. Run: node packages/spec/scripts/build-component-rules-md.mjs [--check]
 */
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../..", import.meta.url));
const dir = join(root, "packages/spec/examples/component-rules");
const out = join(root, "docs/components");
const check = process.argv.includes("--check");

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

const compTokens = JSON.parse(
  await readFile(
    join(root, "packages/spec/examples/tokens/components.tokens.json"),
    "utf8",
  ),
);
const tokenValue = (ref) => {
  let node = compTokens;
  for (const k of ref.slice(1, -1).split(".")) node = node?.[k];
  const v = node?.$value;
  return typeof v === "string" ? v.replace(/^\{size\.(\d+)\}$/, "$1 px") : "";
};

function render(doc) {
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
        `| ${t.match(/\.(\d+)\}$/)?.[1] ?? ""} px | ${tokenValue(t)} | \`${t}\` |`,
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

await mkdir(out, { recursive: true });
let stale = false;
for (const name of (await readdir(dir)).filter((n) =>
  n.endsWith(".rules.json"),
)) {
  const doc = JSON.parse(await readFile(join(dir, name), "utf8"));
  const file = join(out, `${doc.componentId}-rules.md`);
  const md = render(doc);
  if (check) {
    const cur = await readFile(file, "utf8").catch(() => "");
    if (cur !== md) {
      stale = true;
      console.error(`stale ${file}`);
    }
  } else {
    await writeFile(file, md);
    console.log(`wrote ${file}`);
  }
}
if (stale) process.exitCode = 1;
