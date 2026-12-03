import { opacityTokens } from "@/lib/showcase-data";
import { ShowcaseSection, TokenFlags } from "./ui";

export function OpacityShowcase() {
  return (
    <ShowcaseSection>
      <p
        className="mb-4 text-sm"
        style={{ color: "var(--gd-text-color-secondary)" }}
      >
        Opacity tokens are black plus alpha, as in Figma. The scale is 1, 3, 5,
        8, 13, 18, 25, 40, 50, 66, 77, 85, 95. There is no 100 step.
      </p>
      <div
        className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-5"
        style={{
          backgroundImage:
            "linear-gradient(45deg, var(--gd-background-color-index-4) 25%, transparent 25%), linear-gradient(-45deg, var(--gd-background-color-index-4) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, var(--gd-background-color-index-4) 75%), linear-gradient(-45deg, transparent 75%, var(--gd-background-color-index-4) 75%)",
          backgroundSize: "16px 16px",
          backgroundPosition: "0 0, 0 8px, 8px -8px, -8px 0",
          padding: "12px",
          borderRadius: "var(--gd-radius-16)",
        }}
      >
        {opacityTokens().map((item) => (
          <div
            key={item.name}
            className="rounded-[var(--gd-radius-10)] p-3"
            style={{
              background: "var(--gd-background-color-default)",
              boxShadow: "var(--gd-shadow-drop-1)",
            }}
          >
            <div
              className="mb-2 h-12 rounded-[var(--gd-radius-8)]"
              style={{ background: `var(${item.cssVar})` }}
            />
            <div className="font-mono text-xs">opacity.{item.name}</div>
            <div
              className="text-xs"
              style={{ color: "var(--gd-text-color-secondary)" }}
            >
              {(item.alpha * 100).toFixed(0)}%
            </div>
            <TokenFlags ext={item.ext} />
          </div>
        ))}
      </div>
    </ShowcaseSection>
  );
}
