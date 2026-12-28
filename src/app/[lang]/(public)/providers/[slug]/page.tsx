import { categoryName } from "@/i18n/translate";
import { translateDeep } from "@/i18n/translate";
import { getT } from "@/i18n/server";
import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "@/i18n/link";
import {
  MapPin,
  Warning,
  InstagramLogo,
  FacebookLogo,
  Phone,
  Tag,
  CalendarCheck,
  Sparkle,
  SealCheck,
  MapTrifold,
  CaretLeft,
  Clock,
} from "@phosphor-icons/react/dist/ssr";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth-helpers";
import {
  checkProviderVisibility,
  visibleProviderWhere,
} from "@/lib/provider-visibility";
import { getWeddingDateFromCookie } from "@/lib/wedding-date";
import { prismaDateToDateString } from "@/lib/calendar-dates";
import { DISTRICT_LABELS as DISTRICT_LABELS_SRC } from "@/lib/districts";
import { formatMoney } from "@/lib/format-money";
import { buildWhatsAppUrl, normalizeWhatsAppDigits } from "@/lib/whatsapp";
import { resolveCloudinaryDisplayUrl } from "@/lib/cloudinary-url";
import { getBaseAppUrl, safeJsonLdString } from "@/lib/seo";
import { cn } from "@/lib/cn";

import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { Button } from "@/components/ui/button";
import { ProviderCover } from "@/components/marketplace/provider-cover";
import { ScallopEdge } from "@/components/ui/scallop-edge";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { CloudinaryImage } from "@/components/ui/cloudinary-image";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Rating } from "@/components/ui/rating";
import { ProviderCard } from "@/components/marketplace/provider-card";
import { FavoriteButton } from "@/components/marketplace/favorite-button";
import { ProviderGallery } from "@/components/marketplace/provider-gallery";
import { ProviderAvailabilityCalendar } from "@/components/marketplace/provider-availability-calendar";
import { ProviderContactActions } from "@/components/marketplace/provider-contact-actions";
import {
  OfferInquiryButton,
  PendingLeadActionHandler,
} from "@/components/marketplace/lead-request-dialog";
import {
  ProviderReviewsSection,
  type PublicReviewItem,
} from "@/components/marketplace/provider-reviews-section";
import { formatReviewerDisplayName } from "@/lib/display-name";
import { toCairoDateString } from "@/lib/cairo-time";
import { formatArabicDateString, getCairoTodayString } from "@/lib/calendar-dates";
import { isPhoneVerificationRequired } from "@/lib/review-eligibility";
import {
  formatTime24ToArabic12,
  parseOpeningHours,
  toOpeningHoursSpecificationJsonLd,
  WEEKDAY_KEYS,
  WEEKDAY_LABELS_AR as WEEKDAY_LABELS_AR_SRC,
} from "@/lib/opening-hours";
import { parseFaqs, toFaqPageJsonLd } from "@/lib/faq-schema";
import { CollapsibleBio } from "@/components/marketplace/collapsible-bio";
import { ProviderShareActions } from "@/components/marketplace/provider-share-actions";
import { ProviderFaqsAccordion } from "@/components/marketplace/provider-faqs-accordion";

export const revalidate = 300;

interface ProviderProfileProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{
    reviewSort?: string;
    reviewPage?: string;
  }>;
}

async function getProviderForProfile(slug: string) {
  return prisma.provider.findUnique({
    where: { slug },
    select: {
      id: true,
      slug: true,
      userId: true,
      name: true,
      bio: true,
      district: true,
      address: true,
      phone: true,
      whatsapp: true,
      instagramUrl: true,
      facebookUrl: true,
      mapsUrl: true,
      highlights: true,
      openingHours: true,
      faqs: true,
      logoUrl: true,
      coverUrl: true,
      coverPublicId: true,
      status: true,
      averageRating: true,
      reviewCount: true,
      createdAt: true,
      updatedAt: true,
      categories: {
        select: {
          isPrimary: true,
          category: {
            select: { id: true, slug: true, nameAr: true },
          },
        },
      },
      offers: {
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
        select: {
          id: true,
          title: true,
          description: true,
          price: true,
        },
      },
      media: {
        orderBy: { sortOrder: "asc" },
        select: {
          id: true,
          type: true,
          url: true,
          cloudinaryPublicId: true,
          caption: true,
        },
      },
      blockedDates: {
        select: { date: true },
      },
      subscriptions: {
        where: { status: "ACTIVE" },
        select: {
          status: true,
          startsAt: true,
          endsAt: true,
        },
      },
    },
  });
}

