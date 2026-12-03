import { HUES, intakeReport, typographyRoles } from "@/lib/showcase-data";
import { Badge, ShowcaseSection } from "./ui";

export function OverviewShowcase() {
  const roles = typographyRoles();
  return (
    <div className="gd-showcase">
      <p
        className="text-sm"
        style={{ color: "var(--gd-text-color-secondary)" }}
      >
        Витрина читает токены из JSON `@goodlam/spec` и CSS `@goodlam/tokens`.
        Значения на страницах не копируются вручную. Сверху — тема, режим
        отображения и вьюпорт: они действуют на весь документ.
      </p>
      <ShowcaseSection title="Состав">
        <ul className="list-disc space-y-1 pl-5 text-sm">
          <li>Цветовых рядов: {HUES.length}</li>
          <li>Ролей типографики: {roles.length} × 5 начертаний</li>
          <li>
            Достроенный радиус:{" "}
            {intakeReport.filledRadius.map((n) => `radius.${n}`).join(", ")}
          </li>
          <li>
            Neutral без variable, с доски:{" "}
            {intakeReport.filledNeutralSteps.join(", ")}
          </li>
          <li>
            Сомнительных цветов: {intakeReport.dirtyColors.length}{" "}
            <Badge tone="warn">помечены</Badge>
          </li>
        </ul>
      </ShowcaseSection>
      <ShowcaseSection title="Бренд">
        <div
          className="inline-flex items-center gap-3 rounded-[var(--gd-radius-16)] px-4 py-3"
          style={{
            background: "var(--gd-brand-color-default)",
            color: "var(--gd-text-color-on-brand)",
            boxShadow: "var(--gd-shadow-drop-3)",
          }}
        >
          <span className="text-sm font-medium">brand.color.default</span>
          <span className="text-sm">текст считает applyBrand</span>
        </div>
        <p
          className="mt-3 text-sm"
          style={{ color: "var(--gd-text-color-secondary)" }}
        >
          В base зелёный остаётся `#00fb64`. Пользователь может сменить бренд; в
          тёмной теме base слишком контрастный бренд приглушается, в high
          contrast — нет.
        </p>
      </ShowcaseSection>
    </div>
  );
}
