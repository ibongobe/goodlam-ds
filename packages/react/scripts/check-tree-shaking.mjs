/**
 * Tree-shaking check for the layout parts (t73u). Needs `pnpm build` first.
 * Bundles consumer code that imports ONE part through the package index and
 * through the layout barrel, and fails if it costs more than the part's own
 * entry plus 1 kB (so the other parts and their dependencies were dropped).
 */
import { gzipSync } from "node:zlib";
import { build } from "esbuild";

const dist = new URL("../dist/", import.meta.url).pathname;
const size = async (src) => {
  const r = await build({
    stdin: { contents: src, resolveDir: dist },
    bundle: true,
    minify: true,
    format: "esm",
    write: false,
    external: ["react", "react-dom", "react/jsx-runtime"],
    logLevel: "silent",
  });
  return gzipSync(r.outputFiles[0].contents, { level: 9 }).length / 1000;
};

const parts = [
  ["Card", "card"],
  ["Grid", "grid"],
  ["PageHeader", "page-header"],
  ["TopBar", "top-bar"],
  ["Sidebar", "sidebar"],
  ["AppShell", "app-shell"],
];
let failed = false;
for (const [name, entry] of parts) {
  const own = await size(
    `import { ${name} } from "./${entry}.js"; console.log(${name});`,
  );
  for (const via of ["index", "layout"]) {
    const s = await size(
      `import { ${name} } from "./${via}.js"; console.log(${name});`,
    );
    const ok = s <= own + 1;
    failed ||= !ok;
    console.log(
      `${ok ? "ok  " : "FAIL"} ${name} via ${via}.js: ${s.toFixed(1)} kB (own entry ${own.toFixed(1)} kB)`,
    );
  }
}
if (failed) process.exitCode = 1;
