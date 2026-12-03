import { intakeReport, tokensManifest } from "@/lib/showcase-data";
import { Badge, ShowcaseSection } from "./ui";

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
        Тема и режим — независимые оси. Сейчас mode = base | high-contrast.
        Позже сюда же можно добавить инклюзивные режимы, не ломая light/dark.
        Переключатели на панели действуют на всю витрину.
      </p>
      <ShowcaseSection title="Оси из манифеста">
        <ul className="space-y-2 text-sm">
          <li>
            mode: {(modeAxis?.values ?? []).join(", ")}
            {modeAxis?.future?.length ? (
              <> · зарезервировано: {modeAxis.future.join(", ")}</>
            ) : null}
          </li>
          <li>
            viewport breakpoints: {viewport?.breakpoints?.tabletMin}/
            {viewport?.breakpoints?.desktopMin}{" "}
            {viewport?.status === "draft" ? (
              <Badge tone="warn">черновик</Badge>
            ) : null}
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
      <ShowcaseSection title="Статус комбинаций">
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
      <ShowcaseSection title="Текущие role-цвета (живые CSS-переменные)">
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
      <ShowcaseSection title="Как собран high contrast">
        <p
          className="mb-2 text-sm"
          style={{ color: "var(--gd-text-color-secondary)" }}
        >
          Черновик: наименее экстремальный шаг Neutral, который ещё проходит 7:1
          для основного текста и 4.5:1 для secondary/muted.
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
