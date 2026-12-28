"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { resolveCloudinaryDisplayUrl } from "@/lib/cloudinary-url";
import type { JourneyContent, JourneyImageConfig } from "@/content/journey";
import { cn } from "@/lib/cn";

export interface BrideJourneyProps {
  content: JourneyContent;
  counts: Record<string, number>;
  weddingDate?: string | null;
}

/** Sky tone per stop: dawn, daylight, golden hour, dusk, night (see .journey-tone-* in globals.css) */
const STOP_TONES = [0, 2, 3, 4, 5];

function JourneyPhoto({ image, sizes }: { image: JourneyImageConfig; sizes: string }) {
  const src =
    resolveCloudinaryDisplayUrl({
      publicId: image.cloudinaryPublicId,
      fallbackUrl: image.fallbackUrl,
      preset: "card",
    }) || image.fallbackUrl;
  return <Image src={src} alt={image.alt} fill sizes={sizes} className="object-cover" />;
}

export function BrideJourney({ content, counts, weddingDate }: BrideJourneyProps) {
  const stopRefs = React.useRef<(HTMLLIElement | null)[]>([]);
  const [active, setActive] = React.useState(0);

  // The stop crossing a line 62% down the viewport owns the photo and the sky
  React.useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActive(stopRefs.current.indexOf(entry.target as HTMLLIElement));
          }
        }
      },
      { rootMargin: "-62% 0px -37.9% 0px" }
    );
    stopRefs.current.forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const query = weddingDate ? `?date=${encodeURIComponent(weddingDate)}` : "";

  return (
    <section
      aria-labelledby="journey-heading"
      className={cn("journey-section relative w-full", `journey-tone-${STOP_TONES[active] ?? 5}`)}
    >
      <Container className="pb-10 pt-20 lg:pb-0 lg:pt-32">
        <h2
          id="journey-heading"
          className="font-bold"
          style={{ fontSize: "clamp(2.25rem, 4.6vw, 4.25rem)" }}
        >
          {content.title}
        </h2>
        <p className="mt-3 max-w-[38em] text-base lg:text-lg" style={{ color: "var(--journey-muted)" }}>
          {content.paragraph}
        </p>
      </Container>

      <div className="lg:mx-auto lg:grid lg:max-w-[1280px] lg:grid-cols-[1fr_1.05fr] lg:gap-16 lg:px-10">
        {/* Pinned photo that changes with the stop */}
        <div className="sticky top-16 z-10 h-[44svh] lg:order-2 lg:top-0 lg:flex lg:h-svh lg:items-center">
          <div className="relative h-full w-full lg:h-[76svh]">
            {/* Sun by day, moon by night */}
            <div
              aria-hidden="true"
              className="absolute -end-14 hidden h-40 w-40 rounded-full lg:block"
              style={{
                top: `${[52, 12, -4, 22, -2][active] ?? 0}%`,
                backgroundColor: "var(--journey-orb)",
                transition:
                  "top 1.6s var(--ease-editorial), background-color 1.4s var(--ease-editorial)",
              }}
            />
            {content.stops.map((stop, idx) => {
              const images = stop.dualImages ?? (stop.image ? [stop.image] : []);
              return (
                <div
                  key={stop.id}
                  aria-hidden={idx !== active}
                  className={cn(
                    "absolute inset-0 grid gap-1.5 transition-opacity duration-1000 ease-out",
                    images.length > 1 && "grid-cols-2 lg:grid-cols-1 lg:grid-rows-2",
                    idx === active ? "opacity-100" : "opacity-0"
                  )}
                >
                  {images.map((image) => (
                    <div key={image.fallbackUrl} className="relative overflow-hidden">
                      <JourneyPhoto image={image} sizes="(max-width: 1023px) 100vw, 620px" />
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </div>

        <ol className="m-0 list-none px-5 sm:px-8 lg:order-1 lg:px-0">
          {content.stops.map((stop, idx) => (
            <li
              key={stop.id}
              ref={(el) => {
                stopRefs.current[idx] = el;
              }}
              className="flex min-h-[62svh] flex-col justify-center py-12 lg:min-h-svh"
            >
              <h3 className="font-invite font-bold" style={{ fontSize: "clamp(1.875rem, 3.4vw, 3rem)" }}>
                {stop.title}
              </h3>
              <p className="mt-2 max-w-[28em] text-lg">{stop.text}</p>

              {stop.chips.length > 0 && (
                <ul className="mt-6 flex list-none flex-wrap gap-2.5 p-0">
                  {stop.chips.map((chip) => {
                    const count = counts[chip.slug] ?? 0;
                    return (
                      <li key={chip.slug}>
                        {count > 0 ? (
                          <Link href={`/services/${chip.slug}${query}`} className="journey-chip">
                            <span>{chip.label}</span>
                            <span className="font-semibold">{count}</span>
                          </Link>
                        ) : (
                          <span className="journey-chip-muted">
                            <span>{chip.label}</span>
                            <span className="text-sm">قريباً</span>
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
