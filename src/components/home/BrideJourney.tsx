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

/** Where on screen the car sits, as a fraction of viewport height */
const FOCAL_LINE = 0.56;

/** Sun/moon height per stop, in % of the viewport: rises to noon, sets, then the moon comes up */
const ORB_TOP = [46, 14, 34, 62, 16];

const STARS = [
  [8, 18], [13, 74], [17, 35], [22, 88], [29, 12], [34, 58], [38, 82], [44, 24],
  [10, 52], [26, 66], [20, 6], [48, 94], [55, 8], [41, 47], [62, 90], [70, 15],
];

// Rounded so server and client markup match exactly
const SCALLOPS = Array.from({ length: 32 }, (_, i) => {
  const a = (i / 32) * Math.PI * 2;
  return { x: (50 + 45 * Math.cos(a)).toFixed(2), y: (50 + 45 * Math.sin(a)).toFixed(2) };
});

/** Round photo set on a lace doily */
function LacePhoto({ image, size, className }: { image: JourneyImageConfig; size: string; className?: string }) {
  const src =
    resolveCloudinaryDisplayUrl({
      publicId: image.cloudinaryPublicId,
      fallbackUrl: image.fallbackUrl,
      preset: "card",
    }) || image.fallbackUrl;

  return (
    <div className={cn("relative shrink-0", className)} style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" aria-hidden="true" className="journey-lace absolute inset-0 h-full w-full">
        <circle cx="50" cy="50" r="45" fill="#FFFFFF" />
        {SCALLOPS.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r="4.9" fill="#FFFFFF" />
        ))}
        {SCALLOPS.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r="1.7" fill="var(--journey-orb)" />
        ))}
      </svg>
      <div className="absolute inset-[9%] overflow-hidden rounded-full">
        <Image
          src={src}
          alt={image.alt}
          fill
          sizes="(max-width: 767px) 280px, 420px"
          className="object-cover"
        />
      </div>
    </div>
  );
}

/** The wedding car from above, facing down the road, with roses on the bonnet */
function WeddingCar() {
  return (
    <g>
      <rect x="-17" y="-31" width="34" height="62" rx="13" fill="#1F4A42" fillOpacity="0.18" transform="translate(3 4)" />
      {[[-18, -20], [14, -20], [-18, 11], [14, 11]].map(([x, y]) => (
        <rect key={`${x}${y}`} x={x} y={y} width="4" height="11" rx="2" fill="#23352F" />
      ))}
      <rect x="-16" y="-31" width="32" height="62" rx="12" fill="#FFFFFF" stroke="#D9CFC6" />
      <path d="M-11 7Q0 13 11 7L9 -1H-9Z" fill="#8FB4B0" />
      <path d="M-10 -20Q0 -25 10 -20L8 -14H-8Z" fill="#8FB4B0" />
      <rect x="-9" y="-13" width="18" height="11" rx="3" fill="#F6F0EA" />
      <path d="M0 14L-13 30M0 14L13 30" stroke="#E9A9A4" strokeWidth="2" />
      <circle cx="-4" cy="17" r="4.2" fill="#D9536F" />
      <circle cx="4" cy="17" r="4.2" fill="#F08C7D" />
      <circle cx="0" cy="22" r="4.2" fill="#B93555" />
      <circle cx="0" cy="17.5" r="2" fill="#F5C76B" />
    </g>
  );
}

