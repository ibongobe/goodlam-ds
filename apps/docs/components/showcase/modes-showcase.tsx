import {
  breakpointTokens,
  intakeReport,
  tokensManifest,
} from "@/lib/showcase-data";
import { Badge, ShowcaseSection, TokenFlags } from "./ui";

const ROLE_SWATCHES = [
  { label: "background default", css: "--gd-background-color-default" },
  { label: "background subtle", css: "--gd-background-color-subtle" },
  { label: "text default", css: "--gd-text-color-default" },
  { label: "text secondary", css: "--gd-text-color-secondary" },
  { label: "text muted", css: "--gd-text-color-muted" },
  { label: "brand", css: "--gd-brand-color-default" },
  { label: "on-brand", css: "--gd-text-color-on-brand" },
];

export function ModesShowcase() {
  const modeAxis = tokensManifest.axes?.mode;
  const viewport = tokensManifest.axes?.viewport;
  const themes = tokensManifest.themes;

  return (
    <div className="gd-showcase">
      <p
        className="mb-4 text-sm"
        style={{ color: "var(--gd-text-color-secondary)" }}
      >
        Theme and mode are independent axes. Right now mode is base |
        high-contrast. Inclusive modes can be added on this same axis later
        without breaking light/dark. The toolbar switches apply to the whole
        showcase.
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
            style={{ color: "var(--gd-text-color-secondary)" }}
          >
            {viewport.notes}
          </p>
        ) : null}
      </ShowcaseSection>
      <ShowcaseSection title="Breakpoint scale">
        <p
          className="mb-3 text-sm"
          style={{ color: "var(--gd-text-color-secondary)" }}
        >
          Tailwind default min-widths, approved in t18u/t19u. Tokens are
          breakpoint.sm–2xl and also emitted as Tailwind @theme --breakpoint-*.
          Typography roles only switch at md and lg.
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
            Object.entries(modes).map(([mode, block]) => (
              <li key={`${theme}-${mode}`}>
                <span className="font-medium">
                  {theme} / {mode}
                </span>{" "}
                <Badge tone={block.status === "draft" ? "warn" : "ok"}>
                  {block.status ?? "—"}
                </Badge>
                <div style={{ color: "var(--gd-text-color-secondary)" }}>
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
                  border: "1px solid var(--gd-background-color-index-4)",
                }}
              />
              <div className="text-xs">{item.label}</div>
              <div
                className="font-mono text-[11px]"
                style={{ color: "var(--gd-text-color-muted)" }}
              >
                {item.css}
              </div>
            </div>
          ))}
        </div>
      </ShowcaseSection>
      <ShowcaseSection title="How high contrast is built">
        <p
          className="mb-2 text-sm"
          style={{ color: "var(--gd-text-color-secondary)" }}
        >
          Draft: the least extreme Neutral step that still meets 7:1 for primary
          text and 4.5:1 for secondary/muted.
        </p>
        <pre
          className="overflow-x-auto rounded-[var(--gd-radius-12)] p-3 text-xs"
          style={{ background: "var(--gd-background-color-index-2)" }}
        >
          {JSON.stringify(intakeReport.highContrast, null, 2)}
        </pre>
      </ShowcaseSection>
    </div>
  );
}
