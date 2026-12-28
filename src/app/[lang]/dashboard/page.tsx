import { translateDeep } from "@/i18n/translate";
import { getT } from "@/i18n/server";
import Link from "@/i18n/link";
import { CheckCircle, Circle, ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import { prisma } from "@/lib/prisma";
import { requireProviderPage } from "@/lib/provider-dashboard";
import { getProviderLimits } from "@/lib/limits";
import { DISTRICT_LABELS as DISTRICT_LABELS_SRC } from "@/lib/districts";
import { getProviderStatsSummary } from "@/lib/provider-stats";
import { formatArabicDateString } from "@/lib/calendar-dates";
import { getLastCoveredDateString } from "@/lib/cairo-time";
import { OnboardingForm } from "./onboarding-form";
import { Card, CardContent as CardContent_SRC, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ProviderStatsCard } from "@/components/dashboard/provider-stats-card";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const t = await getT();
  const CardContent = translateDeep(CardContent_SRC, t);
  const DISTRICT_LABELS = translateDeep(DISTRICT_LABELS_SRC, t);
  const session = await requireProviderPage();

  const provider = await prisma.provider.findUnique({
    where: { userId: session.user.id },
    include: {
      categories: true,
    },
  });

  if (!provider) {
    const categories = await prisma.category.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { nameAr: "asc" }],
      select: { id: true, slug: true, nameAr: true },
    });

    return (
      <OnboardingForm
        categories={categories}
        defaultName={session.user.name || ""}
      />
    );
  }

  const now = new Date();
  const [
    offerCount,
    imageCount,
    videoCount,
    activeSubscription,
    stats,
    leadsTotalCount,
    leadsNewCount,
    leadsBookedCount,
  ] = await Promise.all([
    prisma.offer.count({ where: { providerId: provider.id } }),
    prisma.media.count({ where: { providerId: provider.id, type: "IMAGE" } }),
    prisma.media.count({ where: { providerId: provider.id, type: "VIDEO" } }),
    prisma.subscription.findFirst({
      where: {
        providerId: provider.id,
        status: "ACTIVE",
        startsAt: { lte: now },
        endsAt: { gt: now },
      },
      orderBy: { endsAt: "desc" },
    }),
    getProviderStatsSummary(provider.id),
    prisma.lead.count({ where: { providerId: provider.id } }),
    prisma.lead.count({ where: { providerId: provider.id, status: "NEW" } }),
    prisma.lead.count({ where: { providerId: provider.id, status: "BOOKED" } }),
  ]);

  const limits = getProviderLimits(provider);
  const isVisible =
    provider.status === "APPROVED" && Boolean(activeSubscription);

  let visibilityMessage: string;
  if (isVisible) {
    visibilityMessage = t("ملفك ظاهر حالياً للزوار في نتائج البحث ودليل الخدمات.");
  } else if (provider.status === "SUSPENDED") {
    visibilityMessage =
      t("ملفك غير ظاهر للزوار لأن الحساب موقوف. يرجى التواصل مع الإدارة.");
  } else if (provider.status === "PENDING" && !activeSubscription) {
    visibilityMessage =
      t("ملفك غير ظاهر للزوار لأن حسابك قيد المراجعة ولا يوجد اشتراك فعّال حالياً.");
  } else if (provider.status === "PENDING") {
    visibilityMessage =
      t("ملفك غير ظاهر للزوار لأن حسابك لا يزال قيد المراجعة والاعتماد من الإدارة.");
  } else {
    visibilityMessage =
      t("ملفك غير ظاهر للزوار لعدم وجود اشتراك فعّال حالياً.");
  }

  const checklistItems = [
    {
      label: t("اسم النشاط التجاري"),
      done: Boolean(provider.name.trim()),
      href: "/dashboard/profile",
    },
    {
      label: t("النبذة التعريفية للخدمات"),
      done: Boolean(provider.bio && provider.bio.trim().length > 0),
      href: "/dashboard/profile",
    },
    {
      label: t("المركز / المدينة"),
      done: Boolean(provider.district),
      href: "/dashboard/profile",
    },
    {
      label: t("تصنيف واحد على الأقل"),
      done: provider.categories.length >= 1,
      href: "/dashboard/profile",
    },
    {
      label: t("وسيلة تواصل (هاتف أو واتساب)"),
      done: Boolean(provider.phone || provider.whatsapp),
      href: "/dashboard/profile",
    },
    {
      label: t("صورة الشعار أو الغلاف"),
      done: Boolean(provider.logoUrl),
      href: "/dashboard/profile",
    },
    {
      label: t("3 صور في المعرض على الأقل"),
      done: imageCount >= 3,
      href: "/dashboard/gallery",
    },
    {
      label: t("عرض أو باقة واحدة على الأقل"),
      done: offerCount >= 1,
      href: "/dashboard/offers",
    },
    {
      label: t("رابط الموقع على خرائط جوجل"),
      done: Boolean(provider.mapsUrl),
      href: "/dashboard/profile",
    },
    {
      label: t("المميزات السريعة للخدمة"),
      done: Array.isArray(provider.highlights) && provider.highlights.length > 0,
      href: "/dashboard/profile",
    },
    {
      label: t("مواعيد العمل الأسبوعية"),
      done: Boolean(provider.openingHours),
      href: "/dashboard/profile",
    },
    {
      label: t("الأسئلة الشائعة للعرائس"),
      done: Array.isArray(provider.faqs) && provider.faqs.length > 0,
      href: "/dashboard/profile",
    },
  ];

  const completedCount = checklistItems.filter((item) => item.done).length;

  return (
    <div className="space-y-6">
      {/* Provider Header Card */}
      <Card>
        <CardContent className="p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold text-text sm:text-3xl">
                {provider.name}
              </h1>
              <p className="mt-1 text-xs text-text-muted">
                {DISTRICT_LABELS[provider.district]} •{" "}
                <span dir="ltr" className="tabular-nums">
                  {provider.slug}
                </span>
              </p>
            </div>
            {provider.status === "APPROVED" && <Badge variant="success">{t("معتمد")}</Badge>}
            {provider.status === "PENDING" && <Badge variant="warning">{t("قيد المراجعة")}</Badge>}
            {provider.status === "SUSPENDED" && <Badge variant="danger">{t("موقوف")}</Badge>}
          </div>

          <div
            className={`mt-5 rounded-[4px] border p-4 text-xs ${
              isVisible
                ? "border-success/30 bg-success-muted text-success"
                : "border-border bg-surface-muted text-text-muted"
            }`}
          >
            <p className="font-semibold text-text">
              {isVisible ? t("الحالة على المنصة: ظاهر للزوار") : t("الحالة على المنصة: غير ظاهر للعامة")}
            </p>
            <p className="mt-1 leading-relaxed">{visibilityMessage}</p>
          </div>
        </CardContent>
      </Card>

      {/* 30-Day Activity & Engagement Stats */}
      <ProviderStatsCard stats={stats} />

      {/* Leads Summary */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle>{t("ملخص طلبات عروض الأسعار")}</CardTitle>
              <CardDescription>{t("متابعة طلبات العرائس الواردة والحجوزات المؤكدة")}</CardDescription>
            </div>
            <Button asChild variant="secondary" size="sm">
              <Link href="/dashboard/leads">{t("إدارة الطلبات")}</Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            <div className="rounded-[4px] border border-border bg-surface-raised p-3 sm:p-4">
              <span className="text-xs text-text-muted">{t("إجمالي الطلبات")}</span>
              <p className="mt-1 tabular-nums text-2xl font-bold text-text">
                {leadsTotalCount}
              </p>
            </div>
            <div className="rounded-[4px] border border-border bg-surface-raised p-3 sm:p-4">
              <span className="text-xs text-text-muted">{t("طلبات جديدة (NEW)")}</span>
              <p className="mt-1 tabular-nums text-2xl font-bold text-accent-text">
                {leadsNewCount}
              </p>
            </div>
            <div className="rounded-[4px] border border-border bg-surface-raised p-3 sm:p-4">
              <span className="text-xs text-text-muted">{t("تم الحجز (BOOKED)")}</span>
              <p className="mt-1 tabular-nums text-2xl font-bold text-success">
                {leadsBookedCount}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Subscription Card */}
      <Card>
        <CardHeader>
          <CardTitle>{t("حالة الاشتراك والباقة")}</CardTitle>
          <CardDescription>{t("متابعة فترة التغطية وتاريخ التجديد")}</CardDescription>
        </CardHeader>
        <CardContent>
          {activeSubscription ? (
            <div className="space-y-1.5 text-xs text-text">
              <p>{t("الاشتراك فعّال حتى:")}{" "}<strong className="tabular-nums text-sm text-text">
                  {formatArabicDateString(getLastCoveredDateString(activeSubscription.endsAt), t)}
                </strong>
              </p>
              {activeSubscription.planName && (
                <p className="text-text-muted">{t("الباقة المسجلة: {0}", activeSubscription.planName)}</p>
              )}
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs text-text-muted font-medium">{t("لا يوجد اشتراك فعّال حالياً يغطي هذا النشاط.")}</p>
              <Badge variant="warning" size="sm">{t("غير مشترك")}</Badge>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Usage & Limits */}
      <Card>
        <CardHeader>
          <CardTitle>{t("الاستخدام والحدود المتاحة")}</CardTitle>
          <CardDescription>{t("السعة المسموحة حسب باقة الاشتراك الحالية")}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            <Link
              href="/dashboard/offers"
              className="rounded-[4px] border border-border bg-surface-raised p-3 sm:p-4 transition-colors hover:border-border-strong hover:bg-surface-muted"
            >
              <span className="text-xs text-text-muted">{t("العروض والباقات")}</span>
              <p className="mt-1 tabular-nums text-lg font-semibold text-text">
                {offerCount} / {limits.offers}
              </p>
            </Link>
            <Link
              href="/dashboard/gallery"
              className="rounded-[4px] border border-border bg-surface-raised p-3 sm:p-4 transition-colors hover:border-border-strong hover:bg-surface-muted"
            >
              <span className="text-xs text-text-muted">{t("معرض الصور")}</span>
              <p className="mt-1 tabular-nums text-lg font-semibold text-text">
                {imageCount} / {limits.images}
              </p>
            </Link>
            <Link
              href="/dashboard/gallery"
              className="rounded-[4px] border border-border bg-surface-raised p-3 sm:p-4 transition-colors hover:border-border-strong hover:bg-surface-muted"
            >
              <span className="text-xs text-text-muted">{t("مقاطع الفيديو")}</span>
              <p className="mt-1 tabular-nums text-lg font-semibold text-text">
                {videoCount} / {limits.videos}
              </p>
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* Profile Completion Checklist */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>{t("اكتمال الملف التعريفي")}</CardTitle>
            <span className="tabular-nums text-xs font-semibold text-text">
              {completedCount} / {checklistItems.length}
            </span>
          </div>
          <CardDescription>{t("قائمة إرشادية لمساعدتكِ على تجهيز ملف جذاب وجاهز للزوار.")}</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="divide-y divide-border/60">
            {checklistItems.map((item) => (
              <li
                key={item.label}
                className="flex items-center justify-between gap-3 py-3 text-xs"
              >
                <div className="flex items-center gap-2.5">
                  {item.done ? (
                    <CheckCircle className="h-4 w-4 text-success shrink-0" weight="fill" />
                  ) : (
                    <Circle className="h-4 w-4 text-text-muted/40 shrink-0" weight="regular" />
                  )}
                  <span className={item.done ? "text-text" : "font-medium text-text-muted"}>
                    {item.label}
                  </span>
                </div>
                {!item.done && (
                  <Button asChild variant="ghost" size="sm">
                    <Link href={item.href} className="inline-flex items-center gap-1 text-accent-text">
                      <span>{t("إكمال")}</span>
                      <ArrowLeft className="ltr:-scale-x-100 h-3 w-3" />
                    </Link>
                  </Button>
                )}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
