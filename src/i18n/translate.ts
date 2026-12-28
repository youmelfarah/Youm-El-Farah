import type { Locale } from "./config";
import { en } from "./en";

export type TArg = string | number | null | undefined;
export type TFunction = ((key: string, ...args: TArg[]) => string) & { locale: Locale };

const ARABIC = /[\u0600-\u06FF]/;
let patterns: { regex: RegExp; english: string; order: number[] }[] | undefined;

/** Messages built with a number or name inside, matched against their "{0}" key. */
function matchPattern(text: string): string | undefined {
  if (!ARABIC.test(text)) return undefined;
  patterns ??= Object.entries(en)
    .filter(([key]) => /\{\d\}/.test(key) && key.replace(/\{\d\}|[^\u0600-\u06FF]/g, "").length >= 8)
    .map(([key, english]) => ({
      english,
      order: [...key.matchAll(/\{(\d)\}/g)].map((m) => Number(m[1])),
      regex: new RegExp(`^${key.replace(/[.*+?^$()|[\]\\]/g, "\\$&").replace(/\{\d\}/g, "(.+?)")}$`),
    }));
  for (const { regex, english, order } of patterns) {
    const match = regex.exec(text);
    if (match) {
      return english.replace(/\{(\d)\}/g, (_, i) => match[order.indexOf(Number(i)) + 1] ?? "");
    }
  }
  return undefined;
}

/**
 * The Arabic string is the key. Arabic returns it unchanged; English looks it up.
 * "{0}", "{1}" are replaced by the arguments. Unknown strings (user content) pass through.
 */
export function translate(locale: Locale, key: string, ...args: TArg[]): string {
  if (!key) return key;
  let text = key;
  if (locale === "en") {
    const normalized = key.replace(/\s+/g, " ").trim();
    const found = en[normalized] ?? matchPattern(normalized);
    if (found !== undefined) {
      text = `${/^\s/.test(key) ? " " : ""}${found}${/\s$/.test(key) ? " " : ""}`;
    }
  }
  // "##context" separates one Arabic word with two English meanings; it is never shown.
  text = text.replace(/##\w+$/, "");
  return args.length
    ? text.replace(/\{(\d+)\}/g, (_, i) => String(args[Number(i)] ?? ""))
    : text;
}

export function createT(locale: Locale): TFunction {
  return Object.assign((key: string, ...args: TArg[]) => translate(locale, key, ...args), { locale });
}

/** Translates every string inside plain content objects and arrays. */
export function translateDeep<T>(value: T, t: TFunction): T {
  if (typeof value === "string") return t(value) as T;
  if (Array.isArray(value)) return value.map((item) => translateDeep(item, t)) as T;
  if (value && typeof value === "object" && Object.getPrototypeOf(value) === Object.prototype && !("$$typeof" in value)) {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, translateDeep(item, t)])
    ) as T;
  }
  return value;
}

/** Categories only store an Arabic name; admin-added ones fall back to their English slug. */
export function categoryName(t: TFunction, category: { nameAr: string; slug?: string | null }): string {
  const translated = t(category.nameAr);
  if (!/[؀-ۿ]/.test(translated) || !category.slug) return translated;
  return t.locale === "en"
    ? category.slug.replace(/-/g, " ").replace(/^\w/, (c) => c.toUpperCase())
    : translated;
}
