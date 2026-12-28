import type * as React from "react";
import Image from "next/image";
import { Container } from "@/components/ui/container";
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

type ListingHeroProps = {
  title: string;
  /** Scalloped paper edge along the bottom */
  scallop?: boolean;
  /** Optional action under the description */
  children?: React.ReactNode;
} & (
  | { variant?: "split"; intro: ListingIntro }
  | { variant: "plain"; intro: Pick<ListingIntro, "description" | "tint"> }
);

/**
 * Opening band of a public page. "split" runs a photo to the screen edge beside
 * the title; "plain" is a compact tinted band with no photo.
 */
export function ListingHero(props: ListingHeroProps) {
  const { title, intro, scallop = true, children } = props;

  const text = (
    <>
      <h1 className="font-bold text-text" style={{ fontSize: "clamp(2.375rem, 3.8vw, 4.5rem)" }}>
        {title}
      </h1>
      <p className="mt-2 max-w-[30em] text-lg text-text lg:mt-3">{intro.description}</p>
      {children}
    </>
  );
  const edge = scallop && (
    <ScallopEdge className="absolute inset-x-0 bottom-0.5 z-10 text-surface" />
  );

  if (props.variant === "plain") {
    return (
      <section className={cn("relative overflow-hidden", scallop && "pb-1")}>
        <div className={TINTS[intro.tint]}>
          <Container className={cn("pt-8 lg:pt-12", scallop ? "pb-14 lg:pb-16" : "pb-10 lg:pb-12")}>
            {text}
          </Container>
        </div>
        {edge}
      </section>
    );
  }

  return (
    <section
      className={cn(
        "relative flex flex-col overflow-hidden lg:grid lg:min-h-[21.25rem] lg:grid-cols-[1fr_46vw]",
        scallop && "pb-1"
      )}
    >
      <div className="relative h-44 sm:h-60 lg:order-2 lg:h-auto">
        <Image
          src={props.intro.image}
          alt={props.intro.imageAlt}
          fill
          priority
          sizes="(max-width: 1023px) 100vw, 46vw"
          className="object-cover"
          style={{ objectPosition: props.intro.focus }}
        />
      </div>
      <div
        className={cn(
          "flex flex-col justify-center px-5 pb-12 pt-6 sm:px-8 lg:py-12 lg:pe-14 lg:ps-[max(2.5rem,calc((100vw-80rem)/2+2.5rem))]",
          TINTS[intro.tint]
        )}
      >
        {text}
      </div>
      {edge}
    </section>
  );
}
