"use client";

import { applyBrand } from "@goodlam/tokens";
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
export type DsMode = "base" | "high-contrast";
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

const THEME_KEY = "gd-theme";
const MODE_KEY = "gd-mode";
const VIEWPORT_KEY = "gd-viewport";

function readStore<T extends string>(
  key: string,
  allowed: T[],
  fallback: T,
): T {
  if (typeof window === "undefined") return fallback;
  const value = window.localStorage.getItem(key);
  return allowed.includes(value as T) ? (value as T) : fallback;
}

function syncDocument(theme: DsTheme, mode: DsMode, viewport: DsViewport) {
  const root = document.documentElement;
  root.setAttribute("data-theme", theme);
  root.classList.toggle("dark", theme === "dark");
  root.setAttribute("data-mode", mode);
  root.setAttribute(
    "data-contrast",
    mode === "high-contrast" ? "high" : "standard",
  );
  if (viewport === "auto") root.removeAttribute("data-viewport");
  else root.setAttribute("data-viewport", viewport);
  root.style.colorScheme = theme;

  const styles = getComputedStyle(root);
  const brand =
    styles.getPropertyValue("--gd-brand").trim() ||
    styles.getPropertyValue("--gd-color-green-500").trim();
  const background = styles
    .getPropertyValue("--gd-background-color-default")
    .trim();
  if (brand && background) {
    applyBrand(root, { brand, background, theme, mode });
  }
}

export function DsAppearanceProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<DsTheme>("light");
  const [mode, setModeState] = useState<DsMode>("base");
  const [viewport, setViewportState] = useState<DsViewport>("auto");

  useEffect(() => {
    const nextTheme = readStore(THEME_KEY, ["light", "dark"], "light");
    const nextMode = readStore(MODE_KEY, ["base", "high-contrast"], "base");
    const nextViewport = readStore(
      VIEWPORT_KEY,
      ["auto", "desktop", "tablet", "mobile"],
      "auto",
    );
    setThemeState(nextTheme);
    setModeState(nextMode);
    setViewportState(nextViewport);
    syncDocument(nextTheme, nextMode, nextViewport);
  }, []);

  useEffect(() => {
    syncDocument(theme, mode, viewport);
    window.localStorage.setItem(THEME_KEY, theme);
    window.localStorage.setItem(MODE_KEY, mode);
    window.localStorage.setItem(VIEWPORT_KEY, viewport);
  }, [theme, mode, viewport]);

  const setTheme = useCallback((next: DsTheme) => setThemeState(next), []);
  const setMode = useCallback((next: DsMode) => setModeState(next), []);
  const setViewport = useCallback(
    (next: DsViewport) => setViewportState(next),
    [],
  );

  const value = useMemo(
    () => ({ theme, mode, viewport, setTheme, setMode, setViewport }),
    [theme, mode, viewport, setTheme, setMode, setViewport],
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
