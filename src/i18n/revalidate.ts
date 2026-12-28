import { revalidatePath } from "next/cache";
import { LOCALES } from "./config";

/** Pages are cached per language, so both copies are dropped together. */
export function revalidateLocalizedPath(path: string, type?: "page" | "layout") {
  for (const locale of LOCALES) {
    revalidatePath(path === "/" ? `/${locale}` : `/${locale}${path}`, type);
  }
}
