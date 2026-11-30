import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const dist = fileURLToPath(new URL("../dist/", import.meta.url));
const files = await readdir(dist);
const directive = '"use client";\n';

for (const name of files) {
  if (!name.endsWith(".js")) continue;
  const path = join(dist, name);
  const source = await readFile(path, "utf8");
  if (source.startsWith('"use client"') || source.startsWith("'use client'")) {
    continue;
  }
  await writeFile(path, directive + source);
}
