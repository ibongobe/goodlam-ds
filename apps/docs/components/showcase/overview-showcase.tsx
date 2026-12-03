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
        The showcase reads tokens from the `@goodlam/spec` JSON and CSS from
        `@goodlam/tokens`. Values on these pages are not copied by hand. The
        theme, display mode, and viewport controls above apply to the whole
        document.
      </p>
      <ShowcaseSection title="Contents">
        <ul className="list-disc space-y-1 pl-5 text-sm">
          <li>Color rows: {HUES.length}</li>
          <li>Typography roles: {roles.length} × 5 weights</li>
          <li>
            Filled radius:{" "}
            {intakeReport.filledRadius.map((n) => `radius.${n}`).join(", ")}
          </li>
          <li>
            Neutral steps with no variable, taken from the board:{" "}
            {intakeReport.filledNeutralSteps.join(", ")}
          </li>
          <li>
            Questionable colors: {intakeReport.dirtyColors.length}{" "}
            <Badge tone="warn">flagged</Badge>
          </li>
        </ul>
      </ShowcaseSection>
      <ShowcaseSection title="Brand">
        <div
          className="inline-flex items-center gap-3 rounded-[var(--gd-radius-16)] px-4 py-3"
          style={{
            background: "var(--gd-brand-color-default)",
            color: "var(--gd-text-color-on-brand)",
            boxShadow: "var(--gd-shadow-drop-3)",
          }}
        >
          <span className="text-sm font-medium">brand.color.default</span>
          <span className="text-sm">text color is computed by applyBrand</span>
        </div>
        <p
          className="mt-3 text-sm"
          style={{ color: "var(--gd-text-color-secondary)" }}
        >
          In base, green stays `#00fb64`. The user can change the brand. In the
          dark base theme a brand that is too contrasty is softened; in high
          contrast it is not.
        </p>
      </ShowcaseSection>
    </div>
  );
}
