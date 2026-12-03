import { radiusTokens } from "@/lib/showcase-data";
import { ShowcaseSection, TokenFlags } from "./ui";

export function RadiusShowcase() {
  return (
    <ShowcaseSection>
      <p
        className="mb-4 text-sm"
        style={{ color: "var(--gd-text-color-secondary)" }}
      >
        Радиусы из JSON. 38 — исключение, оставлен. 28 достроен по шкале size.
        9999 — <code>radius.full</code>. Плавный угол включается только через{" "}
        <code>@supports (corner-shape: squircle)</code>, иначе обычный{" "}
        <code>border-radius</code>.
      </p>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
        {radiusTokens().map((item) => (
          <div key={item.name} className="text-sm">
            <div
              className="gd-smooth-corners mb-2 flex h-24 items-center justify-center bg-[color:var(--gd-color-green-200)]"
              style={{
                borderRadius:
                  item.name === "full"
                    ? "var(--gd-radius-full)"
                    : `var(${item.cssVar})`,
                boxShadow: "var(--gd-shadow-drop-2)",
              }}
            >
              <span className="font-mono text-xs">
                {item.px == null ? item.name : `${item.px}px`}
              </span>
            </div>
            <div className="font-mono text-xs">radius.{item.name}</div>
            <TokenFlags ext={item.ext} />
          </div>
        ))}
      </div>
    </ShowcaseSection>
  );
}
