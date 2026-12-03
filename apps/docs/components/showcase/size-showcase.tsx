import { sizeTokens } from "@/lib/showcase-data";
import { ShowcaseSection, TokenFlags } from "./ui";

export function SizeShowcase() {
  const items = sizeTokens();
  const max = Math.max(...items.map((item) => item.px), 1);
  return (
    <ShowcaseSection>
      <p
        className="mb-4 text-sm"
        style={{ color: "var(--gd-text-color-secondary)" }}
      >
        Шкала size из JSON. Формула: 0; 2–24 шаг 2; 28–32 шаг 4; 40–80 шаг 8;
        96–160 шаг 16; 192–256 шаг 32. Достраивать шаги не пришлось.
      </p>
      <div className="space-y-2">
        {items.map((item) => (
          <div key={item.name} className="flex items-center gap-3 text-sm">
            <div className="w-16 font-mono text-xs">size.{item.name}</div>
            <div className="w-12 text-right font-mono text-xs">{item.px}px</div>
            <div
              className="h-3 flex-1 rounded-[var(--gd-radius-4)]"
              style={{ background: "var(--gd-background-color-index-4)" }}
            >
              <div
                className="h-3 rounded-[var(--gd-radius-4)]"
                style={{
                  width: `${Math.max((item.px / max) * 100, item.px === 0 ? 0 : 0.4)}%`,
                  background: "var(--gd-brand-color-default)",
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
