"use client";

import * as React from "react";
import NextLink from "next/link";
import { localizeHref } from "./config";
import { useLocale } from "./client";

/** next/link that prefixes internal hrefs with the current language. */
export default function Link({ href, ...props }: React.ComponentProps<typeof NextLink>) {
  const locale = useLocale();
  const localized =
    typeof href === "string"
      ? localizeHref(href, locale)
      : href.pathname
        ? { ...href, pathname: localizeHref(href.pathname, locale) }
        : href;
  return <NextLink href={localized} {...props} />;
}
