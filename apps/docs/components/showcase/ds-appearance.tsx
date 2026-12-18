"use client";

import { applyBrand } from "@goodlam/tokens";
import { useTheme } from "fumadocs-ui/provider/base";
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export type DsTheme = "light" | "dark";
export type DsMode = "base";
export type DsViewport = "auto" | "desktop" | "tablet" | "mobile";

interface DsAppearanceValue {
  theme: DsTheme;
  mode: DsMode;
  viewport: DsViewport;
  setTheme: (theme: DsTheme) => void;
  setMode: (mode: DsMode) => void;
  setViewport: (viewport: DsViewport) => void;
}

const DsAppearanceContext = createContext<DsAppearanceValue | null>(null);

const MODE_KEY = "gd-mode";

function syncDocument(theme: DsTheme, mode: DsMode) {
  const root = document.documentElement;
  root.setAttribute("data-theme", theme);
  root.classList.toggle("dark", theme === "dark");
  root.classList.toggle("light", theme === "light");
  root.setAttribute("data-mode", "base");
  root.setAttribute("data-contrast", "standard");
  root.removeAttribute("data-viewport");
  root.style.colorScheme = theme;

  const styles = getComputedStyle(root);
  const brand =
    styles.getPropertyValue("--gd-brand").trim() ||
    styles.getPropertyValue("--gd-color-aqua-500").trim();
  const background = styles.getPropertyValue("--gd-bg-color-default").trim();
  if (brand && background) {
    applyBrand(root, { brand, background, theme, mode });
  }
}

export function DsAppearanceProvider({ children }: { children: ReactNode }) {
  const { resolvedTheme, setTheme: setNextTheme } = useTheme();
  const theme: DsTheme = resolvedTheme === "dark" ? "dark" : "light";
  const [mode, setModeState] = useState<DsMode>("base");
  const viewport: DsViewport = "auto";

  useEffect(() => {
    if (!resolvedTheme) return;
    const frame = requestAnimationFrame(() => syncDocument(theme, "base"));
    return () => cancelAnimationFrame(frame);
  }, [resolvedTheme, theme]);

  const setTheme = useCallback(
    (next: DsTheme) => setNextTheme(next),
    [setNextTheme],
  );
  const setMode = useCallback((next: DsMode) => {
    setModeState(next);
    window.localStorage.setItem(MODE_KEY, next);
  }, []);
  const setViewport = useCallback((_next: DsViewport) => {}, []);

  const value = useMemo(
    () => ({ theme, mode, viewport, setTheme, setMode, setViewport }),
    [theme, mode, setTheme, setMode, setViewport],
  );

  return (
    <DsAppearanceContext.Provider value={value}>
      {children}
    </DsAppearanceContext.Provider>
  );
}

export function useDsAppearance(): DsAppearanceValue {
  const value = useContext(DsAppearanceContext);
  if (!value) {
    throw new Error("useDsAppearance must be used inside DsAppearanceProvider");
  }
  return value;
}
