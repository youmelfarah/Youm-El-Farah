"use client";

import { useT } from "@/i18n/client";
import { translateDeep } from "@/i18n/translate";
import Image from "next/image";
import Link from "@/i18n/link";
import { FEATURED_CATEGORIES as FEATURED_CATEGORIES_SRC } from "@/content/home";
import { cn } from "@/lib/cn";
import { providerCountText } from "@/lib/provider-count";

export interface ServicePanelsProps {
  counts: Record<string, number>;
  weddingDate: string | null;
}

export function ServicePanels({ counts, weddingDate }: ServicePanelsProps) {
  const t = useT();
  const FEATURED_CATEGORIES = translateDeep(FEATURED_CATEGORIES_SRC, t);
  const query = weddingDate ? `?date=${encodeURIComponent(weddingDate)}` : "";

  // Categories with providers come first; the order inside each count stays editorial
  const panels = [...FEATURED_CATEGORIES].sort(
    (a, b) => (counts[b.slug] ?? 0) - (counts[a.slug] ?? 0)
  );

  return (
    <div className="service-panels grid grid-cols-2 gap-1.5 px-5 sm:px-8 lg:flex lg:px-0 lg:h-[min(68vh,38.75rem)] lg:flex-row lg:gap-2">
      {panels.map((category) => {
        const empty = !counts[category.slug];
        return (
          <Link
            key={category.slug}
            href={`/services/${category.slug}${query}`}
            className={cn(
              "service-panel relative block overflow-hidden rounded-[4px] bg-surface-muted last:odd:col-span-2 lg:rounded-none text-white focus-visible:outline-3 focus-visible:-outline-offset-4 focus-visible:outline-white",
              "h-44 lg:h-auto", empty ? "service-panel-empty lg:min-h-24" : "lg:min-h-[150px]"
            )}
          >
            <Image
              src={category.image}
              alt=""
              fill
              sizes="(max-width: 1023px) 100vw, 36vw"
              className="object-cover"
              style={{ objectPosition: category.focus }}
            />
            {/* Dark scrim for legibility */}
            <span
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-scrim/85 to-scrim/10 lg:from-scrim/85 lg:via-scrim/20 lg:to-transparent"
            />
            <span
              className={cn(
                "absolute inset-0 flex flex-col justify-end",
                empty ? "p-3 lg:px-3.5 lg:py-6" : "p-3 lg:p-6"
              )}
            >
              <span
                className={cn(
                  "font-semibold leading-normal",
                  empty ? "text-base lg:text-lg" : "text-base lg:text-2xl"
                )}
              >
                {category.label}
              </span>
              <span className="text-sm">{providerCountText(counts[category.slug] ?? 0, t)}</span>
            </span>
          </Link>
        );
      })}
    </div>
  );
}
