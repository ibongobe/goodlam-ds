import { borderWidthTokens } from "@/lib/showcase-data";
import { ShowcaseSection, TokenFlags } from "./ui";

export function BorderShowcase() {
  const items = borderWidthTokens();
  return (
    <ShowcaseSection>
      <p
        className="mb-4 text-sm"
        style={{ color: "var(--gd-text-color-secondary)" }}
      >
        Generated border-width scale: 0, 1, 2, 4, 8 px. 0, 2, 4, and 8 alias the
        size token of the same number. 1 is a hairline literal — the size scale
        jumps from 0 to 2, and 1px matches the shadow hairline blur. The series
        stops at 8px: thicker strokes are rare in UI, and larger size steps are
        for spacing, not borders. These values were not in the Figma intake.
      </p>
      <div className="space-y-4">
        {items.map((item) => (
          <div key={item.name} className="flex items-center gap-3 text-sm">
            <div className="w-32 font-mono text-xs">
              border-width.{item.name}
            </div>
            <div className="w-12 text-right font-mono text-xs">
              {item.px ?? "—"}px
            </div>
            <div
              className="flex h-10 flex-1 items-center rounded-[var(--gd-radius-4)] px-3"
              style={{ background: "var(--gd-background-color-index-2)" }}
            >
              <div
                className="w-full rounded-[var(--gd-radius-4)]"
                style={{
                  background: "var(--gd-background-color-default)",
                  borderStyle: "solid",
                  borderColor: "var(--gd-text-color-default)",
                  borderWidth: `var(${item.cssVar})`,
                  minHeight: "1.5rem",
                }}
              />
            </div>
            <TokenFlags ext={item.ext} />
          </div>
        ))}
      </div>
    </ShowcaseSection>
  );
}
