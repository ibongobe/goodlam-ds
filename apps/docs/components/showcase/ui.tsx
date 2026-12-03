import type { ReactNode } from "react";
import type { GoodlamExt } from "@/lib/showcase-data";

export function Badge({
  children,
  tone = "default",
}: {
  children: ReactNode;
  tone?: "default" | "warn" | "ok";
}) {
  const colors =
    tone === "warn"
      ? { bg: "var(--gd-color-yellow-100)", fg: "var(--gd-color-yellow-900)" }
      : tone === "ok"
        ? { bg: "var(--gd-color-green-100)", fg: "var(--gd-color-green-900)" }
        : {
            bg: "var(--gd-background-color-index-4)",
            fg: "var(--gd-text-color-secondary)",
          };
  return (
    <span
      className="inline-flex rounded-[var(--gd-radius-6)] px-1.5 py-0.5 text-[11px] leading-4 font-medium"
      style={{ background: colors.bg, color: colors.fg }}
    >
      {children}
    </span>
  );
}

export function TokenFlags({ ext }: { ext: GoodlamExt }) {
  return (
    <span className="inline-flex flex-wrap gap-1">
      {ext.filled ? <Badge>filled</Badge> : null}
      {ext.discrepancy ? <Badge>discrepancy</Badge> : null}
      {ext.questionable ? <Badge tone="warn">questionable</Badge> : null}
      {ext.status === "draft" ? <Badge tone="warn">draft</Badge> : null}
      {ext.generated ? <Badge>generated</Badge> : null}
      {ext.exception ? <Badge>exception</Badge> : null}
    </span>
  );
}

export function ShowcaseSection({
  title,
  children,
}: {
  title?: string;
  children: ReactNode;
}) {
  return (
    <section className="gd-showcase mt-6">
      {title ? (
        <h2
          className="mb-3 text-lg font-semibold"
          style={{ fontFamily: "var(--gd-font-family-sans)" }}
        >
          {title}
        </h2>
      ) : null}
      {children}
    </section>
  );
}
