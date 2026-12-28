import type * as React from "react";
import Image from "next/image";
import { ScallopEdge } from "@/components/ui/scallop-edge";
import { cn } from "@/lib/cn";
import type { ListingIntro } from "@/content/services";

type ListingHeroProps = {
  title: string;
  intro: ListingIntro;
  /** Scalloped paper edge along the bottom */
  scallop?: boolean;
  /** Optional action under the description */
  children?: React.ReactNode;
};

/** Opening band of a public page: the title beside a photo that runs to the screen edge. */
export function ListingHero({ title, intro, scallop = true, children }: ListingHeroProps) {

  const text = (
    <>
      <h1 className="font-bold text-text" style={{ fontSize: "clamp(1.875rem, 3.8vw + 0.9rem, 4.5rem)" }}>
        {title}
      </h1>
      <p className="mt-2 max-w-[30em] text-lg text-text lg:mt-3">{intro.description}</p>
      {children}
    </>
  );
  const edge = scallop && (
    <ScallopEdge className="absolute inset-x-0 bottom-0.5 z-10 text-surface" />
  );

  return (
    <section
      className={cn(
        "relative flex flex-col overflow-hidden lg:grid lg:min-h-[24rem] lg:grid-cols-[1fr_46vw]",
        scallop && "pb-1"
      )}
    >
      <div className="relative h-32 sm:h-60 lg:order-2 lg:h-auto">
        <Image
          src={intro.image}
          alt={intro.imageAlt}
          fill
          priority
          sizes="(max-width: 1023px) 100vw, 46vw"
          className="object-cover"
          style={{ objectPosition: intro.focus }}
        />
      </div>
      <div
        className="bg-tint-blush flex flex-col justify-center px-5 pb-8 pt-3 sm:px-8 sm:pb-12 sm:pt-6 lg:py-12 lg:pe-14 lg:ps-[max(2.5rem,calc((100vw-80rem)/2+2.5rem))]"
      >
        {text}
      </div>
      {edge}
    </section>
  );
}
