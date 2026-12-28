import Image from "next/image";
import Link from "next/link";
import { FEATURED_CATEGORIES } from "@/content/home";

export interface ServicePanelsProps {
  counts: Record<string, number>;
  weddingDate: string | null;
}

function providerCountText(count: number): string {
  if (count === 0) return "قريباً";
  if (count === 1) return "مقدم خدمة واحد";
  if (count === 2) return "اتنين مقدمين خدمة";
  return `${count} ${count <= 10 ? "مقدمين خدمة" : "مقدم خدمة"}`;
}

export function ServicePanels({ counts, weddingDate }: ServicePanelsProps) {
  const query = weddingDate ? `?date=${encodeURIComponent(weddingDate)}` : "";

  return (
    <div className="service-panels flex flex-col gap-1.5 lg:h-[min(72vh,620px)] lg:flex-row lg:gap-2">
      {FEATURED_CATEGORIES.map((category) => (
        <Link
          key={category.slug}
          href={`/services/${category.slug}${query}`}
          className="service-panel relative block min-h-[116px] overflow-hidden bg-surface-muted text-[#FFFCF9] focus-visible:outline-3 focus-visible:-outline-offset-4 focus-visible:outline-[#FFFCF9] sm:min-h-[150px]"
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
            className="absolute inset-0 bg-gradient-to-l from-[#1B3A34]/80 to-[#1B3A34]/5 lg:bg-gradient-to-t lg:from-[#1B3A34]/85 lg:via-[#1B3A34]/25 lg:to-transparent"
          />
          <span className="absolute inset-0 flex flex-col justify-center p-5 lg:justify-end lg:p-6">
            <span className="font-invite text-3xl font-bold leading-normal lg:text-[2rem]">
              {category.label}
            </span>
            <span className="text-sm">{providerCountText(counts[category.slug] ?? 0)}</span>
          </span>
        </Link>
      ))}
    </div>
  );
}
