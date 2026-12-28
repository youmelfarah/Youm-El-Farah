"use client";

import { categoryName } from "@/i18n/translate";
import { translateDeep } from "@/i18n/translate";
import { useT } from "@/i18n/client";
import * as React from "react";
import { useLocalizedRouter as useRouter } from "@/i18n/client";
import { MagnifyingGlass } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent as SelectContent_SRC,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { WeddingDatePicker } from "@/components/wedding-date/wedding-date-picker";
import { homeContent as homeContent_SRC } from "@/content/home";

export interface HomeSearchCategory {
  id: string;
  slug: string;
  nameAr: string;
}

export interface HomeSearchCardProps {
  categories: HomeSearchCategory[];
  initialWeddingDate?: string | null;
}

export function HomeSearchCard({
  categories,
  initialWeddingDate = null,
}: HomeSearchCardProps) {
  const t = useT();
  const homeContent = translateDeep(homeContent_SRC, t);
  const SelectContent = translateDeep(SelectContent_SRC, t);
  const router = useRouter();
  const [category, setCategory] = React.useState<string>("ALL");
  const [date, setDate] = React.useState<string | null>(initialWeddingDate);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const basePath = category === "ALL" ? "/services" : `/services/${category}`;
    const url = date ? `${basePath}?date=${encodeURIComponent(date)}` : basePath;
    router.push(url);
  };

  const cardContent = homeContent.hero.searchCard;

  return (
    <form
      onSubmit={handleSubmit}
      data-theme="light"
      className="w-full rounded-[8px] bg-surface-raised p-4 shadow-popover text-text sm:p-5"
      aria-label={t("البحث عن خدمات ومقدمي الأفراح")}
    >
      <div className="grid grid-cols-[4fr_5fr] gap-3 sm:grid-cols-12 sm:items-end lg:grid-cols-[4fr_5fr] xl:grid-cols-12">
        {/* Category Select */}
        <div className="flex flex-col gap-1.5 sm:col-span-4 lg:col-span-1 xl:col-span-4 ltr:sm:col-span-6 ltr:lg:col-span-1 ltr:xl:col-span-6">
          <label htmlFor="hero-category-select" className="text-sm font-medium text-text">{t("نوع الخدمة")}</label>
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger
              id="hero-category-select"
              className="h-12 w-full whitespace-nowrap px-2.5 text-sm sm:text-base border-border-strong bg-surface-raised text-text min-h-11"
            >
              <SelectValue placeholder={cardContent.categoryPlaceholder} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">{cardContent.allCategories}</SelectItem>
              {categories.map((c) => (
                <SelectItem key={c.id} value={c.slug}>
                  {categoryName(t, c)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Wedding Date Picker */}
        <div className="flex flex-col gap-1.5 sm:col-span-5 lg:col-span-1 xl:col-span-5 ltr:sm:col-span-6 ltr:lg:col-span-1 ltr:xl:col-span-6">
          <label className="text-sm font-medium text-text">{t("يوم الفرح##date")}</label>
          <WeddingDatePicker
            currentDate={date}
            onSelectDate={(newDate) => setDate(newDate)}
            onClearDate={() => setDate(null)}
            variant="solid"
            dateOnly
            className="w-full justify-between whitespace-nowrap h-12 gap-1.5 px-2.5 text-sm sm:text-base border-border-strong font-normal [&_svg]:shrink-0 min-h-11"
          />
        </div>

        {/* Action Button: English wording is too long for a third column, so it takes its own row */}
        <div className="col-span-2 sm:col-span-3 lg:col-span-2 xl:col-span-3 ltr:sm:col-span-12 ltr:lg:col-span-2 ltr:xl:col-span-12">
          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full h-12 min-h-11 text-base font-semibold gap-2"
          >
            <MagnifyingGlass className="h-4 w-4 shrink-0" weight="bold" />
            <span>{cardContent.submitButton}</span>
          </Button>
        </div>
      </div>
    </form>
  );
}
