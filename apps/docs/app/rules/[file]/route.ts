import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";

export const dynamic = "force-static";

function repoRoot(): string {
  let dir = process.cwd();
  for (;;) {
    if (existsSync(join(dir, "pnpm-workspace.yaml"))) return dir;
    const parent = dirname(dir);
    if (parent === dir) {
      throw new Error(`repo root not found from ${process.cwd()}`);
    }
    dir = parent;
  }
}

function resolveFile(file: string): { path: string; type: string } | null {
  if (file.includes("..") || file.includes("/") || file.includes("\\")) {
    return null;
  }
  const root = repoRoot();
  if (file.endsWith(".rules.md")) {
    return {
      path: join(root, "packages/spec/rules", file),
      type: "text/markdown; charset=utf-8",
    };
  }
  if (file.endsWith(".rules.json")) {
    return {
      path: join(root, "packages/spec/examples/component-rules", file),
      type: "application/json; charset=utf-8",
    };
  }
  if (file.endsWith(".styles.json")) {
    return {
      path: join(root, "packages/spec/examples/component-styles", file),
      type: "application/json; charset=utf-8",
    };
  }
  return null;
}

export function generateStaticParams() {
  const root = repoRoot();
  const taken = new Set(
    readdirSync(join(root, "apps/docs/app/rules")).filter(
      (name) => !name.startsWith("["),
    ),
  );
  const names = [
    ...readdirSync(join(root, "packages/spec/rules")).filter((n) =>
      n.endsWith(".rules.md"),
    ),
    ...readdirSync(join(root, "packages/spec/examples/component-rules")).filter(
      (n) => n.endsWith(".rules.json"),
    ),
    ...readdirSync(
      join(root, "packages/spec/examples/component-styles"),
    ).filter((n) => n.endsWith(".styles.json")),
  ];
  return [...new Set(names)]
    .filter((file) => !taken.has(file))
    .map((file) => ({ file }));
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ file: string }> },
) {
  const { file } = await context.params;
  const target = resolveFile(file);
  if (!target || !existsSync(target.path)) {
    return new Response("Not found", { status: 404 });
  }
  return new Response(readFileSync(target.path, "utf8"), {
    headers: {
      "Content-Type": target.type,
      "Content-Disposition": `inline; filename="${file}"`,
    },
  });
}
