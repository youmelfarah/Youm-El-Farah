"use client";

import { useT } from "@/i18n/client";
import { translateDeep } from "@/i18n/translate";
import * as React from "react";
import { Eye, WhatsappLogo, PhoneCall, TrendUp } from "@phosphor-icons/react/dist/ssr";
import { Card, CardHeader, CardTitle, CardDescription, CardContent as CardContent_SRC } from "@/components/ui/card";
import type { ProviderStatsSummary } from "@/lib/provider-stats";

export interface ProviderStatsCardProps {
  stats: ProviderStatsSummary;
  providerName?: string;
  showCopyReport?: boolean;
}

export function ProviderStatsCard({
  stats,
  providerName,
  showCopyReport = false,
}: ProviderStatsCardProps) {
  const t = useT();
  const CardContent = translateDeep(CardContent_SRC, t);
  const { last30Days, thisMonth, lastMonth } = stats;

  const maxViews = Math.max(1, thisMonth.views, lastMonth.views);
  const maxWhatsapp = Math.max(1, thisMonth.whatsappClicks, lastMonth.whatsappClicks);
  const maxCalls = Math.max(1, thisMonth.callClicks, lastMonth.callClicks);

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle>{t("إحصائيات وتفاعل الزوار")}</CardTitle>
            <CardDescription>{t("ملخص الزيارات ونقرات التواصل لملفك التعريفي خلال آخر 30 يوماً")}</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Key Metrics Grid */}
        <div className="grid grid-cols-3 gap-2 sm:gap-4">
          {/* Views */}
          <div className="rounded-[4px] border border-border bg-surface-raised p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs text-text-muted">{t("زيارات الملف")}</span>
              <Eye className="hidden h-4 w-4 text-accent-text sm:block" weight="light" />
            </div>
            <p className="mt-2 tabular-nums text-2xl font-bold text-text">
              {last30Days.views}
            </p>
            <span className="hidden text-xs text-text-muted sm:inline">{t("خلال آخر 30 يوماً")}</span>
          </div>

          {/* WhatsApp */}
          <div className="rounded-[4px] border border-border bg-surface-raised p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs text-text-muted">{t("نقرات واتساب")}</span>
              <WhatsappLogo className="hidden h-4 w-4 text-success sm:block" weight="fill" />
            </div>
            <p className="mt-2 tabular-nums text-2xl font-bold text-text">
              {last30Days.whatsappClicks}
            </p>
            <span className="hidden text-xs text-text-muted sm:inline">{t("طلب تواصل عبر واتساب")}</span>
          </div>

          {/* Calls */}
          <div className="rounded-[4px] border border-border bg-surface-raised p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs text-text-muted">{t("نقرات الاتصال")}</span>
              <PhoneCall className="hidden h-4 w-4 text-accent-text sm:block" weight="regular" />
            </div>
            <p className="mt-2 tabular-nums text-2xl font-bold text-text">
              {last30Days.callClicks}
            </p>
            <span className="hidden text-xs text-text-muted sm:inline">{t("مكالمات هاتفية مباشرة")}</span>
          </div>
        </div>

        {/* CSS Bars Comparison: This Month vs Last Month */}
        <div className="rounded-[4px] border border-border bg-surface-muted/50 p-4 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-border/60">
            <h4 className="font-semibold text-xs text-text flex items-center gap-1.5">
              <TrendUp className="h-4 w-4 text-accent-text" />
              <span>{t("مقارنة الأداء: هذا الشهر مقابل الشهر السابق")}</span>
            </h4>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1 text-text">
                <span className="h-2 w-2 rounded-full bg-text" />{t("هذا الشهر")}</span>
              <span className="flex items-center gap-1 text-text-muted">
                <span className="h-2 w-2 rounded-full bg-border-strong" />{t("الشهر السابق")}</span>
            </div>
          </div>

          <div className="space-y-4 text-xs">
            {/* Views bar */}
            <div>
              <div className="flex justify-between mb-1 text-xs">
                <span className="text-text font-medium">{t("زيارات الملف")}</span>
                <span className="tabular-nums text-text">{t("{0} (هذا الشهر) / {1} (السابق)", thisMonth.views, lastMonth.views)}</span>
              </div>
              <div className="flex h-2.5 w-full overflow-hidden rounded-[2px] bg-surface gap-1">
                <div
                  className="bg-text h-full transition-all duration-300 rounded-[2px]"
                  style={{ width: `${Math.round((thisMonth.views / maxViews) * 100)}%` }}
                />
                <div
                  className="bg-border-strong h-full transition-all duration-300 rounded-[2px]"
                  style={{ width: `${Math.round((lastMonth.views / maxViews) * 100)}%` }}
                />
              </div>
            </div>

            {/* WhatsApp bar */}
            <div>
              <div className="flex justify-between mb-1 text-xs">
                <span className="text-text font-medium">{t("نقرات واتساب")}</span>
                <span className="tabular-nums text-text">{t("{0} (هذا الشهر) / {1} (السابق)", thisMonth.whatsappClicks, lastMonth.whatsappClicks)}</span>
              </div>
              <div className="flex h-2.5 w-full overflow-hidden rounded-[2px] bg-surface gap-1">
                <div
                  className="bg-success h-full transition-all duration-300 rounded-[2px]"
                  style={{ width: `${Math.round((thisMonth.whatsappClicks / maxWhatsapp) * 100)}%` }}
                />
                <div
                  className="bg-border-strong h-full transition-all duration-300 rounded-[2px]"
                  style={{ width: `${Math.round((lastMonth.whatsappClicks / maxWhatsapp) * 100)}%` }}
                />
              </div>
            </div>

            {/* Calls bar */}
            <div>
              <div className="flex justify-between mb-1 text-xs">
                <span className="text-text font-medium">{t("نقرات الاتصال")}</span>
                <span className="tabular-nums text-text">{t("{0} (هذا الشهر) / {1} (السابق)", thisMonth.callClicks, lastMonth.callClicks)}</span>
              </div>
              <div className="flex h-2.5 w-full overflow-hidden rounded-[2px] bg-surface gap-1">
                <div
                  className="bg-accent-text h-full transition-all duration-300 rounded-[2px]"
                  style={{ width: `${Math.round((thisMonth.callClicks / maxCalls) * 100)}%` }}
                />
                <div
                  className="bg-border-strong h-full transition-all duration-300 rounded-[2px]"
                  style={{ width: `${Math.round((lastMonth.callClicks / maxCalls) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
