"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "@phosphor-icons/react";
import { cn } from "@/lib/cn";
import {
  HERO_WHEEL_CATEGORIES,
  type HeroWheelCategory,
} from "@/content/home";

export { HERO_WHEEL_CATEGORIES, type HeroWheelCategory };

// Geometry constants for the 600x600 SVG coordinate space
const VIEWBOX_SIZE = 600;
const CX = 300;
const CY = 300;
const R_OUTER = 290;
const R_INNER = 205;
const R_TEXT = 247;
const GAP_RAD = 0.015;
const SLICE_COUNT = HERO_WHEEL_CATEGORIES.length;
const SLICE_ANGLE_DEG = 360 / SLICE_COUNT;
const SLICE_ANGLE_RAD = (2 * Math.PI) / SLICE_COUNT;

function p(a: number, rad: number) {
  return {
    x: CX + rad * Math.cos(a),
    y: CY + rad * Math.sin(a),
  };
}

function createRingSectorPath(a0: number, a1: number): string {
  const o0 = p(a0, R_OUTER);
  const o1 = p(a1, R_OUTER);
  const i1 = p(a1, R_INNER);
  const i0 = p(a0, R_INNER);
  const largeArc = a1 - a0 > Math.PI ? 1 : 0;

  return [
    `M ${o0.x.toFixed(2)} ${o0.y.toFixed(2)}`,
    `A ${R_OUTER} ${R_OUTER} 0 ${largeArc} 1 ${o1.x.toFixed(2)} ${o1.y.toFixed(2)}`,
    `L ${i1.x.toFixed(2)} ${i1.y.toFixed(2)}`,
    `A ${R_INNER} ${R_INNER} 0 ${largeArc} 0 ${i0.x.toFixed(2)} ${i0.y.toFixed(2)}`,
    "Z",
  ].join(" ");
}

// Precompute static paths once at module load
const SECTORS = HERO_WHEEL_CATEGORIES.map((item, i) => {
  const a0 = -Math.PI / 2 + i * SLICE_ANGLE_RAD + GAP_RAD;
  const a1 = -Math.PI / 2 + (i + 1) * SLICE_ANGLE_RAD - GAP_RAD;
  const path = createRingSectorPath(a0, a1);
  const textPos = p((a0 + a1) / 2, R_TEXT);

  return {
    ...item,
    index: i,
    numLabel: String(i + 1).padStart(2, "0"),
    path,
    textX: Number(textPos.x.toFixed(2)),
    textY: Number(textPos.y.toFixed(2)),
  };
});

export interface HeroCategoryWheelProps {
  weddingDate?: string | null;
  providerCounts?: Record<string, number>;
  onActiveChange?: (category: HeroWheelCategory) => void;
  className?: string;
}

