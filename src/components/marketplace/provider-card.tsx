"use client";

import { categoryName } from "@/i18n/translate";
import { translateDeep } from "@/i18n/translate";
import { useT } from "@/i18n/client";
import * as React from "react";
import Image from "next/image";
import Link from "@/i18n/link";
import { Star } from "lucide-react";
import { formatMoney } from "@/lib/format-money";
import { formatArabicDateString } from "@/lib/calendar-dates";
import { DISTRICT_LABELS as DISTRICT_LABELS_SRC } from "@/lib/districts";
import { ProviderCover } from "@/components/marketplace/provider-cover";
import type { PublicProviderCardData } from "@/lib/marketplace-query";
import { FavoriteButton } from "@/components/marketplace/favorite-button";

export interface ProviderCardProps {
  provider: PublicProviderCardData;
  activeDate?: string | null;
  priority?: boolean;
  initialFavorited?: boolean;
  showFavoriteButton?: boolean;
  /** Position in a short list; varies the cover of providers without a photo */
  coverIndex?: number;
}

export function ProviderCard({
  provider,
  activeDate,
  priority = false,
  initialFavorited,
  showFavoriteButton = true,
  coverIndex,
}: ProviderCardProps) {
  const t = useT();
  const DISTRICT_LABELS = translateDeep(DISTRICT_LABELS_SRC, t);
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
            className="absolute top-1 start-1 z-10 h-8 w-8 after:absolute after:-inset-1.5 sm:top-3 sm:start-3 sm:h-11 sm:w-11"
          />
        </React.Suspense>
      )}

      <Link
        href={`/providers/${provider.slug}`}
        className="flex flex-1 flex-row gap-3 sm:flex-col sm:gap-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-surface"
      >
      {/* A compact row on phones, a 4:3 cover above the text from sm up */}
      <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-[4px] bg-surface-muted sm:aspect-[4/3] sm:h-auto sm:w-full sm:rounded-[2px]">
        {hasValidImage ? (
          <Image
            src={provider.coverUrl!}
            alt={provider.name}
            fill
            priority={priority}
            sizes="(max-width: 640px) 96px, (max-width: 1024px) 50vw, 33vw"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:transform-none"
          />
        ) : (
          <ProviderCover
            slug={provider.slug}
            categorySlug={provider.primaryCategory?.slug}
            index={coverIndex}
          />
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-center sm:justify-start sm:pt-4">
        <h3
          className="line-clamp-2 text-base font-semibold text-text sm:text-xl transition-colors group-hover:text-primary"
        >
          {provider.name}
        </h3>
        <p className="text-sm text-text-muted sm:mt-0.5 sm:text-base">
          {provider.primaryCategory && t("{0}، ", categoryName(t, provider.primaryCategory))}
          {districtLabel}
        </p>
        <div className="mt-1 flex flex-wrap items-baseline justify-between gap-x-3 text-sm sm:mt-1.5 sm:text-base">
          <p className="text-text">
            {provider.minPrice !== null ? (
              <>{t("يبدأ من")}{" "}<span className="whitespace-nowrap font-semibold">{formatMoney(provider.minPrice, undefined, t)}</span>
              </>
            ) : (
              <span className="text-text-muted">{t("تواصلي لمعرفة السعر")}</span>
            )}
          </p>
          {provider.reviewCount > 0 ? (
            <span className="inline-flex shrink-0 items-center gap-1" dir="ltr">
              <Star className="h-4 w-4 shrink-0 fill-star text-star" aria-hidden="true" />
              <span className="font-semibold">{provider.averageRating.toFixed(1)}</span>
              <span className="text-sm text-text-muted">({provider.reviewCount})</span>
            </span>
          ) : (
            <span className="shrink-0 text-text-muted">{t("جديد")}</span>
          )}
        </div>
        {activeDate && (
          <p className="mt-1.5 flex items-center gap-2 font-medium text-success">
            <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-success" />{t("متاح يوم {0}", formatArabicDateString(activeDate, t))}</p>
        )}
      </div>
    </Link>
    </div>
  );
}

// Export shared alias ServiceCard for compatibility
export const ServiceCard = ProviderCard;
