import { getT } from "@/i18n/server";
import { prisma } from "@/lib/prisma";
import { buildProviderWhere } from "@/lib/provider-filters";
import type { MarketplaceQueryResult, ValidatedListingParams } from "@/lib/marketplace-query";
import type { ListingIntro } from "@/content/services";
import { Container } from "@/components/ui/container";
import { CategoryNav } from "@/components/marketplace/category-nav";
import { ListingEmptyState } from "@/components/marketplace/listing-empty-state";
import { ListingHero } from "@/components/marketplace/listing-hero";
import { MarketplaceFilters } from "@/components/marketplace/marketplace-filters";
import { MarketplacePagination } from "@/components/marketplace/marketplace-pagination";
import { ProviderCard } from "@/components/marketplace/provider-card";

export interface ListingViewProps {
  title: string;
  intro: ListingIntro;
  pathname: string;
  categorySlug?: string;
  params: ValidatedListingParams;
  rawParams: Record<string, string | string[] | undefined>;
  cookieDate: string | null;
  result: MarketplaceQueryResult;
}

/** Shared body of /services and /services/[categorySlug] */
export async function ListingView({
  title,
  intro,
  pathname,
  categorySlug,
  params,
  rawParams,
  cookieDate,
  result,
}: ListingViewProps) {
  const t = await getT();
  const { providers, totalCount, totalPages, currentPage, isDateExclusion, activeDate } = result;

  const categories = await prisma.category.findMany({
    where: { isActive: true },
    select: {
      id: true,
      slug: true,
      nameAr: true,
      _count: {
        select: {
          providers: { where: { provider: buildProviderWhere({ date: activeDate ?? undefined }) } },
        },
      },
    },
    orderBy: { sortOrder: "asc" },
  });

  const hasFilters = Boolean(
    params.q || params.district || params.minPrice !== undefined || params.maxPrice !== undefined
  );

  return (
    <>
      <ListingHero title={title} intro={intro} />

      <Container className="pb-12 pt-3 sm:pt-5 lg:pb-32 lg:pt-8">
        <CategoryNav
          categories={categories.map(({ _count, ...c }) => ({ ...c, count: _count.providers }))}
          activeCategorySlug={categorySlug}
          searchParams={rawParams}
        />

        <MarketplaceFilters initialParams={params} totalCount={totalCount} cookieDate={cookieDate}>
          {providers.length > 0 ? (
            <>
              <h2 className="sr-only">{t("مقدمين الخدمة")}</h2>
              <div className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2 sm:gap-y-10 lg:grid-cols-3 lg:gap-y-14">
                {providers.map((p, i) => (
                  <ProviderCard
                    key={p.id}
                    provider={p}
                    activeDate={activeDate}
                    priority={i < 2}
                    coverIndex={i}
                  />
                ))}
              </div>
              <MarketplacePagination
                currentPage={currentPage}
                totalPages={totalPages}
                pathname={pathname}
                searchParams={rawParams as Record<string, string | number | undefined>}
              />
            </>
          ) : (
            <ListingEmptyState
              reason={isDateExclusion ? "date" : hasFilters ? "filters" : "empty"}
              activeDate={activeDate}
              resetUrl={pathname}
            />
          )}
        </MarketplaceFilters>
      </Container>
    </>
  );
}
