import type * as React from "react";
import Image from "next/image";
import { ScallopEdge } from "@/components/ui/scallop-edge";
import { cn } from "@/lib/cn";
import type { ListingIntro } from "@/content/services";

const TINTS: Record<ListingIntro["tint"], string> = {
  blush: "bg-tint-blush",
  peach: "bg-tint-peach",
  mint: "bg-tint-mint",
  sky: "bg-tint-sky",
  butter: "bg-tint-butter",
};

/** Opening band of a public page: title on a tint, photo running to the screen edge */
export function ListingHero({
  title,
  intro,
  children,
}: {
  title: string;
  intro: ListingIntro;
  /** Optional action under the description */
  children?: React.ReactNode;
}) {
  return (
    <section className="relative flex flex-col overflow-hidden pb-1 lg:grid lg:min-h-[21.25rem] lg:grid-cols-[1fr_46vw]">
      <div className="relative h-44 sm:h-60 lg:order-2 lg:h-auto">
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
        className={cn(
          "flex flex-col justify-center px-5 pb-12 pt-6 sm:px-8 lg:py-12 lg:pe-14 lg:ps-[max(2.5rem,calc((100vw-80rem)/2+2.5rem))]",
          TINTS[intro.tint]
        )}
      >
        <h1 className="font-bold text-text" style={{ fontSize: "clamp(2.375rem, 3.8vw, 4.5rem)" }}>
          {title}
        </h1>
        <p className="mt-2 max-w-[30em] text-lg text-text lg:mt-3">{intro.description}</p>
        {children}
      </div>
      <ScallopEdge className="absolute inset-x-0 bottom-0.5 z-10 text-surface" />
    </section>
  );
}