export async function generateMetadata({
  params,
}: ProviderProfileProps): Promise<Metadata> {
  const t = await getT();
  const DISTRICT_LABELS = translateDeep(DISTRICT_LABELS_SRC, t);
  const { slug } = await params;
  const provider = await getProviderForProfile(slug);
  if (!provider) {
    return { title: t("مقدم الخدمة غير موجود") };
  }

  const primaryCategory =
    provider.categories.find((c) => c.isPrimary)?.category ||
    provider.categories[0]?.category;
  const primaryCatName = primaryCategory ? categoryName(t, primaryCategory) : t("خدمات الأفراح");
  const districtName = DISTRICT_LABELS[provider.district] || provider.district;

  const baseUrl = getBaseAppUrl();
  const canonicalUrl = `${baseUrl}/providers/${provider.slug}`;

  const cleanBio = provider.bio
    ? provider.bio.replace(/\s+/g, " ").slice(0, 155).trim()
    : t("{0} - {1} في {2}، بني سويف. تفاصيل الخدمات والباقات وتأكيد الحجز المباشر.", provider.name, primaryCatName, districtName);

  // Open Graph Image (1200x630 with Cloudinary c_fill or fallback)
  let ogImageUrl = `${baseUrl}/og-default.jpg`;
  if (provider.coverPublicId) {
    const cloudinaryOg = resolveCloudinaryDisplayUrl({
      publicId: provider.coverPublicId,
      fallbackUrl: provider.coverUrl,
      preset: "og",
    });
    if (cloudinaryOg) ogImageUrl = cloudinaryOg;
  } else if (provider.coverUrl) {
    ogImageUrl = provider.coverUrl;
  }

  return {
    title: t("{0} | {1} في بني سويف", provider.name, primaryCatName),
    description: cleanBio,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: t("{0} | {1} في بني سويف", provider.name, primaryCatName),
      description: cleanBio,
      url: canonicalUrl,
      siteName: t("يوم الفرح"),
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: provider.name,
        },
      ],
      locale: "ar_EG",
      type: "website",
    },
  };
}

