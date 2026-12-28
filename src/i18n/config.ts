export const LOCALES = ["en", "ar"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";

export function toLocale(value: unknown): Locale {
  return value === "ar" ? "ar" : DEFAULT_LOCALE;
}

export function dirFor(locale: Locale): "rtl" | "ltr" {
  return locale === "ar" ? "rtl" : "ltr";
}

/** "/ar/services" -> "/services". Also strips the internal "/en" prefix. */
export function stripLocale(pathname: string): string {
  const match = /^\/(ar|en)(?=\/|\?|#|$)/.exec(pathname);
  if (!match) return pathname;
  const rest = pathname.slice(match[0].length);
  return rest.startsWith("/") ? rest : `/${rest}`;
}

/** Public URL of an internal path in the given locale. External URLs pass through. */
export function localizeHref(href: string, locale: Locale): string {
  if (!href.startsWith("/") || href.startsWith("//") || href.startsWith("/api/")) return href;
  const path = stripLocale(href);
  if (locale === DEFAULT_LOCALE) return path;
  if (path === "/") return "/ar";
  return path.startsWith("/?") || path.startsWith("/#") ? `/ar${path.slice(1)}` : `/ar${path}`;
}
