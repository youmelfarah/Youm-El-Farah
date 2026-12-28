"use client";

import * as React from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { localizeHref, stripLocale } from "@/i18n/config";
import { useLocale } from "@/i18n/client";
import { cn } from "@/lib/cn";

function SwitcherLink({ query, className }: { query: string; className?: string }) {
  const locale = useLocale();
  const path = stripLocale(usePathname());
  const target = locale === "ar" ? "en" : "ar";
  return (
    // A full page load, so <html lang dir> and server content change together.
    <a
      href={localizeHref(query ? `${path}?${query}` : path, target)}
      hrefLang={target}
      lang={target}
      aria-label={target === "ar" ? "التبديل إلى العربية" : "Switch to English"}
      className={cn(
        "inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-[4px] px-2 text-sm font-medium text-text-muted transition-colors hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className
      )}
    >
      {target === "ar" ? "العربية" : "English"}
    </a>
  );
}

function WithQuery({ className }: { className?: string }) {
  return <SwitcherLink query={useSearchParams().toString()} className={className} />;
}

export function LanguageSwitcher({ className }: { className?: string }) {
  return (
    <React.Suspense fallback={<SwitcherLink query="" className={className} />}>
      <WithQuery className={className} />
    </React.Suspense>
  );
}
