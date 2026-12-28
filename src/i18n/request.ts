/** Server actions and route handlers: the proxy sets x-locale on every request. */
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { localizeHref, toLocale, type Locale } from "./config";
import { createT, type TFunction } from "./translate";

export async function getRequestLocale(): Promise<Locale> {
  return toLocale((await headers()).get("x-locale"));
}

export async function getRequestT(): Promise<TFunction> {
  return createT(await getRequestLocale());
}

export async function localizedRedirect(path: string): Promise<never> {
  redirect(localizeHref(path, await getRequestLocale()));
}
