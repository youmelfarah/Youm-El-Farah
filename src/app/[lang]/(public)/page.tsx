import { categoryName } from "@/i18n/translate";
import { translateDeep } from "@/i18n/translate";
import { getT } from "@/i18n/server";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "@/i18n/link";
import { prisma } from "@/lib/prisma";
import { visibleProviderWhere } from "@/lib/provider-visibility";
import { getWeddingDateFromCookie, validateWeddingDate } from "@/lib/wedding-date";
import { brand as brand_SRC, isBrandConfigured } from "@/lib/brand";
import { getBaseAppUrl, safeJsonLdString } from "@/lib/seo";
import { dateStringToPrismaDate, getCairoTodayString } from "@/lib/calendar-dates";
import { FEATURED_CATEGORIES as FEATURED_CATEGORIES_SRC, homeContent as homeContent_SRC } from "@/content/home";
import type { PublicProviderCardData } from "@/lib/marketplace-query";

import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { ProviderCard } from "@/components/marketplace/provider-card";
import { HomeHero } from "@/components/home/HomeHero";
import { ServicePanels } from "@/components/home/ServicePanels";
import { JourneySection } from "@/components/home/JourneySection";

const H2_STYLE = { fontSize: "clamp(1.75rem, 3.4vw + 0.95rem, 4.25rem)" };

function daysUntil(date: string): number {
  const ms =
    dateStringToPrismaDate(date).getTime() - dateStringToPrismaDate(getCairoTodayString()).getTime();
  return Math.round(ms / 86_400_000);
}

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  const homeContent = translateDeep(homeContent_SRC, t);
  const brand = translateDeep(brand_SRC, t);
  const baseUrl = getBaseAppUrl();
  return {
    title: homeContent.seo.title,
    description: homeContent.seo.description,
    alternates: {
      canonical: `${baseUrl}/`,
    },
    openGraph: {
      title: `${brand.name.ar} | ${homeContent.seo.title}`,
      description: homeContent.seo.description,
      url: `${baseUrl}/`,
      siteName: brand.name.ar,
      locale: "ar_EG",
      type: "website",
    },
  };
}

