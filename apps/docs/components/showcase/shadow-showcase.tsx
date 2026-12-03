import { shadowTokens } from "@/lib/showcase-data";
import { ShowcaseSection } from "./ui";

export function ShadowShowcase() {
  return (
    <ShowcaseSection>
      <p
        className="mb-4 text-sm"
        style={{ color: "var(--gd-text-color-secondary)" }}
      >
        Геометрия из Figma. В режиме base альфа поднята на одну ступень шкалы
        opacity, в high contrast — ещё на одну. Переключите режим в панели
        сверху, чтобы сравнить.
      </p>
      <div
        className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3"
        style={{
          background: "var(--gd-background-color-index-2)",
          padding: 24,
          borderRadius: "var(--gd-radius-16)",
        }}
      >
        {shadowTokens().map((item) => (
          <div
            key={item.name}
            className="flex h-28 items-center justify-center rounded-[var(--gd-radius-16)]"
            style={{
              background: "var(--gd-background-color-default)",
              boxShadow: `var(${item.cssVar})`,
            }}
          >
            <span className="font-mono text-xs">shadow.{item.name}</span>
          </div>
        ))}
      </div>
    </ShowcaseSection>
  );
}
