import {
  contrastRatio,
  formatRatio,
  HUES,
  hueSteps,
  intakeReport,
} from "@/lib/showcase-data";
import { Badge, ShowcaseSection, TokenFlags } from "./ui";

export function ColorShowcase() {
  return (
    <div className="gd-showcase">
      <p
        className="mb-4 text-sm"
        style={{ color: "var(--gd-text-color-secondary)" }}
      >
        Hex values come from the JSON. Contrast is WCAG 2 against white and
        black. The “filled” and “questionable” flags also come from the tokens,
        not from copied values.
      </p>
      {HUES.map((hue) => (
        <ShowcaseSection key={hue} title={hue}>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-5">
            {hueSteps(hue).map((item) => {
              const vsWhite = contrastRatio(item.hex, "#ffffff");
              const vsBlack = contrastRatio(item.hex, "#000000");
              const labelColor = vsBlack >= vsWhite ? "#000000" : "#ffffff";
              return (
                <div
                  key={item.step}
                  className="overflow-hidden rounded-[var(--gd-radius-12)]"
                  style={{ boxShadow: "var(--gd-shadow-drop-2)" }}
                >
                  <div
                    className="flex h-20 flex-col justify-end p-2 font-mono text-xs"
                    style={{ background: item.hex, color: labelColor }}
                  >
                    <div>{item.step}</div>
                    <div>{item.hex}</div>
                  </div>
                  <div
                    className="space-y-1 p-2 text-[11px]"
                    style={{ background: "var(--gd-background-color-index-2)" }}
                  >
                    <div>on white {formatRatio(vsWhite)}</div>
                    <div>on black {formatRatio(vsBlack)}</div>
                    <TokenFlags ext={item.ext} />
                  </div>
                </div>
              );
            })}
          </div>
        </ShowcaseSection>
      ))}
      <ShowcaseSection title="Neutral discrepancies (variable vs board)">
        <table className="w-full text-sm">
          <thead>
            <tr
              className="text-left"
              style={{ color: "var(--gd-text-color-secondary)" }}
            >
              <th className="py-1 pr-3">Token</th>
              <th className="py-1 pr-3">Variable</th>
              <th className="py-1">Board</th>
            </tr>
          </thead>
          <tbody>
            {intakeReport.discrepancies.map((row) => (
              <tr key={row.token}>
                <td className="py-1 pr-3 font-mono text-xs">{row.token}</td>
                <td className="py-1 pr-3 font-mono text-xs">{row.variable}</td>
                <td className="py-1 font-mono text-xs">{row.board}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </ShowcaseSection>
      <ShowcaseSection title="Questionable colors">
        <ul className="space-y-2 text-sm">
          {intakeReport.dirtyColors.map((item) => (
            <li key={item.token} className="flex flex-wrap items-center gap-2">
              <span
                className="inline-block size-5 rounded-[var(--gd-radius-4)]"
                style={{
                  background: item.hex,
                  boxShadow: "var(--gd-shadow-drop-1)",
                }}
              />
              <span className="font-mono text-xs">{item.token}</span>
              <Badge>{item.hex}</Badge>
              <span style={{ color: "var(--gd-text-color-secondary)" }}>
                {item.reasons.join("; ")}
              </span>
            </li>
          ))}
        </ul>
      </ShowcaseSection>
    </div>
  );
}
