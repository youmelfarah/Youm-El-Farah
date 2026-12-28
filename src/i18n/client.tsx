"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import { DirectionProvider } from "@radix-ui/react-direction";
import { DEFAULT_LOCALE, dirFor, localizeHref, stripLocale, type Locale } from "./config";
import { createT, type TFunction } from "./translate";

const LocaleContext = React.createContext<Locale>(DEFAULT_LOCALE);

export function LocaleProvider({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return (
    <LocaleContext.Provider value={locale}>
      <DirectionProvider dir={dirFor(locale)}>{children}</DirectionProvider>
    </LocaleContext.Provider>
  );
}

export function useLocale(): Locale {
  return React.useContext(LocaleContext);
}

export function useT(): TFunction {
  const locale = useLocale();
  return React.useMemo(() => createT(locale), [locale]);
}

/** next/navigation's router, keeping the visitor in their language. */
export function useLocalizedRouter() {
  const router = useRouter();
  const locale = useLocale();
  return React.useMemo(
    () => ({
      ...router,
      push: (href: string, options?: Parameters<typeof router.push>[1]) =>
        router.push(localizeHref(href, locale), options),
      replace: (href: string, options?: Parameters<typeof router.replace>[1]) =>
        router.replace(localizeHref(href, locale), options),
      prefetch: (href: string) => router.prefetch(localizeHref(href, locale)),
    }),
    [router, locale]
  );
}

/** Current path without the language prefix, for comparing and rebuilding links. */
export function useLocalizedPathname(): string {
  return stripLocale(usePathname());
}
