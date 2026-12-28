"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { Star } from "lucide-react";
import { formatMoney } from "@/lib/format-money";
import { formatArabicDateString } from "@/lib/calendar-dates";
import { DISTRICT_LABELS } from "@/lib/districts";
import { LaceEdge } from "@/components/ui/lace-edge";
import type { PublicProviderCardData } from "@/lib/marketplace-query";
import { FavoriteButton } from "@/components/marketplace/favorite-button";

export interface ProviderCardProps {
  provider: PublicProviderCardData;
  activeDate?: string | null;
  priority?: boolean;
  initialFavorited?: boolean;
  showFavoriteButton?: boolean;
}

export function ProviderCard({
  provider,
  activeDate,
  priority = false,
  initialFavorited,
  showFavoriteButton = true,
}: ProviderCardProps) {
  const [imgError, setImgError] = React.useState(false);
  const districtLabel = DISTRICT_LABELS[provider.district] || provider.district;

  const hasValidImage = Boolean(provider.coverUrl && !imgError);

  return (
    <div className="group relative flex flex-col">
      {showFavoriteButton && (
        <React.Suspense fallback={null}>
          <FavoriteButton
            providerId={provider.id}
            initialFavorited={initialFavorited}
            variant="card"
            className="absolute top-3 start-3 z-10"
          />
        </React.Suspense>
      )}

      <Link
        href={`/providers/${provider.slug}`}
        className="flex flex-1 flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-surface"
      >
      {/* 4:3 Cover Image Frame with Hover Zoom */}
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[2px] bg-surface-muted">
        {hasValidImage ? (
          <Image
            src={provider.coverUrl!}
            alt={provider.name}
            fill
            priority={priority}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:transform-none"
          />
        ) : (
          <div
            className="absolute inset-0 flex items-center justify-center bg-tint-blush p-6 text-center select-none"
          >
            <LaceEdge className="absolute inset-y-0 left-0 text-surface-raised" />
            <span className="font-invite text-4xl font-bold leading-normal text-primary">
              {provider.primaryCategory?.nameAr || "خدمات زفاف"}
            </span>
          </div>
        )}

        {/* Badges Over Cover */}
        <div className="absolute bottom-3 start-3 pointer-events-none">
          {activeDate && (
            <span className="inline-flex items-center gap-1.5 rounded-[2px] bg-tint-mint text-text px-2.5 py-1 text-sm font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-success" />
              <span>متاح يوم {formatArabicDateString(activeDate)}</span>
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col pt-4">
        <div className="flex items-start justify-between gap-3">
          <h3
            style={{ fontFamily: "inherit" }}
            className="line-clamp-2 text-xl font-semibold text-text transition-colors group-hover:text-primary"
          >
            {provider.name}
          </h3>
          {provider.reviewCount > 0 ? (
            <span className="inline-flex shrink-0 items-center gap-1 pt-0.5" dir="ltr">
              <Star className="h-4 w-4 shrink-0 fill-accent text-accent" aria-hidden="true" />
              <span className="font-semibold">{provider.averageRating.toFixed(1)}</span>
              <span className="text-sm text-text-muted">({provider.reviewCount})</span>
            </span>
          ) : (
            <span className="shrink-0 pt-0.5 text-text-muted">جديد</span>
          )}
        </div>
        <p className="mt-0.5 text-text-muted">
          {provider.primaryCategory && `${provider.primaryCategory.nameAr}، `}
          {districtLabel}
        </p>
        <p className="mt-1.5 text-text">
          {provider.minPrice !== null ? (
            <>
              يبدأ من <span className="whitespace-nowrap font-semibold">{formatMoney(provider.minPrice)}</span>
            </>
          ) : (
            <span className="text-text-muted">تواصلي لمعرفة السعر</span>
          )}
        </p>
      </div>
    </Link>
    </div>
  );
}

// Export shared alias ServiceCard for compatibility
export const ServiceCard = ProviderCard;
