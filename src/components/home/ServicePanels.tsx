import Image from "next/image";
import Link from "next/link";
import { FEATURED_CATEGORIES } from "@/content/home";
import { cn } from "@/lib/cn";
import { providerCountText } from "@/lib/provider-count";

export interface ServicePanelsProps {
  counts: Record<string, number>;
  weddingDate: string | null;
}

export function ServicePanels({ counts, weddingDate }: ServicePanelsProps) {
  const query = weddingDate ? `?date=${encodeURIComponent(weddingDate)}` : "";

  // Categories with providers come first; the order inside each count stays editorial
  const panels = [...FEATURED_CATEGORIES].sort(
    (a, b) => (counts[b.slug] ?? 0) - (counts[a.slug] ?? 0)
  );

  return (
    <div className="service-panels flex flex-col gap-1.5 lg:h-[min(68vh,38.75rem)] lg:flex-row lg:gap-2">
      {panels.map((category) => {
        const empty = !counts[category.slug];
        return (
          <Link
            key={category.slug}
            href={`/services/${category.slug}${query}`}
            className={cn(
              "service-panel relative block overflow-hidden bg-surface-muted text-[#FFFCF9] focus-visible:outline-3 focus-visible:-outline-offset-4 focus-visible:outline-[#FFFCF9]",
              empty ? "service-panel-empty min-h-20 sm:min-h-24" : "min-h-[116px] sm:min-h-[150px]"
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
              className="absolute inset-0 bg-gradient-to-l from-[#33211C]/80 to-[#33211C]/5 lg:bg-gradient-to-t lg:from-[#33211C]/85 lg:via-[#33211C]/20 lg:to-transparent"
            />
            <span
              className={cn(
                "absolute inset-0 flex flex-col justify-center lg:justify-end",
                empty ? "px-5 py-2 lg:px-3.5 lg:py-6" : "p-5 lg:p-6"
              )}
            >
              <span
                className={cn(
                  "font-invite font-bold leading-normal",
                  empty ? "text-2xl" : "text-3xl lg:text-[2rem]"
                )}
              >
                {category.label}
              </span>
              <span className="text-sm">{providerCountText(counts[category.slug] ?? 0)}</span>
            </span>
          </Link>
        );
      })}
    </div>
  );
}
