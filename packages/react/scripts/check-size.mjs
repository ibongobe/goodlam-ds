/**
 * size-limit auto-externals every peerDependency, so RAC would not be counted.
 * This script follows docs/02: minify ESM, gzip -9, externalize only React,
 * include react-aria-components and tailwind-variants.
 */

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import { build } from "esbuild";

const require = createRequire(import.meta.url);
const root = fileURLToPath(new URL("..", import.meta.url));
const outfile = join(root, ".size-tmp/button.js");
const limitKb = 20;
const limitBytes = limitKb * 1000;

await mkdir(dirname(outfile), { recursive: true });

await build({
  entryPoints: [join(root, "src/button.tsx")],
  outfile,
  bundle: true,
  format: "esm",
  minify: true,
  platform: "browser",
  jsx: "automatic",
  external: [
    "react",
    "react-dom",
    "react/jsx-runtime",
    "react/jsx-dev-runtime",
  ],
});

const raw = await readFile(outfile);
const gzipped = gzipSync(raw, { level: 9 });
const ok = gzipped.length <= limitBytes;

const report = {
  name: "Button",
  rawBytes: raw.length,
  gzipBytes: gzipped.length,
  limitBytes,
  ok,
  esbuild: require("esbuild/package.json").version,
  method:
    "esbuild minify ESM, gzip -9, external react/react-dom, RAC + tailwind-variants included",
};

console.log(
  `${report.name}: ${(report.gzipBytes / 1000).toFixed(1)} kB gzip / limit ${limitKb} kB (${report.method})`,
);
console.log(JSON.stringify(report, null, 2));

if (!ok) {
  process.exitCode = 1;
}

await writeFile(
  join(root, ".size-tmp/report.json"),
  `${JSON.stringify(report, null, 2)}\n`,
);
