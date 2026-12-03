/**
 * Generates docs/components/<id>-rules.md from examples/component-rules/<id>.rules.json.
 * Do not edit the generated Markdown by hand. Run: node packages/spec/scripts/build-component-rules-md.mjs [--check]
 */
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { renderComponentRulesMd } from "./component-rules-md.mjs";

const root = fileURLToPath(new URL("../../..", import.meta.url));
const dir = join(root, "packages/spec/examples/component-rules");
const out = join(root, "docs/components");
const check = process.argv.includes("--check");

const compTokens = JSON.parse(
  await readFile(
    join(root, "packages/spec/examples/tokens/components.tokens.json"),
    "utf8",
  ),
);

await mkdir(out, { recursive: true });
let stale = false;
for (const name of (await readdir(dir)).filter((n) =>
  n.endsWith(".rules.json"),
)) {
  const doc = JSON.parse(await readFile(join(dir, name), "utf8"));
  const file = join(out, `${doc.componentId}-rules.md`);
  const md = renderComponentRulesMd(doc, compTokens);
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
