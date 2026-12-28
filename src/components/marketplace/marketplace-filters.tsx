"use client";

import { translateDeep } from "@/i18n/translate";
import { useT } from "@/i18n/client";
import * as React from "react";
import { useLocalizedRouter as useRouter } from "@/i18n/client";
import { useLocalizedPathname as usePathname } from "@/i18n/client";
import { MagnifyingGlass, SlidersHorizontal } from "@phosphor-icons/react";
import { DISTRICT_OPTIONS as DISTRICT_OPTIONS_SRC } from "@/lib/districts";
import { providerCountText } from "@/lib/provider-count";
import { clearWeddingDate } from "@/lib/wedding-date";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent as SelectContent_SRC,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent as SheetContent_SRC,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { WeddingDatePicker } from "@/components/wedding-date/wedding-date-picker";
import type { ValidatedListingParams } from "@/lib/marketplace-query";

export interface MarketplaceFiltersProps {
  initialParams: ValidatedListingParams;
  totalCount: number;
  cookieDate?: string | null;
  children?: React.ReactNode;
}

type Sort = NonNullable<ValidatedListingParams["sort"]>;

const SORT_OPTIONS_SRC: { value: Sort; label: string }[] = [
  { value: "rating", label: "الأعلى تقييماً" },
  { value: "newest", label: "الأحدث" },
  { value: "price_asc", label: "السعر من الأقل" },
  { value: "price_desc", label: "السعر من الأعلى" },
];

interface FilterValues {
  q: string;
  district: string;
  minPrice: string;
  maxPrice: string;
  date: string | null;
  sort: Sort;
}

function toValues(params: ValidatedListingParams, cookieDate?: string | null): FilterValues {
  return {
    q: params.q ?? "",
    district: params.district ?? "ALL",
    minPrice: params.minPrice !== undefined ? String(params.minPrice) : "",
    maxPrice: params.maxPrice !== undefined ? String(params.maxPrice) : "",
    date: params.date ?? cookieDate ?? null,
    sort: params.sort ?? "rating",
  };
}

const FIELD = "h-12 text-base";
const LABEL = "text-sm font-medium text-text";