export default async function ProviderProfilePage({
  params,
  searchParams,
}: ProviderProfileProps) {
  const t = await getT();
  const DISTRICT_LABELS = translateDeep(DISTRICT_LABELS_SRC, t);
  const WEEKDAY_LABELS_AR = translateDeep(WEEKDAY_LABELS_AR_SRC, t);
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const provider = await getProviderForProfile(slug);
  if (!provider) {
    notFound();
  }

  const session = await getSession();

  // Visibility Check: Non-visible providers return 404 UNLESS user is owner or ADMIN
  const visibility = checkProviderVisibility(provider);
  let isPreviewMode = false;

  if (!visibility.isVisible) {
    const isOwner = session?.user?.id === provider.userId;
    const isAdmin = (session?.user as { role?: string })?.role === "ADMIN";

    if (!isOwner && !isAdmin) {
      notFound();
    }
    isPreviewMode = true;
  }

  const weddingDate = await getWeddingDateFromCookie();
  const districtName = DISTRICT_LABELS[provider.district] || provider.district;
  const primaryCategory =
    provider.categories.find((c) => c.isPrimary)?.category ||
    provider.categories[0]?.category;

  // Reviews query: distribution + paginated approved reviews + viewer state
  const reviewSortRaw = sp?.reviewSort;
  const reviewSort: "newest" | "highest" | "lowest" =
    reviewSortRaw === "highest" || reviewSortRaw === "lowest"
      ? reviewSortRaw
      : "newest";
  const parsedReviewPage = Number.parseInt(sp?.reviewPage ?? "1", 10);
  const reviewPageSize = 10;

  const reviewOrderBy =
    reviewSort === "highest"
      ? [{ rating: "desc" as const }, { createdAt: "desc" as const }]
      : reviewSort === "lowest"
      ? [{ rating: "asc" as const }, { createdAt: "desc" as const }]
      : [{ createdAt: "desc" as const }];

  const [reviewDistribution, approvedReviewCount, viewerDbState, favoriteRow] =
    await Promise.all([
      prisma.review.groupBy({
        by: ["rating"],
        where: { providerId: provider.id, status: "APPROVED" },
        _count: { _all: true },
      }),
      prisma.review.count({
        where: { providerId: provider.id, status: "APPROVED" },
      }),
      session?.user?.id
        ? Promise.all([
            prisma.user.findUnique({
              where: { id: session.user.id },
              select: { id: true, name: true, role: true, phone: true, phoneVerifiedAt: true },
            }),
            prisma.review.findUnique({
              where: {
                providerId_userId: {
                  providerId: provider.id,
                  userId: session.user.id,
                },
              },
              select: { id: true, rating: true, comment: true, status: true },
            }),
          ])
        : Promise.resolve(null),
      session?.user?.id
        ? prisma.favorite.findUnique({
            where: {
              userId_providerId: {
                userId: session.user.id,
                providerId: provider.id,
              },
            },
            select: { providerId: true },
          })
        : Promise.resolve(null),
    ]);

  const totalReviewPages = Math.max(
    1,
    Math.ceil(approvedReviewCount / reviewPageSize)
  );
  const currentReviewPage = Number.isFinite(parsedReviewPage)
    ? Math.min(Math.max(1, parsedReviewPage), totalReviewPages)
    : 1;

  const approvedReviewsRaw = await prisma.review.findMany({
    where: { providerId: provider.id, status: "APPROVED" },
    orderBy: reviewOrderBy,
    skip: (currentReviewPage - 1) * reviewPageSize,
    take: reviewPageSize,
    select: {
      id: true,
      userId: true,
      rating: true,
      comment: true,
      createdAt: true,
      providerReply: true,
      providerRepliedAt: true,
      providerReplyHidden: true,
      user: { select: { name: true } },
    },
  });

  const ratingCounts: Record<1 | 2 | 3 | 4 | 5, number> = {
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
  };
  for (const row of reviewDistribution) {
    if (row.rating >= 1 && row.rating <= 5) {
      ratingCounts[row.rating as 1 | 2 | 3 | 4 | 5] = row._count._all;
    }
  }

  const publicReviews: PublicReviewItem[] = approvedReviewsRaw.map((r) => ({
    id: r.id,
    authorDisplayName: t(formatReviewerDisplayName(r.user.name)),
    rating: r.rating,
    comment: r.comment,
    createdAtLabel: formatArabicDateString(toCairoDateString(r.createdAt), t),
    providerReply:
      r.providerReply && !r.providerReplyHidden ? r.providerReply : null,
    providerRepliedAtLabel:
      r.providerReply && !r.providerReplyHidden && r.providerRepliedAt
        ? formatArabicDateString(toCairoDateString(r.providerRepliedAt), t)
        : null,
    isOwnReview: Boolean(session?.user?.id && r.userId === session.user.id),
  }));

  const viewerUser = viewerDbState?.[0] ?? null;
  const viewerExistingReview = viewerDbState?.[1] ?? null;
  const cairoToday = getCairoTodayString();
  const leadViewer = {
    isSignedIn: Boolean(session?.user?.id),
    userId: session?.user?.id ?? null,
    userRole: viewerUser?.role ?? null,
    name: viewerUser?.name ?? session?.user?.name ?? "",
    phone: viewerUser?.phone ?? null,
  };
  const offerOptions = provider.offers.map((o) => ({ id: o.id, title: o.title }));

  // WhatsApp & Phone urls
  const whatsappUrl = buildWhatsAppUrl({
    whatsapp: provider.whatsapp,
    phone: provider.phone,
    date: weddingDate,
  }, t);
  const phoneDigits = normalizeWhatsAppDigits(provider.phone) || provider.phone;

  // Blocked dates mapped to YYYY-MM-DD
  const blockedDatesStrings = provider.blockedDates.map((b) =>
    prismaDateToDateString(b.date)
  );

  // Similar Providers: Up to 4 visible providers in the same primary category
  let similarProvidersCards: Array<import("@/lib/marketplace-query").PublicProviderCardData> = [];
  if (primaryCategory) {
    const similarRaw = await prisma.provider.findMany({
      where: {
        id: { not: provider.id },
        ...visibleProviderWhere(),
        categories: {
          some: {
            categoryId: primaryCategory.id,
          },
        },
      },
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
            category: { select: { id: true, slug: true, nameAr: true } },
          },
        },
        offers: {
          where: { isActive: true },
          select: { price: true },
        },
      },
      orderBy: [{ rankScore: "desc" }, { createdAt: "desc" }],
      take: 8,
    });

    // Prioritize same district, take 4
    const sameDist = similarRaw.filter((p) => p.district === provider.district);
    const otherDist = similarRaw.filter((p) => p.district !== provider.district);
    similarProvidersCards = [...sameDist, ...otherDist].slice(0, 4).map((p) => {
      const pCat = p.categories.find((c) => c.isPrimary) || p.categories[0];
      const prices = p.offers
        .map((o) => o.price)
        .filter((pr): pr is number => typeof pr === "number" && pr !== null);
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
  }

  const baseUrl = getBaseAppUrl();
  const profileUrl = `${baseUrl}/providers/${provider.slug}`;
  const openingHours = parseOpeningHours(provider.openingHours);
  const openingHoursJsonLd = toOpeningHoursSpecificationJsonLd(openingHours);
  const faqs = parseFaqs(provider.faqs);
  const faqPageJsonLd = toFaqPageJsonLd(faqs);

  // JSON-LD LocalBusiness, BreadcrumbList, and optional FAQPage
  const socialLinks: string[] = [];
  if (provider.instagramUrl) socialLinks.push(provider.instagramUrl);
  if (provider.facebookUrl) socialLinks.push(provider.facebookUrl);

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
          ...(primaryCategory
            ? [
                {
                  "@type": "ListItem",
                  position: 3,
                  name: categoryName(t, primaryCategory),
                  item: `${baseUrl}/services/${primaryCategory.slug}`,
                },
                {
                  "@type": "ListItem",
                  position: 4,
                  name: provider.name,
                  item: profileUrl,
                },
              ]
            : [
                {
                  "@type": "ListItem",
                  position: 3,
                  name: provider.name,
                  item: profileUrl,
                },
              ]),
        ],
      },
      {
        "@type": "LocalBusiness",
        name: provider.name,
        url: profileUrl,
        ...(provider.logoUrl || provider.coverUrl
          ? { image: provider.coverUrl || provider.logoUrl }
          : {}),
        address: {
          "@type": "PostalAddress",
          addressLocality: districtName,
          addressRegion: t("بني سويف"),
          addressCountry: "EG",
          ...(provider.address ? { streetAddress: provider.address } : {}),
        },
        areaServed: "Beni Suef",
        ...(provider.phone ? { telephone: provider.phone } : {}),
        ...(provider.mapsUrl ? { hasMap: provider.mapsUrl } : {}),
        ...(openingHoursJsonLd.length > 0
          ? { openingHoursSpecification: openingHoursJsonLd }
          : {}),
        ...(socialLinks.length > 0 ? { sameAs: socialLinks } : {}),
        ...(provider.reviewCount > 0
          ? {
              aggregateRating: {
                "@type": "AggregateRating",
                ratingValue: provider.averageRating,
                reviewCount: provider.reviewCount,
              },
            }
          : {}),
      },
      ...(faqPageJsonLd
        ? [
            {
              "@type": "FAQPage",
              mainEntity: faqPageJsonLd.mainEntity,
            },
          ]
        : []),
    ],
  };

  const firstPhoto = provider.media.find((m) => m.type === "IMAGE");
  const coverImage = provider.coverUrl
    ? { url: provider.coverUrl, publicId: provider.coverPublicId, alt: provider.name }
    : firstPhoto
      ? {
          url: firstPhoto.url,
          publicId: firstPhoto.cloudinaryPublicId,
          alt: firstPhoto.caption || provider.name,
        }
      : null;

  let bodySectionIdx = 0;
  const nextSectionBg = () =>
    bodySectionIdx++ % 2 === 0 ? "bg-surface" : "bg-tint-petal";

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLdString(jsonLd) }}
      />

      {/* PREVIEW BANNER (FOR ADMIN / OWNER ONLY) */}
      {isPreviewMode && (
        <aside
          role="status"
          aria-live="polite"
          className="sticky top-0 z-50 flex items-center justify-center gap-2 border-b border-warning/30 bg-warning/15 px-4 py-3 text-center text-sm font-semibold text-warning"
        >
          <Warning className="h-5 w-5 shrink-0" weight="fill" />
          <span>{t("معاينة: هذا الملف غير ظاهر للعامة — {0}", visibility.reason)}</span>
        </aside>
      )}

      <PublicHeader variant="solid" initialWeddingDate={weddingDate} />

      {/* VISIBLE BREADCRUMBS */}
      <nav
        aria-label={t("مسار التنقل")}
        className="border-b border-border bg-surface text-xs text-text-muted"
      >
        <Container className="flex items-center gap-1.5 whitespace-nowrap [&>a]:inline-flex [&>a]:min-h-11 [&>a]:items-center">
          <Link href="/" className="shrink-0 hover:text-text transition-colors">{t("الرئيسية")}</Link>
          <CaretLeft className="ltr:-scale-x-100 h-3 w-3 shrink-0" weight="bold" />
          <Link href="/services" className="shrink-0 hover:text-text transition-colors">{t("الخدمات")}</Link>
          {primaryCategory && (
            <>
              <CaretLeft className="ltr:-scale-x-100 h-3 w-3 shrink-0" weight="bold" />
              <Link
                href={`/services/${primaryCategory.slug}`}
                className="shrink-0 hover:text-text transition-colors"
              >
                {categoryName(t, primaryCategory)}
              </Link>
            </>
          )}
          <CaretLeft className="ltr:-scale-x-100 h-3 w-3 shrink-0" weight="bold" />
          <span aria-current="page" className="min-w-0 truncate font-semibold text-text">{provider.name}</span>
        </Container>
      </nav>

      {/* (1) COVER BAND: own cover, else first gallery photo, else a drawing of the trade */}
      <div
        className={cn(
          "relative w-full overflow-hidden bg-tint-blush",
          coverImage ? "h-44 sm:h-52 lg:h-80" : "h-28 sm:h-40 lg:h-56"
        )}
      >
        {coverImage ? (
          <CloudinaryImage
            publicId={coverImage.publicId}
            src={coverImage.url}
            alt={coverImage.alt}
            aspectRatio="auto"
            sizes="100vw"
            priority
            containerClassName="rounded-none"
          />
        ) : (
          <ProviderCover slug={provider.slug} categorySlug={primaryCategory?.slug} />
        )}
        <ScallopEdge className="absolute inset-x-0 -bottom-px text-surface" />
      </div>

      <section className="bg-surface pb-4 text-text sm:pb-8 lg:pb-10">
        <Container>
        <div className="flex flex-col items-start gap-4 md:flex-row md:gap-8">
          {/* Logo Avatar */}
          <Avatar className="relative z-10 -mt-12 h-24 w-24 shrink-0 rounded-[8px] border-4 border-surface bg-tint-rose sm:h-32 sm:w-32">
            {provider.logoUrl ? (
              <AvatarImage src={provider.logoUrl} alt={provider.name} />
            ) : null}
            <AvatarFallback className="bg-tint-rose text-4xl font-bold text-primary-hover">
              {provider.name.replace(/\[[^\]]*\]|[^\p{L}\p{N}]/gu, "").slice(0, 1)}
            </AvatarFallback>
          </Avatar>

          {/* Title & Metadata */}
          <div className="min-w-0 flex-1 md:pt-5">
            {/* Category Chips */}
            <div className="flex flex-wrap items-center gap-2 mb-3">
              {provider.categories.map((c) => (
                <Badge
                  key={c.category.id}
                  variant={c.isPrimary ? "accent" : "neutral"}
                  size="sm"
                >
                  {categoryName(t, c.category)}
                </Badge>
              ))}
              <span className="flex items-center gap-1 text-sm text-text-muted ms-1">
                <MapPin className="h-3.5 w-3.5 text-accent-text" weight="fill" />
                <span>{districtName}</span>
                {provider.address && (
                  <span className="text-text-muted">• {provider.address}</span>
                )}
              </span>
            </div>

            {/* Name & Verified Badge */}
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-bold text-text">
                {provider.name}
              </h1>
              {visibility.isVisible && (
                <Badge variant="accent" size="md" className="shrink-0">
                  <SealCheck className="h-4 w-4" weight="fill" />
                  <span>{t("ملف موثّق")}</span>
                </Badge>
              )}
            </div>

            {/* Rating Summary (ONLY when reviewCount > 0) */}
            <div className="mt-3 flex flex-wrap items-center gap-3">
              {provider.reviewCount > 0 ? (
                <Rating
                  value={provider.averageRating}
                  count={provider.reviewCount}
                  size="md"
                />
              ) : (
                <div className="flex items-center gap-2 text-xs text-text-muted">
                  <Sparkle className="h-4 w-4 text-accent-text" weight="light" />
                  <span>{t("مقدم خدمة معتمد في دليل يوم الفرح")}</span>
                </div>
              )}

              <Suspense fallback={null}>
                <FavoriteButton
                  providerId={provider.id}
                  initialFavorited={Boolean(favoriteRow)}
                  variant="hero"
                />
              </Suspense>
            </div>
          </div>
        </div>
        </Container>
      </section>

      {/* (2) CONTACT ACTIONS & VIEW TRACKING */}
      <section className="border-b border-border bg-surface-raised py-2 sm:py-6">
        <Container className="flex flex-wrap items-center justify-between gap-4">
          <div className="contents md:flex md:items-center md:gap-3">
            <span className="hidden text-sm text-text-muted lg:inline">{t("للاستفسار والحجز المباشر:")}</span>
            <Suspense fallback={null}>
              <ProviderContactActions
                providerId={provider.id}
                providerName={provider.name}
                providerSlug={provider.slug}
                providerUserId={provider.userId}
                whatsappUrl={whatsappUrl}
                phoneDigits={phoneDigits}
                offers={offerOptions}
                defaultWeddingDate={weddingDate}
                minWeddingDate={cairoToday}
                viewer={leadViewer}
              />
            </Suspense>
          </div>
          <Suspense fallback={null}>
            <PendingLeadActionHandler
              providerId={provider.id}
              providerName={provider.name}
              providerSlug={provider.slug}
              providerUserId={provider.userId}
              offers={offerOptions}
              defaultWeddingDate={weddingDate}
              minWeddingDate={cairoToday}
              viewer={leadViewer}
            />
          </Suspense>

          {/* (8) Social Links, Maps & Share */}
          <div className="flex flex-wrap items-center gap-3 text-sm">
            {provider.mapsUrl && (
              <Button
                asChild
                variant="secondary"
                size="sm"
                className="min-h-10 gap-1.5"
              >
                <a
                  href={provider.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MapTrifold className="h-4 w-4 text-accent-text" weight="light" />
                  <span>{t("الاتجاهات على الخريطة")}</span>
                </a>
              </Button>
            )}
            {provider.instagramUrl && (
              <a
                href={provider.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-11 items-center gap-1.5 text-text-muted hover:text-text transition-colors"
              >
                <InstagramLogo className="h-4 w-4 text-accent-text" />
                <span>{t("إنستغرام")}</span>
              </a>
            )}
            {provider.facebookUrl && (
              <a
                href={provider.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-11 items-center gap-1.5 text-text-muted hover:text-text transition-colors"
              >
                <FacebookLogo className="h-4 w-4 text-accent-text" />
                <span>{t("فيسبوك")}</span>
              </a>
            )}
            <ProviderShareActions
              providerName={provider.name}
              profileUrl={profileUrl}
            />
          </div>
        </Container>
      </section>

      {/* MAIN BODY SECTIONS */}
      <div className="flex flex-col">
        {/* (3) نبذة عن مقدم الخدمة والمميزات */}
        {(provider.bio || provider.highlights.length > 0) && (
          <Section spacing="sm" className={nextSectionBg()}>
            <Container>
              <div className="max-w-3xl space-y-6">
                <SectionHeading
                  title={t("نبذة عن مقدم الخدمة")}
                />
                {provider.highlights.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {provider.highlights.map((item) => (
                      <Badge key={item} variant="accent" size="md">
                        {item}
                      </Badge>
                    ))}
                  </div>
                )}
                {provider.bio && <CollapsibleBio bio={provider.bio} />}
              </div>
            </Container>
          </Section>
        )}

        {/* (4) العروض والباقات */}
        {provider.offers.length > 0 && (
          <Section spacing="sm" className={cn("border-t border-border", nextSectionBg())}>
            <Container>
              <SectionHeading
                title={t("العروض والباقات المتاحة")}
                description={t("الباقات والأسعار زي ما صاحب الخدمة كاتبها.")}
              />

              <div
                className={cn(
                  "mt-5 grid grid-cols-1 gap-3 sm:mt-8 sm:gap-6",
                  provider.offers.length === 1 && "max-w-xl",
                  provider.offers.length === 2 && "md:grid-cols-2",
                  provider.offers.length > 2 && "md:grid-cols-2 lg:grid-cols-3"
                )}
              >
                {provider.offers.map((offer) => (
                  <div
                    key={offer.id}
                    className="flex flex-col justify-between rounded-[4px] border border-border bg-surface-raised p-4 sm:p-6 transition-colors hover:border-border-strong"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-lg font-semibold text-text">
                          {offer.title}
                        </h3>
                        <Tag className="h-4 w-4 text-accent-text shrink-0" weight="light" />
                      </div>

                      {offer.description && (
                        <p className="mt-2 text-base text-text-muted leading-relaxed whitespace-pre-line">
                          {offer.description}
                        </p>
                      )}
                    </div>

                    <div className="mt-3 pt-3 sm:mt-6 sm:pt-4 border-t border-border flex flex-wrap items-center justify-between gap-2">
                      <span className="text-lg font-bold tabular-nums text-text">
                        {offer.price !== null
                          ? formatMoney(offer.price, undefined, t)
                          : t("تواصلي لمعرفة السعر")}
                      </span>

                      <div className="flex items-center gap-1">
                        <Suspense fallback={null}>
                          <OfferInquiryButton
                            offerId={offer.id}
                            providerId={provider.id}
                            providerName={provider.name}
                            providerSlug={provider.slug}
                            providerUserId={provider.userId}
                            offers={offerOptions}
                            defaultWeddingDate={weddingDate}
                            minWeddingDate={cairoToday}
                            viewer={leadViewer}
                          />
                        </Suspense>

                        {whatsappUrl && (
                          <Button
                            asChild
                            variant="ghost"
                            size="sm"
                            className="text-sm text-text-muted hover:text-text min-h-11"
                          >
                            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">{t("واتساب")}</a>
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Container>
          </Section>
        )}

        {/* (5) المعرض والأعمال */}
        <Section spacing="sm" className={cn("border-t border-border", nextSectionBg())}>
          <Container>
            <SectionHeading
              title={t("معرض الأعمال والمناسبات")}
              description={t("صور وفيديوهات من شغل حقيقي قبل كده.")}
            />

            <div className="mt-5 sm:mt-8">
              <ProviderGallery media={provider.media} providerName={provider.name} />
            </div>
          </Container>
        </Section>

        {/* (6) التوافر والجدول */}
        <Section spacing="sm" className={cn("border-t border-border", nextSectionBg())}>
          <Container>
            <div className="max-w-2xl">
              <SectionHeading
                title={t("جدول التوافر والمواعيد")}
                description={t("اختاري يوم فرحك واعرفي إذا كان فاضي، وبعدين كلميه للتأكيد.")}
              />

              <div className="mt-5 sm:mt-8">
                <ProviderAvailabilityCalendar
                  providerId={provider.id}
                  blockedDates={blockedDatesStrings}
                  whatsapp={provider.whatsapp}
                  phone={provider.phone}
                  initialSelectedDate={weddingDate}
                />
              </div>
            </div>
          </Container>
        </Section>

        {/* (6.5) مواعيد العمل */}
        {openingHours && (
          <Section spacing="sm" className={cn("border-t border-border", nextSectionBg())}>
            <Container>
              <div className="max-w-xl">
                <SectionHeading
                  title={t("مواعيد العمل")}
                  description={t("المواعيد اللي تقدري تكلميهم فيها.")}
                />
                <div className="mt-6 divide-y divide-border rounded-[4px] border border-border bg-surface-raised">
                  {WEEKDAY_KEYS.map((day) => {
                    const slot = openingHours[day];
                    return (
                      <div
                        key={day}
                        className="flex items-center justify-between gap-4 px-5 py-3 text-sm"
                      >
                        <span className="flex items-center gap-2 font-medium text-text">
                          <Clock className="h-4 w-4 text-accent-text" weight="light" />
                          <span>{WEEKDAY_LABELS_AR[day]}</span>
                        </span>
                        {slot.isOpen && slot.open && slot.close ? (
                          <span className="text-sm tabular-nums text-text">
                            {formatTime24ToArabic12(slot.open, t)} –{" "}
                            {formatTime24ToArabic12(slot.close, t)}
                          </span>
                        ) : (
                          <Badge variant="neutral" size="sm">{t("مغلق")}</Badge>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </Container>
          </Section>
        )}

        {/* (6.7) الأسئلة الشائعة */}
        {faqs.length > 0 && (
          <Section spacing="sm" className={cn("border-t border-border", nextSectionBg())}>
            <Container>
              <div className="max-w-3xl space-y-6">
                <SectionHeading
                  title={t("الأسئلة الشائعة")}
                  description={t("إجابات على أكتر الأسئلة عن الخدمة والحجز.")}
                />
                <ProviderFaqsAccordion faqs={faqs} />
              </div>
            </Container>
          </Section>
        )}

        {/* (7) التقييمات */}
        <Suspense fallback={null}>
          <ProviderReviewsSection
            className={nextSectionBg()}
            providerId={provider.id}
            providerSlug={provider.slug}
            providerName={provider.name}
            providerUserId={provider.userId}
            averageRating={provider.averageRating}
            reviewCount={provider.reviewCount}
            ratingCounts={ratingCounts}
            reviews={publicReviews}
            totalReviews={approvedReviewCount}
            currentPage={currentReviewPage}
            totalPages={totalReviewPages}
            currentSort={reviewSort}
            viewer={{
              isSignedIn: Boolean(session?.user?.id),
              userId: session?.user?.id ?? null,
              userRole: viewerUser?.role ?? null,
              phoneVerified: Boolean(viewerUser?.phoneVerifiedAt),
              phoneVerificationRequired: isPhoneVerificationRequired(),
              existingReview: viewerExistingReview,
            }}
          />
        </Suspense>

        {/* (8) مقدمو خدمة مشابهون */}
        {similarProvidersCards.length > 0 && (
          <Section spacing="sm" className={cn("border-t border-border", nextSectionBg())}>
            <Container>
              <SectionHeading
                title={t("مقدمو خدمة مشابهون")}
                description={t("مقدمو خدمات آخرون في تصنيف {0} في محافظة بني سويف.", primaryCategory ? categoryName(t, primaryCategory) : t("نفس المجال"))}
              />

              <div className="mt-5 grid grid-cols-1 sm:mt-8 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                {similarProvidersCards.map((p) => (
                  <ProviderCard
                    key={p.id}
                    provider={p}
                    activeDate={weddingDate}
                  />
                ))}
              </div>
            </Container>
          </Section>
        )}
      </div>
    </>
  );
}
