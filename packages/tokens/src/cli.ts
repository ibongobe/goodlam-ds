import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { generateAll, loadDefaultSources } from "./generate.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "generated");
const check = process.argv.includes("--check");

const files = generateAll(loadDefaultSources());
mkdirSync(outDir, { recursive: true });

let failed = false;
for (const file of files) {
  const dest = join(outDir, file.path);
  if (check) {
    if (!existsSync(dest)) {
      console.error(`missing ${file.path}`);
      failed = true;
      continue;
    }
    const current = readFileSync(dest, "utf8");
    if (current !== file.content) {
      console.error(`drift ${file.path}`);
      failed = true;
      continue;
    }
    console.log(`ok  ${file.path}`);
  } else {
    writeFileSync(dest, file.content);
    console.log(`wrote ${file.path}`);
  }
}

if (failed) {
  console.error(
    "Generated files are out of date. Run: pnpm --filter @goodlam/tokens generate",
  );
  process.exitCode = 1;
}
