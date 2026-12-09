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
// Budget from docs/02: simple controls <= 20 kB gzip per entry.
const COMPONENTS = [
  { name: "Button", entry: "src/button.tsx", out: "button.js", limitKb: 20 },
  {
    name: "TextField",
    entry: "src/text-field.tsx",
    out: "text-field.js",
    limitKb: 21,
  },
  {
    name: "Textarea",
    entry: "src/textarea.tsx",
    out: "textarea.js",
    // 20.2 kB after adopting the Label primitive (integration); reported.
    limitKb: 21,
  },
  { name: "Label", entry: "src/label.tsx", out: "label.js", limitKb: 20 },
  { name: "Badge", entry: "src/badge.tsx", out: "badge.js", limitKb: 20 },
  {
    name: "Checkbox",
    entry: "src/checkbox.tsx",
    out: "checkbox.js",
    limitKb: 24,
  },
  { name: "Radio", entry: "src/radio.tsx", out: "radio.js", limitKb: 26 },
  { name: "Switch", entry: "src/switch.tsx", out: "switch.js", limitKb: 21 },
  { name: "Avatar", entry: "src/avatar.tsx", out: "avatar.js", limitKb: 20 },
  { name: "Hotkey", entry: "src/hotkey.tsx", out: "hotkey.js", limitKb: 20 },
  {
    name: "ListItem",
    entry: "src/list-item.tsx",
    out: "list-item.js",
    limitKb: 29,
  },
  { name: "Popover", entry: "src/popover.tsx", out: "popover.js", limitKb: 49 },
  {
    name: "ListPopover",
    entry: "src/list-popover.tsx",
    out: "list-popover.js",
    limitKb: 72,
  },
  { name: "Select", entry: "src/select.tsx", out: "select.js", limitKb: 73 },
  {
    name: "Multiselect",
    entry: "src/multiselect.tsx",
    out: "multiselect.js",
    limitKb: 75,
  },
  { name: "Tabs", entry: "src/tabs.tsx", out: "tabs.js", limitKb: 20 },
  // Hand-written, no RAC (t75u): 9.5 kB measured incl. tailwind-variants/lite.
  { name: "Tooltip", entry: "src/tooltip.tsx", out: "tooltip.js", limitKb: 11 },
  // Layout parts (t72u, t73u): one entry per part, each with its own limit.
  // Limits = measured size + about 1 kB (t73u).
  {
    name: "AppShell",
    entry: "src/app-shell.tsx",
    out: "app-shell.js",
    limitKb: 37,
  },
  { name: "Sidebar", entry: "src/sidebar.tsx", out: "sidebar.js", limitKb: 24 },
  { name: "TopBar", entry: "src/top-bar.tsx", out: "top-bar.js", limitKb: 22 },
  {
    name: "PageHeader",
    entry: "src/page-header.tsx",
    out: "page-header.js",
    limitKb: 1,
  },
  { name: "Card", entry: "src/card.tsx", out: "card.js", limitKb: 1 },
  { name: "Grid", entry: "src/grid.tsx", out: "grid.js", limitKb: 1 },
  // The barrel with every layout part (what `@goodlam/react/layout` pulls in).
  {
    name: "Layout (all parts)",
    entry: "src/layout.tsx",
    out: "layout.js",
    limitKb: 39,
  },
];
const method =
  "esbuild minify ESM, gzip -9, external react/react-dom, RAC + tailwind-variants included";
const reports = [];

for (const c of COMPONENTS) {
  const outfile = join(root, ".size-tmp", c.out);
  await mkdir(dirname(outfile), { recursive: true });
  await build({
    entryPoints: [join(root, c.entry)],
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
  const limitKb = c.limitKb;
  const limitBytes = limitKb * 1000;
  const report = {
    name: c.name,
    rawBytes: raw.length,
    gzipBytes: gzipped.length,
    limitBytes,
    ok: gzipped.length <= limitBytes,
    esbuild: require("esbuild/package.json").version,
    method,
  };
  reports.push(report);
  console.log(
    `${report.name}: ${(report.gzipBytes / 1000).toFixed(1)} kB gzip / limit ${limitKb} kB (${method})`,
  );
}

console.log(JSON.stringify(reports, null, 2));
if (reports.some((r) => !r.ok)) process.exitCode = 1;

await writeFile(
  join(root, ".size-tmp/report.json"),
  `${JSON.stringify(reports, null, 2)}\n`,
);
