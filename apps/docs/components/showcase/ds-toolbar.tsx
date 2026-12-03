"use client";

import {
  type DsMode,
  type DsTheme,
  type DsViewport,
  useDsAppearance,
} from "./ds-appearance";

function Segment<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: Array<{ id: T; label: string }>;
  onChange: (value: T) => void;
}) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs tracking-wide text-[color:var(--gd-text-color-muted)] uppercase">
        {label}
      </span>
      <div
        className="flex flex-wrap gap-1 rounded-[var(--gd-radius-10)] p-1"
        style={{ background: "var(--gd-background-color-index-4)" }}
      >
        {options.map((option) => {
          const active = option.id === value;
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => onChange(option.id)}
              className="rounded-[var(--gd-radius-8)] px-2.5 py-1 text-sm"
              style={{
                background: active
                  ? "var(--gd-background-color-default)"
                  : "transparent",
                color: active
                  ? "var(--gd-text-color-default)"
                  : "var(--gd-text-color-secondary)",
                boxShadow: active ? "var(--gd-shadow-drop-1)" : "none",
                fontWeight: active ? 600 : 400,
              }}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function DsToolbar() {
  const { theme, mode, viewport, setTheme, setMode, setViewport } =
    useDsAppearance();

  return (
    <div
      className="gd-showcase sticky top-0 z-20 mb-6 border-b px-1 py-3"
      style={{
        background:
          "color-mix(in srgb, var(--gd-background-color-default) 92%, transparent)",
        borderColor: "var(--gd-background-color-index-4)",
        backdropFilter: "blur(8px)",
      }}
    >
      <div className="flex flex-wrap gap-4">
        <Segment<DsTheme>
          label="Theme"
          value={theme}
          onChange={setTheme}
          options={[
            { id: "light", label: "Light" },
            { id: "dark", label: "Dark" },
          ]}
        />
        <Segment<DsMode>
          label="Mode"
          value={mode}
          onChange={setMode}
          options={[
            { id: "base", label: "Base" },
            { id: "high-contrast", label: "High contrast" },
          ]}
        />
        <Segment<DsViewport>
          label="Viewport"
          value={viewport}
          onChange={setViewport}
          options={[
            { id: "auto", label: "Auto" },
            { id: "desktop", label: "Desktop" },
            { id: "tablet", label: "Tablet" },
            { id: "mobile", label: "Mobile" },
          ]}
        />
      </div>
    </div>
  );
}