export function HeroCategoryWheel({
  weddingDate = null,
  providerCounts: _providerCounts = {},
  onActiveChange,
  className,
}: HeroCategoryWheelProps) {
  const router = useRouter();
  const [activeIndex, setActiveIndex] = React.useState(0);
  // Start at -SLICE_ANGLE_DEG / 2 so segment 01 sits upright at 12 o'clock
  const [rotationDeg, setRotationDeg] = React.useState(-SLICE_ANGLE_DEG / 2);
  const [isPaused, setIsPaused] = React.useState(false);
  const [isHovered, setIsHovered] = React.useState(false);

  const activeCategory = HERO_WHEEL_CATEGORIES[activeIndex];

  // Notify parent when active category changes (e.g., for hero background tint)
  React.useEffect(() => {
    onActiveChange?.(activeCategory);
  }, [activeCategory, onActiveChange]);

  // Respect user's prefers-reduced-motion setting
  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) {
      setIsPaused(true);
    }
  }, []);

  const buildCategoryHref = React.useCallback(
    (slug: string) => {
      const base = `/services/${slug}`;
      return weddingDate ? `${base}?date=${encodeURIComponent(weddingDate)}` : base;
    },
    [weddingDate]
  );

  // Rotate to next item (counter-clockwise so next clockwise sector glides to top 12 o'clock)
  const goNext = React.useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % SLICE_COUNT);
    setRotationDeg((prev) => prev - SLICE_ANGLE_DEG);
  }, []);

  // Rotate directly via shortest angular path to target slice index
  const selectSlice = React.useCallback(
    (targetIdx: number) => {
      if (targetIdx === activeIndex) {
        router.push(buildCategoryHref(HERO_WHEEL_CATEGORIES[targetIdx].slug));
        return;
      }

      let diff = targetIdx - activeIndex;
      if (diff > SLICE_COUNT / 2) diff -= SLICE_COUNT;
      if (diff < -SLICE_COUNT / 2) diff += SLICE_COUNT;

      setActiveIndex(targetIdx);
      setRotationDeg((prev) => prev - diff * SLICE_ANGLE_DEG);
    },
    [activeIndex, buildCategoryHref, router]
  );

  // Auto-rotate timer (snappy interval)
  React.useEffect(() => {
    if (isPaused || isHovered) return;
    const timer = window.setInterval(() => {
      goNext();
    }, 2200);
    return () => window.clearInterval(timer);
  }, [isPaused, isHovered, goNext]);

  const activeHref = buildCategoryHref(activeCategory.slug);

  return (
    <div
      className={cn("flex flex-col items-center select-none", className)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Interactive Wheel Container */}
      <div className="relative w-[min(86vw,380px)] h-[min(86vw,380px)] lg:w-[clamp(360px,44vw,600px)] lg:h-[clamp(360px,44vw,600px)]">
        {/* Layer 1: Rotating Donut Ring SVG */}
        <div
          className="absolute inset-0 will-change-transform"
          style={{
            transform: `rotate(${rotationDeg}deg)`,
            transition: "transform 500ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        >
          <svg
            viewBox={`0 0 ${VIEWBOX_SIZE} ${VIEWBOX_SIZE}`}
            className="h-full w-full overflow-visible"
            role="group"
            aria-label="عجلة خدمات مقدمي الأفراح"
          >
            {SECTORS.map((sector) => {
              const isActive = sector.index === activeIndex;
              return (
                <g
                  key={sector.slug}
                  role="button"
                  tabIndex={0}
                  aria-label={
                    isActive
                      ? `تصفح ${sector.label}`
                      : `اختيار ${sector.label}`
                  }
                  aria-pressed={isActive}
                  onClick={() => selectSlice(sector.index)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      selectSlice(sector.index);
                    }
                  }}
                  style={{
                    transformBox: "view-box",
                    transformOrigin: `${CX}px ${CY}px`,
                    transform: isActive ? "scale(1.045)" : "scale(1)",
                    transition: "transform 300ms cubic-bezier(0.22, 1, 0.36, 1)",
                  }}
                  className="cursor-pointer outline-none hover:brightness-105 focus-visible:brightness-110"
                >
                  <path
                    d={sector.path}
                    fill={sector.ringColor}
                    stroke={isActive ? "var(--text)" : "none"}
                    strokeWidth={isActive ? 3 : 0}
                    strokeLinejoin="round"
                  />
                  <text
                    x={sector.textX}
                    y={sector.textY}
                    fill={sector.numberColor}
                    textAnchor="middle"
                    dominantBaseline="central"
                    transform={`rotate(${(-rotationDeg).toFixed(2)} ${sector.textX.toFixed(2)} ${sector.textY.toFixed(2)})`}
                    className="pointer-events-none font-latin font-semibold"
                    style={{
                      fontSize: "30px",
                      transition: "transform 500ms cubic-bezier(0.22, 1, 0.36, 1)",
                    }}
                  >
                    {sector.numLabel}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Layer 2: Fixed Center Circular Photo Window */}
        <Link
          href={activeHref}
          data-theme="dark"
          aria-label={`تصفح قسم ${activeCategory.label}`}
          style={{
            boxShadow: "0 16px 40px color-mix(in srgb, var(--text) 12%, transparent)",
          }}
          className="group absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2 w-[62%] h-[62%] rounded-full overflow-hidden border-[6px] border-surface-raised focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {/* Stacked images for flicker-free crossfade */}
          {HERO_WHEEL_CATEGORIES.map((item, idx) => {
            const isActive = idx === activeIndex;
            return (
              <img
                key={item.slug}
                src={item.image}
                alt={item.label}
                loading={idx === 0 ? "eager" : "lazy"}
                className={cn(
                  "absolute inset-0 h-full w-full object-cover object-center transition-all duration-500 ease-out",
                  isActive
                    ? "opacity-100 scale-100 group-hover:scale-105"
                    : "opacity-0 scale-110 pointer-events-none"
                )}
              />
            );
          })}

          {/* Subtle bottom vignette & active label inside center circle only */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent transition-opacity duration-300 group-hover:from-black/85" />

          <div className="absolute inset-x-3 bottom-4 sm:bottom-5 flex flex-col items-center text-center">
            <span className="font-display text-sm sm:text-base font-bold text-text drop-shadow-sm leading-tight">
              {activeCategory.label}
            </span>
            <span className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-medium text-accent-text opacity-95 transition-transform duration-200 group-hover:-translate-x-0.5">
              <span>تصفح القسم</span>
              <ArrowLeft className="h-3 w-3" weight="bold" />
            </span>
          </div>
        </Link>
      </div>

      {/* Subtle counter & active subtitle */}
      <div className="mt-4 flex items-center gap-2 text-xs text-text-muted">
        <span className="font-latin tracking-widest text-accent-text font-semibold">
          {String(activeIndex + 1).padStart(2, "0")} /{" "}
          {String(SLICE_COUNT).padStart(2, "0")}
        </span>
        <span aria-hidden="true" className="opacity-40">
          ·
        </span>
        <span className="transition-opacity duration-300">
          {activeCategory.subtitle}
        </span>
      </div>
    </div>
  );
}
