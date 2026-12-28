"use client";

import * as React from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { Globe } from "@phosphor-icons/react";
import { localizeHref, stripLocale } from "@/i18n/config";
import { useLocale } from "@/i18n/client";
import { cn } from "@/lib/cn";

function SwitcherLink({ query, className }: { query: string; className?: string }) {
  const locale = useLocale();
  const path = stripLocale(usePathname());
  const target = locale === "ar" ? "en" : "ar";
  const label = target === "ar" ? "التبديل إلى العربية" : "Switch to English";
  return (
    // A full page load, so <html lang dir> and server content change together.
    <a
      href={localizeHref(query ? `${path}?${query}` : path, target)}
      hrefLang={target}
      lang={target}
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-full text-text-muted transition-colors hover:bg-surface-muted hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className
      )}
    >
      <Globe className="h-[22px] w-[22px]" aria-hidden="true" />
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
