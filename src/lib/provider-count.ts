import type { TFunction } from "@/i18n/translate";
/** Provider count with Egyptian Arabic plural rules */
export function providerCountText(count: number, t?: TFunction): string {
  const tr = (key: string) => (t ? t(key, count) : key.replace("{0}", String(count)));
  if (count === 0) return tr("قريباً");
  if (count === 1) return tr("مقدم خدمة واحد");
  if (count === 2) return tr("اتنين مقدمين خدمة");
  return tr(count <= 10 ? "{0} مقدمين خدمة" : "{0} مقدم خدمة");
}
