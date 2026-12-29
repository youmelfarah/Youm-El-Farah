"use client";

import { categoryName } from "@/i18n/translate";
import { useT } from "@/i18n/client";
import Link from "@/i18n/link";
import { Flower, SquaresFour } from "@phosphor-icons/react/dist/ssr";
import { CATEGORY_ICONS } from "@/components/marketplace/category-icons";
import { cn } from "@/lib/cn";

export interface CategoryNavItem {
  id: string;
  slug: string;
  nameAr: string;
  count: number;
}

export interface CategoryNavProps {
  categories: CategoryNavItem[];
  activeCategorySlug?: string;
  searchParams?: Record<string, string | string[] | undefined>;
}

/** Every category at once, as a ruled index: nothing hides in a menu or off the side of the screen */
export function CategoryNav({ categories, activeCategorySlug, searchParams = {} }: CategoryNavProps) {
  const t = useT();

  const sp = new URLSearchParams();
  for (const [key, value] of Object.entries(searchParams)) {
    if (typeof value === "string" && value && key !== "page") sp.set(key, value);
  }
  const query = sp.size > 0 ? `?${sp}` : "";

  const items = [
    { id: "all", href: `/services${query}`, label: t("الكل"), Drawing: SquaresFour, count: 0, empty: false, active: !activeCategorySlug },
    ...categories.map((c) => ({
      id: c.id,
      href: `/services/${c.slug}${query}`,
      label: categoryName(t, c),
      Drawing: CATEGORY_ICONS[c.slug] ?? Flower,
      count: c.count,
      empty: c.count === 0,
      active: c.slug === activeCategorySlug,
    })),
  ];

  return (
    <nav aria-label={t("أقسام الخدمات")} className="-mx-5 sm:mx-0">
      {/* The 1px gaps over the border colour draw the rules; cells grow so a short last row still closes the frame */}
      <ul className="flex list-none flex-wrap gap-px border-y border-border bg-border sm:overflow-hidden sm:rounded-lg sm:border-x">
        {items.map(({ id, href, label, Drawing, count, empty, active }) => (
          <li key={id} className="flex min-w-0 grow basis-[calc(25%-1px)] lg:basis-[calc(12.5%-1px)]">
            <Link
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "group relative flex min-h-[4.75rem] w-full flex-col items-center gap-1.5 px-px pb-2 pt-3 max-[359px]:px-0 sm:min-h-[5.5rem] sm:gap-2 sm:pb-3 sm:pt-4 text-center transition-colors duration-300 focus-visible:z-10 focus-visible:outline-2 focus-visible:-outline-offset-4 lg:min-h-[6.75rem] lg:gap-2.5 lg:pt-5",
                active
                  ? "bg-primary text-on-primary focus-visible:outline-on-primary"
                  : "bg-surface-raised hover:bg-tint-petal focus-visible:outline-ring"
              )}
            >
              <Drawing
                weight="light"
                aria-hidden="true"
                className={cn(
                  "h-[1.625rem] w-[1.625rem] shrink-0 sm:h-7 sm:w-7 transition-transform duration-300 motion-safe:group-hover:-translate-y-0.5 lg:h-8 lg:w-8",
                  !active && (empty ? "text-text-muted" : "text-primary")
                )}
              />
              <span
                className={cn(
                  "max-w-full hyphens-auto break-words text-xs font-semibold leading-tight max-[359px]:text-[0.6875rem] sm:leading-snug lg:text-sm",
                  !active && (empty ? "text-text-muted" : "text-text")
                )}
              >
                {label}
              </span>
              {count > 0 && (
                <span
                  className={cn(
                    "absolute end-1.5 top-1 text-xs tabular-nums lg:end-2.5 lg:top-2",
                    !active && "text-text-muted"
                  )}
                >
                  {count}
                </span>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
