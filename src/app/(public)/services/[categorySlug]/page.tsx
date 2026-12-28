import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ListingView } from "@/components/marketplace/listing-view";
import { getCategoryIntro } from "@/content/services";
import { getWeddingDateFromCookie } from "@/lib/wedding-date";
import {
  listingParamsSchema,
  queryMarketplaceProviders,
} from "@/lib/marketplace-query";
import { getBaseAppUrl, safeJsonLdString } from "@/lib/seo";

export const revalidate = 300;

interface CategoryPageProps {
  params: Promise<{ categorySlug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

async function getCategory(slug: string) {
  const category = await prisma.category.findUnique({
    where: { slug },
    select: { id: true, slug: true, nameAr: true, isActive: true },
  });
  if (!category || !category.isActive) {
    return null;
  }
  return category;
}

export async function generateMetadata({
  params,
  searchParams,
}: CategoryPageProps): Promise<Metadata> {
  const { categorySlug } = await params;
  const category = await getCategory(categorySlug);
  if (!category) {
    return { title: "التصنيف غير موجود" };
  }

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
  const filterParams = parsed.success ? parsed.data : defaultParams;

  const baseUrl = getBaseAppUrl();
  const canonicalUrl = `${baseUrl}/services/${category.slug}`;

  const hasFilterParams = Boolean(
    filterParams.q ||
      filterParams.district ||
      filterParams.minPrice !== undefined ||
      filterParams.maxPrice !== undefined ||
      filterParams.date ||
      (filterParams.sort && filterParams.sort !== "rating")
  );

  return {
    title: `${category.nameAr} في بني سويف`,
    description: `${category.nameAr} في بني سويف: قارني الشغل والأسعار، وشوفي مين فاضي في يوم فرحك، وكلمي مقدم الخدمة مباشرة.`,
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

export default async function CategoryPage({
  params,
  searchParams,
}: CategoryPageProps) {
  const { categorySlug } = await params;
  const category = await getCategory(categorySlug);
  if (!category) {
    notFound();
  }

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
  const filterParams = parsed.success ? parsed.data : defaultParams;

  const cookieDate = await getWeddingDateFromCookie();

  // Query providers for this category
  const result = await queryMarketplaceProviders(filterParams, category.slug, cookieDate);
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
            name: "الرئيسية",
            item: baseUrl,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "خدمات الأفراح",
            item: `${baseUrl}/services`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: category.nameAr,
            item: `${baseUrl}/services/${category.slug}`,
          },
        ],
      },
      {
        "@type": "ItemList",
        name: `${category.nameAr} في بني سويف`,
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
        title={`${category.nameAr} في بني سويف`}
        intro={getCategoryIntro(category.slug)}
        pathname={`/services/${category.slug}`}
        categorySlug={category.slug}
        params={filterParams}
        rawParams={rawParams}
        cookieDate={cookieDate}
        result={result}
      />
    </>
  );
}