export function BrideJourney({ content, counts, weddingDate }: BrideJourneyProps) {
  const listRef = React.useRef<HTMLOListElement | null>(null);
  const circleRefs = React.useRef<(HTMLDivElement | null)[]>([]);
  const drawnRef = React.useRef<SVGPathElement | null>(null);
  const carRef = React.useRef<SVGGElement | null>(null);
  const [road, setRoad] = React.useState("");
  const [active, setActive] = React.useState(0);

  // Road geometry: winds past the centre of every photo
  React.useEffect(() => {
    const list = listRef.current;
    if (!list) return;

    const measure = () => {
      const box = list.getBoundingClientRect();
      const wide = window.matchMedia("(min-width: 768px)").matches;
      const points = circleRefs.current.flatMap((el, i) => {
        if (!el) return [];
        const r = el.getBoundingClientRect();
        const side = i % 2 === 0 ? -1 : 1;
        return [{
          x: wide ? box.width / 2 + side * 44 : box.width - 20 + side * 6,
          y: r.top - box.top + r.height / 2,
        }];
      });
      if (points.length === 0) return;
      let d = `M ${points[0].x} 0 L ${points[0].x} ${points[0].y}`;
      for (let i = 1; i < points.length; i++) {
        const a = points[i - 1];
        const b = points[i];
        const mid = (a.y + b.y) / 2;
        d += ` C ${a.x} ${mid}, ${b.x} ${mid}, ${b.x} ${b.y}`;
      }
      setRoad(d);
    };

    const observer = new ResizeObserver(measure);
    observer.observe(list);
    measure();
    return () => observer.disconnect();
  }, [content.stops.length]);

  // Scroll moves the car and paints the road behind it, straight to the DOM
  React.useEffect(() => {
    const list = listRef.current;
    const path = drawnRef.current;
    const car = carRef.current;
    if (!list || !path || !car || !road) return;

    const total = path.getTotalLength();
    const wide = window.matchMedia("(min-width: 768px)").matches;
    path.style.strokeDasharray = String(total);
    let frame = 0;

    const update = () => {
      frame = 0;
      const focal = window.innerHeight * FOCAL_LINE;
      const target = focal - list.getBoundingClientRect().top;

      // The road only ever goes down, so its length can be searched by y
      let lo = 0;
      let hi = total;
      for (let i = 0; i < 14; i++) {
        const mid = (lo + hi) / 2;
        if (path.getPointAtLength(mid).y < target) lo = mid;
        else hi = mid;
      }
      const at = path.getPointAtLength(lo);
      const before = path.getPointAtLength(Math.max(0, lo - 3));
      const after = path.getPointAtLength(Math.min(total, lo + 3));
      const angle = (Math.atan2(after.y - before.y, after.x - before.x) * 180) / Math.PI - 90;
      path.style.strokeDashoffset = String(total - lo);
      car.setAttribute(
        "transform",
        `translate(${at.x.toFixed(1)} ${at.y.toFixed(1)}) rotate(${angle.toFixed(1)}) scale(${wide ? 1.15 : 0.72})`
      );

      let nearest = 0;
      let best = Infinity;
      circleRefs.current.forEach((el, i) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        const distance = Math.abs(r.top + r.height / 2 - focal);
        if (distance < best) {
          best = distance;
          nearest = i;
        }
      });
      setActive(nearest);
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, [road]);

  const query = weddingDate ? `?date=${encodeURIComponent(weddingDate)}` : "";
  const isNight = active === content.stops.length - 1;

  return (
    <section
      aria-labelledby="journey-heading"
      className={cn("journey-section relative w-full overflow-x-clip pb-20 pt-16 lg:pb-32 lg:pt-28", `journey-tone-${active}`)}
    >
      {/* Sky: sun, moon and stars stay on screen while the day passes */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="sticky top-0 h-svh w-full overflow-hidden">
          {STARS.map(([top, left]) => (
            <span
              key={`${top}-${left}`}
              className="absolute h-[3px] w-[3px] rounded-full bg-white transition-opacity duration-[1600ms]"
              style={{ top: `${top}%`, left: `${left}%`, opacity: isNight ? 0.85 : 0 }}
            />
          ))}
          <span className="journey-orb" style={{ top: `${ORB_TOP[active] ?? 16}%` }} />
        </div>
      </div>

      <Container className="relative">
        <div className="mx-auto mb-14 max-w-3xl text-center lg:mb-24">
          <h2
            id="journey-heading"
            className="font-bold"
            style={{ fontSize: "clamp(2.25rem, 3.4vw, 4.25rem)" }}
          >
            {content.title}
          </h2>
          <p className="mx-auto mt-3 max-w-[36em] text-base lg:text-lg" style={{ color: "var(--journey-muted)" }}>
            {content.paragraph}
          </p>
        </div>

        <ol
          ref={listRef}
          className="relative m-0 flex list-none flex-col gap-20 p-0 md:gap-28 lg:gap-36"
        >
          <svg className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
            {road && (
              <>
                <path d={road} fill="none" stroke="#FFFFFF" strokeOpacity="0.6" strokeLinecap="round" className="journey-road" />
                <path ref={drawnRef} d={road} fill="none" stroke="var(--journey-orb)" strokeOpacity="0.6" strokeLinecap="round" className="journey-road" />
                <path d={road} fill="none" stroke="var(--journey-line)" strokeWidth="2" strokeDasharray="9 11" strokeLinecap="round" />
                <g ref={carRef}>
                  <WeddingCar />
                </g>
              </>
            )}
          </svg>

          {content.stops.map((stop, idx) => {
            const photoFirst = idx % 2 === 0;
            return (
              <li
                key={stop.id}
                className="relative grid grid-cols-1 items-center gap-7 ps-14 md:grid-cols-2 md:gap-52 md:ps-0"
              >
                <div
                  className={cn(
                    "flex justify-center",
                    photoFirst ? "md:justify-end" : "md:order-2 md:justify-start"
                  )}
                >
                  <div
                    ref={(el) => {
                      circleRefs.current[idx] = el;
                    }}
                    className={cn("journey-stop-photo flex", idx === active && "is-active")}
                  >
                    {stop.dualImages ? (
                      <>
                        <LacePhoto image={stop.dualImages[0]} size="clamp(150px, 22vw, 18.125rem)" className="z-10" />
                        <LacePhoto
                          image={stop.dualImages[1]}
                          size="clamp(150px, 22vw, 18.125rem)"
                          className="-ms-9 mt-10 lg:-ms-20 lg:mt-28"
                        />
                      </>
                    ) : stop.image ? (
                      <LacePhoto image={stop.image} size="clamp(260px, 33vw, 27.5rem)" />
                    ) : null}
                  </div>
                </div>

                <div className={cn(photoFirst ? "" : "md:order-1")}>
                  <h3 className="font-invite font-bold" style={{ fontSize: "clamp(2rem, 2.9vw, 3.25rem)" }}>
                    {stop.title}
                  </h3>
                  <p className="mt-1 max-w-[26em] text-lg">{stop.text}</p>
                  {stop.chips.length > 0 && (
                    <ul className="mt-5 flex list-none flex-wrap gap-2.5 p-0">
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
                </div>
              </li>
            );
          })}
        </ol>
      </Container>
    </section>
  );
}
