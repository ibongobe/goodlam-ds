"use client";

import { RootProvider } from "fumadocs-ui/provider/next";
import { type ReactNode, useEffect } from "react";
import { I18nProvider, useLocale } from "react-aria-components/I18nProvider";
import { DsAppearanceProvider } from "@/components/showcase/ds-appearance";

function SyncDocumentLocale({ children }: { children: ReactNode }) {
  const { locale, direction } = useLocale();

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = direction;
  }, [locale, direction]);

  return (
    <div dir={direction} lang={locale} className="flex min-h-screen flex-col">
      {children}
    </div>
  );
}

export function Providers({ children }: { children: ReactNode }) {
  return (
    <I18nProvider>
      <RootProvider
        theme={{
          enabled: true,
          attribute: ["class", "data-theme"],
          defaultTheme: "light",
          enableSystem: false,
          disableTransitionOnChange: true,
        }}
      >
        <DsAppearanceProvider>
          <SyncDocumentLocale>{children}</SyncDocumentLocale>
        </DsAppearanceProvider>
      </RootProvider>
    </I18nProvider>
  );
}
