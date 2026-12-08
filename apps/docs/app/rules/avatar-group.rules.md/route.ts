import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";

// Serves the hand-maintained agent rules (source of truth for placement rules)
// exactly as written in packages/spec/rules/avatar-group.rules.md. Prerendered at
// build time, so the monorepo file is read once during `next build`.
export const dynamic = "force-static";

const FILE = join("packages", "spec", "rules", "avatar-group.rules.md");

function findRules(): string {
  let dir = process.cwd();
  for (;;) {
    const candidate = join(dir, FILE);
    if (existsSync(candidate)) return candidate;
    const parent = dirname(dir);
    if (parent === dir) throw new Error(`${FILE} not found from ${process.cwd()}`);
    dir = parent;
  }
}

export function GET() {
  return new Response(readFileSync(findRules(), "utf8"), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Content-Disposition": 'inline; filename="avatar-group.rules.md"',
    },
  });
}
