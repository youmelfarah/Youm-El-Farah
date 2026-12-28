import Image from "next/image";
import {
  HomeSearchCard,
  type HomeSearchCategory,
} from "@/components/marketplace/home-search-card";
import { BridalVeil } from "@/components/home/BridalVeil";
import { ScallopEdge } from "@/components/ui/scallop-edge";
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
      className="relative -mt-16 w-full overflow-hidden bg-surface lg:flex lg:min-h-[max(100svh,40rem)] lg:items-center"
    >
      {/* Photo: short band on phones, everything under the header on desktop */}
      <div className="relative mt-16 h-[34svh] min-h-[230px] lg:absolute lg:-left-[9%] lg:bottom-0 lg:right-0 lg:top-16 lg:mt-0 lg:h-auto">
        <Image
          src="/images/home/hero-couple.webp"
          alt={hero.imageAlt}
          fill
          priority
          sizes="(max-width: 1023px) 160vw, 100vw"
          className="object-cover object-[29%_0%] lg:object-[0%_0%]"
        />
        <div aria-hidden="true" className="hero-wash absolute inset-0" />
        <ScallopEdge className="absolute inset-x-0 -bottom-px z-20 text-surface lg:hidden" />
      </div>

      <div className="relative z-20 mx-auto w-full max-w-[85rem] px-5 pb-12 pt-3 sm:px-8 lg:px-10 lg:pb-10 lg:pt-24">
        <div className="lg:w-[46%] lg:max-w-[38.75rem]">
          <h1
            className="font-bold text-text"
            style={{ fontSize: "clamp(2rem, max(min(9vw, 2.5rem), 4.2vw), 5.5rem)", lineHeight: 1.4 }}
          >
            {hero.titleLines[0]}{" "}
            <span className="text-primary lg:block">{hero.titleLines[1]}</span>
          </h1>
          <p className="mt-1 max-w-[27em] text-lg text-text lg:mt-4 lg:text-xl lg:leading-loose">
            {hero.paragraph}
          </p>

          <div className="mt-4 lg:mt-9">
            <HomeSearchCard categories={categories} initialWeddingDate={weddingDate} />
          </div>

          {daysLeft !== null && (
            <p className="mt-4 font-invite text-2xl text-accent-text lg:text-3xl">
              {countdownText(daysLeft)}
            </p>
          )}
        </div>
      </div>

      <BridalVeil className="absolute inset-x-0 top-16 z-10 h-[max(34svh,230px)] w-full lg:h-[calc(100%-4rem)]" />
    </section>
  );
}
