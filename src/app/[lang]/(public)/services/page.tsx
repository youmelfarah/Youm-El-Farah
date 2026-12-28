import { translateDeep } from "@/i18n/translate";
import { getT } from "@/i18n/server";
import type { Metadata } from "next";
import { ListingView } from "@/components/marketplace/listing-view";
import { servicesContent as servicesContent_SRC } from "@/content/services";
import { getWeddingDateFromCookie } from "@/lib/wedding-date";
import {
  listingParamsSchema,
  queryMarketplaceProviders,
} from "@/lib/marketplace-query";
import { getBaseAppUrl, safeJsonLdString } from "@/lib/seo";

export const revalidate = 300;

interface ServicesPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata({
  searchParams,
}: ServicesPageProps): Promise<Metadata> {
  const t = await getT();
  const servicesContent = translateDeep(servicesContent_SRC, t);
  const rawParams = await searchParams;
  const parsed = listingParamsSchema.safeParse(rawParams);
  const defaultParams = {
    q: undefined,
    district: undefined,
    minPrice: undefined,
    maxPrice: undefined,
    date: undefined,
    sort: "rating" as const,
    page: 1,
  };
  const params = parsed.success ? parsed.data : defaultParams;

  const baseUrl = getBaseAppUrl();
  const canonicalUrl = `${baseUrl}/services`;

  const hasFilterParams = Boolean(
    params.q ||
      params.district ||
      params.minPrice !== undefined ||
      params.maxPrice !== undefined ||
      params.date ||
      (params.sort && params.sort !== "rating")
  );

  return {
    title: servicesContent.title,
    description:
      t("قاعات ومصورين وميك أب وفساتين في بني سويف. قارني الشغل والأسعار، وشوفي مين فاضي في يوم فرحك."),
    alternates: {
      canonical: canonicalUrl,
    },
    robots: hasFilterParams
      ? {
          index: false,
          follow: true,
        }
      : {
          index: true,
          follow: true,
        },
  };
}

export default async function ServicesPage({ searchParams }: ServicesPageProps) {
  const t = await getT();
  const servicesContent = translateDeep(servicesContent_SRC, t);
  const rawParams = await searchParams;
  const parsed = listingParamsSchema.safeParse(rawParams);
  const defaultParams = {
    q: undefined,
    district: undefined,
    minPrice: undefined,
    maxPrice: undefined,
    date: undefined,
    sort: "rating" as const,
    page: 1,
  };
  const params = parsed.success ? parsed.data : defaultParams;

  const cookieDate = await getWeddingDateFromCookie();

  // Query providers
  const result = await queryMarketplaceProviders(params, undefined, cookieDate);
  const { providers, totalCount, currentPage } = result;

  const baseUrl = getBaseAppUrl();

  // JSON-LD Structured Data
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: t("الرئيسية"),
            item: baseUrl,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: t("خدمات الأفراح"),
            item: `${baseUrl}/services`,
          },
        ],
      },
      {
        "@type": "ItemList",
        name: servicesContent.title,
        numberOfItems: totalCount,
        itemListElement: providers.map((p, index) => ({
          "@type": "ListItem",
          position: (currentPage - 1) * 12 + index + 1,
          item: {
            "@type": "LocalBusiness",
            name: p.name,
            url: `${baseUrl}/providers/${p.slug}`,
            ...(p.logoUrl ? { image: p.logoUrl } : {}),
            ...(p.reviewCount > 0
              ? {
                  aggregateRating: {
                    "@type": "AggregateRating",
                    ratingValue: p.averageRating,
                    reviewCount: p.reviewCount,
                  },
                }
              : {}),
          },
        })),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLdString(jsonLd) }}
      />

      <ListingView
        title={servicesContent.title}
        intro={servicesContent.intro}
        pathname="/services"
        params={params}
        rawParams={rawParams}
        cookieDate={cookieDate}
        result={result}
      />
    </>
  );
}
