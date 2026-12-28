"use client";

import { useT } from "@/i18n/client";
import * as React from "react";
import Link from "@/i18n/link";
import { Button } from "@/components/ui/button";
import { ClearDateButton } from "@/components/marketplace/clear-date-button";
import { formatArabicDateString } from "@/lib/calendar-dates";

export interface ListingEmptyStateProps {
  /** date: everyone is booked that day; filters: nothing matches; empty: nobody has joined yet */
  reason: "date" | "filters" | "empty";
  activeDate?: string | null;
  resetUrl: string;
}

export function ListingEmptyState({ reason, activeDate, resetUrl }: ListingEmptyStateProps) {
  const t = useT();
  let title: string;
  let text: string;
  let action: React.ReactNode;

  if (reason === "date" && activeDate) {
    title = t("مفيش حد فاضي يوم {0}", formatArabicDateString(activeDate, t));
    text = t("جربي يوم تاني من فوق، أو شوفي كل مقدمين الخدمة من غير تاريخ.");
    action = <ClearDateButton href={resetUrl}>{t("شوفي الكل من غير تاريخ")}</ClearDateButton>;
  } else if (reason === "empty") {
    title = t("لسه محدش انضم للقسم ده");
    text = t("شوفي باقي الأقسام. ولو دي خدمتك، ممكن تكون أول واحد هنا.");
    action = (
      <>
        <Button asChild size="lg">
          <Link href="/services">{t("شوفي كل الخدمات")}</Link>
        </Button>
        <Button asChild size="lg" variant="secondary">
          <Link href="/join">{t("انضم كمقدم خدمة")}</Link>
        </Button>
      </>
    );
  } else {
    title = t("مفيش نتايج بالاختيارات دي");
    text = t("جربي اسم تاني، أو وسّعي السعر أو المركز شوية.");
    action = (
      <Button asChild size="lg">
        <Link href={resetUrl}>{t("امسحي الفلاتر")}</Link>
      </Button>
    );
  }

  return (
    <div className="py-10 lg:py-16">
      <h2 className="max-w-[16em] font-bold">{title}</h2>
      <p className="mt-2 max-w-[32em] text-lg text-text-muted">{text}</p>
      <div className="mt-7 flex flex-wrap gap-3">{action}</div>
    </div>
  );
}