interface HomePageProps {
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function HomePage(props: HomePageProps = {}) {
  const t = await getT();
  const brand = translateDeep(brand_SRC, t);
  const homeContent = translateDeep(homeContent_SRC, t);
  const FEATURED_CATEGORIES = translateDeep(FEATURED_CATEGORIES_SRC, t);
  const resolvedSearchParams = props.searchParams ? await props.searchParams : undefined;
  const rawDateParam =
    typeof resolvedSearchParams?.date === "string" ? resolvedSearchParams.date : undefined;

  let weddingDate: string | null = null;
  if (rawDateParam) {
    const val = await validateWeddingDate(rawDateParam);
    if (val.valid && val.normalized) {
      weddingDate = val.normalized;
    }
  }

  if (!weddingDate) {
    weddingDate = await getWeddingDateFromCookie();
  }

  const baseUrl = getBaseAppUrl();

  // 1. Fetch active categories with at least one visible provider
  const categoriesWithProviders = await prisma.category.findMany({
    where: {
      isActive: true,
      providers: {
        some: {
          provider: visibleProviderWhere(),
        },
      },
    },
    select: {
      id: true,
      slug: true,
      nameAr: true,
      _count: {
        select: {
          providers: {
            where: {
              provider: visibleProviderWhere(),
            },
          },
        },
      },
    },
    orderBy: { sortOrder: "asc" },
  });

  // 2. Check if platform has any provider with at least one approved review
  const hasApprovedReview = await prisma.review.findFirst({
    where: {
      status: "APPROVED",
      provider: visibleProviderWhere(),
    },
    select: { id: true },
  });

  // 3. Query up to 6 visible providers
  const providersRaw = await prisma.provider.findMany({
    where: visibleProviderWhere(),
    orderBy: hasApprovedReview
      ? [{ rankScore: "desc" }, { createdAt: "desc" }]
      : [{ createdAt: "desc" }],
    take: 6,
    select: {
      id: true,
      slug: true,
      name: true,
      district: true,
      logoUrl: true,
      coverUrl: true,
      averageRating: true,
      reviewCount: true,
      rankScore: true,
      createdAt: true,
      categories: {
        select: {
          isPrimary: true,
          category: {
            select: {
              id: true,
              slug: true,
              nameAr: true,
            },
          },
        },
      },
      offers: {
        where: { isActive: true },
        select: { price: true },
      },
    },
  });

  const providers: PublicProviderCardData[] = providersRaw.map((p) => {
    const pCat = p.categories.find((c) => c.isPrimary) || p.categories[0];
    const prices = p.offers
      .map((o) => o.price)
      .filter((price): price is number => typeof price === "number");
    return {
      id: p.id,
      slug: p.slug,
      name: p.name,
      district: p.district,
      logoUrl: p.logoUrl,
      coverUrl: p.coverUrl,
      averageRating: p.averageRating,
      reviewCount: p.reviewCount,
      rankScore: p.rankScore,
      createdAt: p.createdAt,
      primaryCategory: pCat ? pCat.category : null,
      minPrice: prices.length > 0 ? Math.min(...prices) : null,
    };
  });

  // JSON-LD structured data
  const sameAs: string[] = [];
  if (isBrandConfigured(brand.facebookUrl)) sameAs.push(brand.facebookUrl!);
  if (isBrandConfigured(brand.instagramUrl)) sameAs.push(brand.instagramUrl!);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        name: brand.name.ar,
        url: baseUrl,
        description: homeContent.seo.description,
        inLanguage: "ar-EG",
      },
      {
        "@type": "Organization",
        name: brand.name.ar,
        alternateName: brand.name.en,
        url: baseUrl,
        description: brand.description,
        ...(sameAs.length > 0 ? { sameAs } : {}),
      },
    ],
  };

  const providerCountsBySlug = Object.fromEntries(
    categoriesWithProviders.map((c) => [c.slug, c._count.providers])
  );

  const featuredSlugs = new Set(FEATURED_CATEGORIES.map((c) => c.slug));
  const moreCategories = categoriesWithProviders.filter((c) => !featuredSlugs.has(c.slug));

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLdString(jsonLd) }}
      />

      <PublicHeader variant="transparent" over="light" initialWeddingDate={weddingDate} />

      <HomeHero
        categories={categoriesWithProviders.map((c) => ({
          id: c.id,
          slug: c.slug,
          nameAr: c.nameAr,
        }))}
        weddingDate={weddingDate}
        daysLeft={weddingDate ? daysUntil(weddingDate) : null}
      />

      {/* The wedding day, dawn to night */}
      <JourneySection weddingDate={weddingDate} />

      {/* Services */}
      <section className="py-10 lg:py-28">
        <Container>
          <h2 className="mb-4 font-bold lg:mb-10" style={H2_STYLE}>
            {homeContent.servicesIndex.title}
          </h2>
        </Container>
        <div className="mx-auto max-w-[100rem] lg:px-10">
          <ServicePanels counts={providerCountsBySlug} weddingDate={weddingDate} />
        </div>
        {moreCategories.length > 0 && (
          <Container className="mt-4 lg:mt-10">
            <p className="flex flex-wrap items-baseline gap-x-7 gap-y-1">
              <span className="text-text-muted">{homeContent.servicesIndex.more}</span>
              {moreCategories.map((c) => (
                <Link
                  key={c.id}
                  href={`/services/${c.slug}`}
                  className="inline-flex min-h-11 items-center text-base font-semibold text-text underline sm:text-xl decoration-border-strong decoration-1 underline-offset-8 transition-colors hover:text-primary hover:decoration-primary"
                >
                  {categoryName(t, c)}
                </Link>
              ))}
            </p>
          </Container>
        )}
      </section>

      {/* How it works */}
      <section className="bg-tint-petal lg:grid lg:grid-cols-[42vw_1fr]">
        <div className="relative h-40 sm:h-80 lg:h-auto">
          <Image
            src="/images/home/dancing-couple.webp"
            alt={t("عريس بيلفّ عروسته وهي بتضحك وماسكة بوكيه ورد أبيض")}
            fill
            sizes="(max-width: 1023px) 100vw, 42vw"
            className="object-cover object-[60%_50%]"
          />
        </div>
        <div className="px-5 py-7 sm:px-8 sm:py-10 lg:py-28 lg:ps-20 lg:pe-[max(2.5rem,calc((100vw-80rem)/2+2.5rem))]">
          <h2 className="font-bold" style={H2_STYLE}>
            {homeContent.howItWorks.title}
          </h2>
          <ol className="mt-3 flex list-none flex-col gap-3 p-0 sm:mt-5 sm:gap-5 lg:mt-12 lg:gap-11">
            {homeContent.howItWorks.steps.map((step) => (
              <li key={step.number}>
                <h3 className="text-base font-semibold text-primary sm:text-2xl">{step.title}</h3>
                <p className="max-w-[32em] text-sm text-text-muted sm:mt-1 sm:text-lg">{step.description}</p>
              </li>
            ))}
          </ol>
          <Button asChild size="lg" className="mt-5 w-full sm:mt-7 sm:w-auto lg:mt-14">
            <Link href="/services">{homeContent.latestProviders.viewAll}</Link>
          </Button>
        </div>
      </section>

      {/* Providers */}
      {providers.length > 0 && (
        <section className="py-10 lg:py-28">
          <Container>
            <div className="mb-5 flex flex-wrap items-end justify-between gap-x-8 gap-y-2 lg:mb-12">
              <h2 className="font-bold" style={H2_STYLE}>
                {hasApprovedReview
                  ? homeContent.latestProviders.titleTopRated
                  : homeContent.latestProviders.titleDefault}
              </h2>
              <Link
                href="/services"
                className="inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-8 hover:text-primary-hover"
              >
                {homeContent.latestProviders.viewAll}
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2 sm:gap-y-10 lg:grid-cols-3 lg:gap-y-14">
              {providers.map((p, i) => (
                <ProviderCard key={p.id} provider={p} coverIndex={i} />
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* Shareable favorites list */}
      <section className="pb-10 lg:pb-28">
        <Container className="flex flex-col-reverse gap-5 lg:grid lg:grid-cols-[1fr_1.35fr] lg:items-center lg:gap-16">
          <div>
            <h2 className="font-bold" style={H2_STYLE}>
              {homeContent.shareList.title}
            </h2>
            <p className="mt-3 max-w-[30em] text-lg text-text-muted">
              {homeContent.shareList.paragraph}
            </p>
            <Button asChild variant="secondary" size="lg" className="mt-7">
              <Link href="/account/favorites">{homeContent.shareList.button}</Link>
            </Button>
          </div>
          <div className="relative aspect-[16/9] w-full lg:aspect-[4/3]">
            <Image
              src="/images/hero-wheel/decorations.webp"
              alt={homeContent.shareList.imageAlt}
              fill
              sizes="(max-width: 1023px) 100vw, 660px"
              className="object-cover"
            />
          </div>
        </Container>
      </section>

      {/* Service providers */}
      <section data-theme="dark" className="relative overflow-hidden">
        <Image
          src="/images/home/florist-hands.webp"
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-[50%_45%]"
        />
        <div aria-hidden="true" className="absolute inset-0 bg-scrim/70" />
        <Container className="relative py-12 lg:py-36">
          <h2 className="max-w-[14em] font-bold" style={H2_STYLE}>
            {homeContent.forProviders.title}
          </h2>
          <p className="mt-3 max-w-[34em] text-lg text-text">
            {homeContent.forProviders.paragraph}
          </p>
          <Button asChild size="lg" className="mt-8">
            <Link href={homeContent.forProviders.buttonHref}>{homeContent.forProviders.button}</Link>
          </Button>
        </Container>
      </section>
    </>
  );
}
