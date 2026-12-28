import Image from "next/image";
import {
  HomeSearchCard,
  type HomeSearchCategory,
} from "@/components/marketplace/home-search-card";
import { BridalVeil } from "@/components/home/BridalVeil";
import { homeContent } from "@/content/home";

export interface HomeHeroProps {
  categories: HomeSearchCategory[];
  weddingDate: string | null;
  /** Whole days until the saved wedding date, or null when none is saved */
  daysLeft: number | null;
}

function countdownText(days: number): string {
  if (days <= 0) return "النهارده فرحك، ألف مبروك";
  if (days === 1) return "فرحك بكرة، ألف مبروك";
  if (days === 2) return "فاضل على فرحك يومين";
  return `فاضل على فرحك ${days} ${days <= 10 ? "أيام" : "يوم"}`;
}

export function HomeHero({ categories, weddingDate, daysLeft }: HomeHeroProps) {
  const { hero } = homeContent;

  return (
    <section
      data-theme="light"
      className="relative bg-[#FDE4DA] -mt-16 w-full overflow-hidden lg:min-h-[max(100svh,680px)] lg:grid lg:grid-cols-[1fr_42vw]"
    >
      {/* Photo: top band on phones, full-height left side on desktop, clear of the header */}
      <div className="relative mt-16 h-[38svh] min-h-[260px] w-full lg:order-2 lg:h-auto">
        <Image
          src="/demo-images/journey/03-photo-session.webp"
          alt={hero.imageAlt}
          fill
          priority
          sizes="(max-width: 1023px) 100vw, 42vw"
          className="object-cover object-[55%_2%]"
        />
      </div>

      <div className="relative flex flex-col justify-center px-5 pb-10 pt-5 sm:px-8 lg:order-1 lg:ps-[max(2.5rem,calc((100vw-1280px)/2+2.5rem))] lg:pe-14 lg:pb-16 lg:pt-28">
        <h1
          className="font-bold text-text"
          style={{ fontSize: "clamp(2.375rem, 4.7vw, 4.75rem)" }}
        >
          {hero.titleLines[0]}{" "}
          <span className="lg:block">{hero.titleLines[1]}</span>
        </h1>
        <p className="mt-3 max-w-[34em] text-base text-text-muted lg:mt-5 lg:text-lg">
          {hero.paragraph}
        </p>

        <div className="relative z-20 mt-6 max-w-2xl lg:mt-10">
          <HomeSearchCard categories={categories} initialWeddingDate={weddingDate} />
        </div>

        {daysLeft !== null && (
          <p className="mt-5 font-invite text-2xl text-accent-text">{countdownText(daysLeft)}</p>
        )}
      </div>

      <BridalVeil className="absolute inset-x-0 bottom-0 top-16 z-10 h-[calc(100%-4rem)] w-full lg:top-0 lg:h-full" />
    </section>
  );
}