export function MarketplaceFilters({
  initialParams,
  totalCount,
  cookieDate,
  children,
}: MarketplaceFiltersProps) {
  const t = useT();
  const SelectContent = translateDeep(SelectContent_SRC, t);
  const DISTRICT_OPTIONS = translateDeep(DISTRICT_OPTIONS_SRC, t);
  const SheetContent = translateDeep(SheetContent_SRC, t);
  const SORT_OPTIONS = translateDeep(SORT_OPTIONS_SRC, t);
  const router = useRouter();
  const pathname = usePathname();
  const [sheetOpen, setSheetOpen] = React.useState(false);
  const [values, setValues] = React.useState(() => toValues(initialParams, cookieDate));

  // Follow the URL on back/forward and after each search
  React.useEffect(() => {
    setValues(toValues(initialParams, cookieDate));
  }, [initialParams, cookieDate]);

  const applied = toValues(initialParams, cookieDate);
  const activeCount = [
    applied.q,
    applied.district !== "ALL",
    applied.minPrice || applied.maxPrice,
    applied.date,
  ].filter(Boolean).length;

  const update = (patch: Partial<FilterValues>) => setValues((v) => ({ ...v, ...patch }));

  /** Changing any filter goes back to page 1 */
  const apply = (patch: Partial<FilterValues> = {}) => {
    const next = { ...values, ...patch };
    setValues(next);

    const sp = new URLSearchParams();
    if (next.q.trim()) sp.set("q", next.q.trim());
    if (next.district !== "ALL") sp.set("district", next.district);
    if (next.minPrice.trim()) sp.set("minPrice", next.minPrice.trim());
    if (next.maxPrice.trim()) sp.set("maxPrice", next.maxPrice.trim());
    if (next.date) sp.set("date", next.date);
    if (next.sort !== "rating") sp.set("sort", next.sort);

    const qs = sp.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    setSheetOpen(false);
  };

  // The date is also saved in a cookie; leaving it there would keep filtering
  const reset = async () => {
    setSheetOpen(false);
    if (applied.date) await clearWeddingDate();
    router.push(pathname, { scroll: false });
    router.refresh();
  };

  const renderForm = (id: string, layout: string) => (
    <form
      role="search"
      aria-label={t("فلترة مقدمين الخدمة")}
      onSubmit={(e) => {
        e.preventDefault();
        apply();
      }}
      className={layout}
    >
      <div className="flex min-w-0 flex-col gap-1.5">
        <label htmlFor={`${id}-q`} className={LABEL}>{t("الاسم")}</label>
        <Input
          id={`${id}-q`}
          type="search"
          value={values.q}
          onChange={(e) => update({ q: e.target.value })}
          placeholder={t("اسم القاعة أو المصور")}
          className={cn(FIELD, "placeholder:text-text-muted")}
        />
      </div>

      <div className="flex min-w-0 flex-col gap-1.5">
        <label htmlFor={`${id}-district`} className={LABEL}>{t("المركز")}</label>
        <Select value={values.district} onValueChange={(district) => apply({ district })}>
          <SelectTrigger id={`${id}-district`} className={cn(FIELD, "whitespace-nowrap")}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">{t("كل المراكز")}</SelectItem>
            {DISTRICT_OPTIONS.map((d) => (
              <SelectItem key={d.value} value={d.value}>
                {d.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex min-w-0 flex-col gap-1.5 [&>div]:w-full">
        <span className={LABEL}>{t("يوم الفرح##date")}</span>
        <WeddingDatePicker
          currentDate={values.date}
          onSelectDate={(date) => apply({ date })}
          onClearDate={() => apply({ date: null })}
          dateOnly
          className="h-12 w-full justify-between whitespace-nowrap border-border bg-surface-raised px-3 hover:border-border-strong text-base [&_svg]:shrink-0"
        />
      </div>

      <fieldset className="flex min-w-0 flex-col gap-1.5">
        <legend className={cn(LABEL, "mb-1.5")}>{t("السعر بالجنيه")}</legend>
        <div className="grid grid-cols-2 gap-2">
          <Input
            type="number"
            inputMode="numeric"
            min={0}
            max={1000000}
            aria-label={t("أقل سعر")}
            placeholder={t("من")}
            value={values.minPrice}
            onChange={(e) => update({ minPrice: e.target.value })}
            className={cn(FIELD, "placeholder:text-text-muted")}
          />
          <Input
            type="number"
            inputMode="numeric"
            min={0}
            max={1000000}
            aria-label={t("أعلى سعر")}
            placeholder={t("لحد")}
            value={values.maxPrice}
            onChange={(e) => update({ maxPrice: e.target.value })}
            className={cn(FIELD, "placeholder:text-text-muted")}
          />
        </div>
      </fieldset>

      <Button type="submit" size="lg" className="h-12 min-h-12 gap-2 text-base font-semibold">
        <MagnifyingGlass className="h-4 w-4 shrink-0" weight="bold" aria-hidden="true" />{t("شوفي النتايج")}</Button>
    </form>
  );

  const resetButton = activeCount > 0 && (
    <button
      type="button"
      onClick={reset}
      className="inline-flex min-h-11 items-center text-primary underline underline-offset-8 hover:text-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >{t("امسحي الفلاتر")}</button>
  );

  return (
    <>
      <div className="mt-6 hidden rounded-[4px] bg-surface-muted p-5 lg:block">
        {renderForm(
          "bar",
          // Row 1: name, district, date. Row 2: price range, submit
          "grid grid-cols-3 items-end gap-x-3 gap-y-4 [&>fieldset]:col-span-2"
        )}
      </div>

      {/* Below lg the wrapper dissolves so the controls can stick for the whole list */}
      <div className="contents lg:my-7 lg:flex lg:items-center lg:justify-between">
        <div className="mt-4 flex flex-wrap items-center gap-x-6 lg:mt-0">
          <p aria-live="polite" className="text-lg font-semibold">
            {totalCount === 0 ? t("مفيش نتايج") : providerCountText(totalCount, t)}
          </p>
          <div className="hidden lg:block">{resetButton}</div>
        </div>

        <div className="sticky top-16 z-30 -mx-5 mb-4 flex items-center gap-2 bg-surface px-5 py-2 sm:-mx-8 sm:px-8 lg:static lg:m-0 lg:p-0">
          <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" className="h-12 flex-1 gap-2 text-base sm:flex-none lg:hidden">
                <SlidersHorizontal className="h-5 w-5" weight="light" aria-hidden="true" />
                {activeCount > 0 ? t("الفلاتر ({0})", activeCount) : t("الفلاتر")}
              </Button>
            </SheetTrigger>
            <SheetContent side="bottom" onOpenAutoFocus={(e) => e.preventDefault()} className="max-h-[90vh] overflow-y-auto rounded-t-[8px] p-5">
              <SheetHeader className="pb-2">
                <SheetTitle className="text-xl font-bold text-text">{t("الفلاتر")}</SheetTitle>
              </SheetHeader>
              {renderForm("sheet", "flex flex-col gap-5 py-3")}
              {resetButton}
            </SheetContent>
          </Sheet>

          {totalCount > 1 && (
          <Select value={values.sort} onValueChange={(sort) => apply({ sort: sort as Sort })}>
            <SelectTrigger
              aria-label={t("الترتيب")}
              className="h-12 flex-1 whitespace-nowrap text-base sm:w-[190px] sm:flex-none"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="end">
              {SORT_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          )}
        </div>
      </div>

      {children}
    </>
  );
}
