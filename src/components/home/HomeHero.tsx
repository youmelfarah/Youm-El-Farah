"use client";

import * as React from "react";
import { Container } from "@/components/ui/container";
import { PublicHeader } from "@/components/layout/PublicHeader";
import {
  HomeSearchCard,
  type HomeSearchCategory,
} from "@/components/marketplace/home-search-card";
import {
  HeroCategoryWheel,
} from "@/components/home/HeroCategoryWheel";
import {
  HERO_WHEEL_CATEGORIES,
  homeContent,
  type HeroWheelCategory,
} from "@/content/home";

export interface HomeHeroProps {
  categories: HomeSearchCategory[];
  providerCounts: Record<string, number>;
  weddingDate: string | null;
}

export function HomeHero({
  categories,
  providerCounts,
  weddingDate,
}: HomeHeroProps) {
  const [activeCategory, setActiveCategory] = React.useState<HeroWheelCategory>(
    HERO_WHEEL_CATEGORIES[0]
  );

  return (
    <section
      style={{ backgroundColor: activeCategory.heroTint }}
      className="relative w-full overflow-hidden text-text transition-colors duration-700 ease-out"
    >
      {/* Light Header */}
      <div className="relative z-20">
        <PublicHeader variant="solid" initialWeddingDate={weddingDate} />
      </div>

      {/* Hero Main Split Section: Mobile = Wheel above Text; Desktop RTL = Text/Search start, Wheel end */}
      <div className="relative z-10 py-10 sm:py-14 lg:py-20 xl:py-24">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-8 xl:gap-12">
            {/* RIGHT SIDE (RTL Start on Desktop; Below Wheel on Mobile): Title, Description, Search Engine */}
            <div className="order-2 lg:order-1 lg:col-span-6 xl:col-span-7 text-center lg:text-start">
              <div>
                <span className="font-latin text-xs font-semibold tracking-[0.18em] text-accent-text uppercase">
                  {homeContent.hero.eyebrow}
                </span>
                <h1 className="mt-4 font-display text-3xl sm:text-5xl xl:text-[3.5rem] font-bold text-text leading-[1.22]">
                  {homeContent.hero.title}
                </h1>
                <p className="mt-5 text-sm sm:text-base text-text-muted leading-[1.85] max-w-2xl mx-auto lg:mx-0">
                  {homeContent.hero.paragraph}
                </p>
              </div>

              {/* Compact Search Card */}
              <div className="mt-8 sm:mt-10 text-start">
                <HomeSearchCard
                  categories={categories}
                  initialWeddingDate={weddingDate}
                />
              </div>
            </div>

            {/* LEFT SIDE (RTL End on Desktop; Above Text on Mobile): Interactive Rotating Wheel */}
            <div className="order-1 lg:order-2 lg:col-span-6 xl:col-span-5 flex justify-center lg:justify-end">
              <HeroCategoryWheel
                weddingDate={weddingDate}
                providerCounts={providerCounts}
                onActiveChange={setActiveCategory}
              />
            </div>
          </div>
        </Container>
      </div>
    </section>
  );
}
