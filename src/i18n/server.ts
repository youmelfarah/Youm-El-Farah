/** Server Components only (next/root-params). Actions and route handlers use ./request. */
import { lang } from "next/root-params";
import { toLocale, type Locale } from "./config";
import { createT, type TFunction } from "./translate";

export async function getLocale(): Promise<Locale> {
  return toLocale(await lang());
}

export async function getT(): Promise<TFunction> {
  return createT(await getLocale());
}
