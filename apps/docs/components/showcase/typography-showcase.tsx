"use client";

import { useState } from "react";
import {
  pairingRules,
  TYPE_WEIGHTS,
  typographyRoles,
} from "@/lib/showcase-data";
import { ShowcaseSection } from "./ui";

type Weight = (typeof TYPE_WEIGHTS)[number];

export function TypographyShowcase() {
  const [weight, setWeight] = useState<Weight>("regular");
  const roles = typographyRoles();
  const rules = pairingRules();

  return (
    <div className="gd-showcase">
      <p
        className="mb-4 text-sm"
        style={{ color: "var(--gd-text-color-secondary)" }}
      >
        Inter variable, пять начертаний на каждую из 12 ролей. Размер,
        межстрочный и отступ после роли зависят от вьюпорта — переключите
        Desktop / Tablet / Mobile на панели сверху. Значения читаются из JSON,
        на странице нет копипаста кеглей.
      </p>
      <div className="mb-6 flex flex-wrap gap-1">
        {TYPE_WEIGHTS.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setWeight(item)}
            className="rounded-[var(--gd-radius-8)] px-3 py-1 text-sm"
            style={{
              background:
                item === weight
                  ? "var(--gd-brand-color-default)"
                  : "var(--gd-background-color-index-4)",
              color:
                item === weight
                  ? "var(--gd-text-color-on-brand)"
                  : "var(--gd-text-color-default)",
            }}
          >
            {item}
          </button>
        ))}
      </div>
      <ShowcaseSection title="Роли">
        <div className="space-y-8">
          {roles.map((item) => (
            <div key={item.role}>
              <div
                className="mb-2 font-mono text-xs"
                style={{ color: "var(--gd-text-color-muted)" }}
              >
                {item.role} · tracking {item.tracking}% · gap{" "}
                {item.viewport.desktop.gap} / {item.viewport.tablet.gap} /{" "}
                {item.viewport.mobile.gap}
              </div>
              <p
                style={{
                  font: `var(--gd-text-style-${item.role}-${weight})`,
                  letterSpacing: `var(--gd-text-style-${item.role}-${weight}-letter-spacing)`,
                  margin: 0,
                }}
              >
                The quick brown fox / Съешь ещё этих мягких французских булок
              </p>
            </div>
          ))}
        </div>
      </ShowcaseSection>
      <ShowcaseSection title="Адаптив из .typography">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <thead>
              <tr style={{ color: "var(--gd-text-color-secondary)" }}>
                <th className="py-2 pr-3">Роль</th>
                <th className="py-2 pr-3">Desktop</th>
                <th className="py-2 pr-3">Tablet</th>
                <th className="py-2">Mobile</th>
              </tr>
            </thead>
            <tbody>
              {roles.map((item) => (
                <tr
                  key={item.role}
                  className="border-t border-[color:var(--gd-background-color-index-4)]"
                >
                  <td className="py-2 pr-3 font-mono text-xs">{item.role}</td>
                  {(["desktop", "tablet", "mobile"] as const).map((vp) => (
                    <td key={vp} className="py-2 pr-3 font-mono text-xs">
                      {item.viewport[vp].size} / {item.viewport[vp].lineHeight}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ShowcaseSection>
      <ShowcaseSection title="Пары и отступы">
        <ul className="mb-6 space-y-2 text-sm">
          {rules.map((item) => (
            <li key={item.id}>
              <span className="font-medium">{item.summary}</span>
              {item.pairing ? (
                <span style={{ color: "var(--gd-text-color-secondary)" }}>
                  {" "}
                  — {item.pairing.from} → {item.pairing.to}
                  {item.pairing.toWeight ? ` ${item.pairing.toWeight}` : ""}
                </span>
              ) : null}
            </li>
          ))}
        </ul>
        <div className="space-y-10">
          {(["display-xl", "heading-xl"] as const).map((role) => (
            <div key={role}>
              <p
                style={{
                  font: `var(--gd-text-style-${role}-semibold)`,
                  letterSpacing: `var(--gd-text-style-${role}-semibold-letter-spacing)`,
                  margin: 0,
                  marginBottom: `var(--gd-typography-gap-${role})`,
                }}
              >
                {role} + body-primary medium
              </p>
              <p
                style={{
                  font: "var(--gd-text-style-body-primary-medium)",
                  letterSpacing:
                    "var(--gd-text-style-body-primary-medium-letter-spacing)",
                  margin: 0,
                }}
              >
                Следующий абзац стоит на токене typography.gap.{role}. Отступ
                меняется вместе с вьюпортом.
              </p>
            </div>
          ))}
        </div>
      </ShowcaseSection>
    </div>
  );
}
