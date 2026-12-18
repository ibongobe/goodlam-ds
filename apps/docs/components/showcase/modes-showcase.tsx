import { breakpointTokens, tokensManifest } from "@/lib/showcase-data";
import { Badge, ShowcaseSection, TokenFlags } from "./ui";

const ROLE_SWATCHES = [
  { label: "bg default", css: "--gd-bg-color-default" },
  { label: "bg subtle", css: "--gd-bg-color-subtle" },
  { label: "fg default", css: "--gd-fg-color-default" },
  { label: "fg secondary", css: "--gd-fg-color-secondary" },
  { label: "fg muted", css: "--gd-fg-color-muted" },
  { label: "fg brand", css: "--gd-fg-color-brand" },
  { label: "brand", css: "--gd-brand-color-default" },
  { label: "on-brand", css: "--gd-fg-color-on-brand" },
  { label: "fixed dark", css: "--gd-fixed-color-dark" },
  { label: "fixed light", css: "--gd-fixed-color-light" },
];

export function ModesShowcase() {
  const modeAxis = tokensManifest.axes?.mode;
  const viewport = tokensManifest.axes?.viewport;
  const themes = tokensManifest.themes;

  return (
    <div className="gd-showcase">
      <p
        className="mb-4 text-sm"
        style={{ color: "var(--gd-fg-color-secondary)" }}
      >
        v1 uses two themes, light and dark. The toolbar switches the whole
        showcase. Viewport only changes the typography roles that adapt.
      </p>
      <ShowcaseSection title="Axes from the manifest">
        <ul className="space-y-2 text-sm">
          <li>
            mode: {(modeAxis?.values ?? []).join(", ")}
            {modeAxis?.future?.length ? (
              <> · reserved: {modeAxis.future.join(", ")}</>
            ) : null}
          </li>
          <li>
            typography viewports: mobile {"<"}{" "}
            {viewport?.adaptive?.tabletMin ?? 768}, tablet{" "}
            {viewport?.adaptive?.tabletMin ?? 768}–
            {viewport?.adaptive?.tabletMax ?? 1023}, desktop {"≥"}{" "}
            {viewport?.adaptive?.desktopMin ?? 1024}{" "}
            {viewport?.status && viewport.status !== "accepted" ? (
              <Badge tone="warn">{viewport.status}</Badge>
            ) : (
              <Badge tone="ok">{viewport?.status ?? "accepted"}</Badge>
            )}
          </li>
        </ul>
        {viewport?.notes ? (
          <p
            className="mt-2 text-sm"
            style={{ color: "var(--gd-fg-color-secondary)" }}
          >
            {viewport.notes}
          </p>
        ) : null}
      </ShowcaseSection>
      <ShowcaseSection title="Breakpoint scale">
        <p
          className="mb-3 text-sm"
          style={{ color: "var(--gd-fg-color-secondary)" }}
        >
          Tailwind default min-widths. Tokens are breakpoint.sm–2xl and also
          emitted as Tailwind @theme --breakpoint-*. Typography roles only
          switch at md and lg.
        </p>
        <div className="space-y-2">
          {breakpointTokens().map((item) => (
            <div key={item.name} className="flex items-center gap-3 text-sm">
              <div className="w-32 font-mono text-xs">
                breakpoint.{item.name}
              </div>
              <div className="w-16 text-right font-mono text-xs">
                {item.px ?? "—"}px
              </div>
              <TokenFlags ext={item.ext} />
            </div>
          ))}
        </div>
      </ShowcaseSection>
      <ShowcaseSection title="Combination status">
        <ul className="space-y-2 text-sm">
          {Object.entries(themes).flatMap(([theme, modes]) =>
            Object.entries(modes)
              .filter(([mode]) => mode === "base")
              .map(([mode, block]) => (
                <li key={`${theme}-${mode}`}>
                  <span className="font-medium">
                    {theme} / {mode}
                  </span>{" "}
                  <Badge tone={block.status === "draft" ? "warn" : "ok"}>
                    {block.status ?? "—"}
                  </Badge>
                  <div style={{ color: "var(--gd-fg-color-secondary)" }}>
                    {block.description}
                  </div>
                </li>
              )),
          )}
        </ul>
      </ShowcaseSection>
      <ShowcaseSection title="Current role colors (live CSS variables)">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {ROLE_SWATCHES.map((item) => (
            <div key={item.css}>
              <div
                className="mb-2 h-16 rounded-[var(--gd-radius-12)]"
                style={{
                  background: `var(${item.css})`,
                  boxShadow: "var(--gd-shadow-drop-2)",
                  border: "1px solid var(--gd-bg-color-index-4)",
                }}
              />
              <div className="text-xs">{item.label}</div>
              <div
                className="font-mono text-[11px]"
                style={{ color: "var(--gd-fg-color-muted)" }}
              >
                {item.css}
              </div>
            </div>
          ))}
        </div>
      </ShowcaseSection>
    </div>
  );
}
