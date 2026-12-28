"use client";

import { categoryName } from "@/i18n/translate";
import { translateDeep } from "@/i18n/translate";
import { useT } from "@/i18n/client";
import * as React from "react";
import Link from "@/i18n/link";
import { CaretDown } from "@phosphor-icons/react";
import {
  DropdownMenu,
  DropdownMenuContent as DropdownMenuContent_SRC,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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

/** One line of categories that have providers; the empty ones wait in a menu at its end */
export function CategoryNav({ categories, activeCategorySlug, searchParams = {} }: CategoryNavProps) {
  const t = useT();
  const DropdownMenuContent = translateDeep(DropdownMenuContent_SRC, t);
  const stripRef = React.useRef<HTMLUListElement>(null);

  // On phones the current category can sit far along the line: bring it into view
  React.useEffect(() => {
    const strip = stripRef.current;
    const active = strip?.querySelector<HTMLElement>("[aria-current]");
    if (!strip || !active || strip.scrollWidth <= strip.clientWidth) return;
    const s = strip.getBoundingClientRect();
    const a = active.getBoundingClientRect();
    strip.scrollLeft += a.left + a.width / 2 - (s.left + s.width / 2);
  }, [activeCategorySlug]);

  const sp = new URLSearchParams();
  for (const [key, value] of Object.entries(searchParams)) {
    if (typeof value === "string" && value && key !== "page") sp.set(key, value);
  }
  const query = sp.size > 0 ? `?${sp}` : "";

  const isInline = (c: CategoryNavItem) => c.count > 0 || c.slug === activeCategorySlug;
  const more = categories.filter((c) => !isInline(c));

  const items = [
    { id: "all", href: `/services${query}`, label: t("الكل"), count: null, active: !activeCategorySlug },
    ...categories.filter(isInline).map((c) => ({
      id: c.id,
      href: `/services/${c.slug}${query}`,
      label: categoryName(t, c),
      count: c.count,
      active: c.slug === activeCategorySlug,
    })),
  ];

  return (
    <nav aria-label={t("أقسام الخدمات")} className="flex items-center gap-x-5 lg:gap-x-9">
      <ul
        ref={stripRef}
        className="-ms-5 flex min-w-0 list-none gap-x-7 overflow-x-auto py-1 ps-5 [scrollbar-width:none] sm:-ms-8 sm:ps-8 max-lg:[mask-image:linear-gradient(to_right,transparent,black_2rem)] lg:ms-0 lg:gap-x-9 lg:ps-0 [&::-webkit-scrollbar]:hidden"
      >
        {items.map((item) => (
          <li key={item.id} className="shrink-0">
            <Link
              href={item.href}
              aria-current={item.active ? "page" : undefined}
              className={cn(
                "inline-flex min-h-12 items-center gap-2 whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
                item.active
                  ? "text-primary"
                  : "hover:text-primary",
                !item.active && (item.count === 0 ? "text-text-muted" : "text-text")
              )}
            >
              <span
                className={cn(
                  "text-xl font-semibold underline-offset-8",
                  item.active && "underline decoration-primary decoration-2"
                )}
              >{item.label}</span>
              {item.count ? <span className="text-sm tabular-nums text-text-muted">{item.count}</span> : null}
            </Link>
          </li>
        ))}
      </ul>
      {more.length > 0 && (
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger className="group inline-flex min-h-12 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap text-xl font-semibold text-text-muted transition-colors hover:text-primary focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring data-[state=open]:text-primary">{t("المزيد")}<CaretDown
              className="h-4 w-4 transition-transform group-data-[state=open]:rotate-180"
              aria-hidden="true"
            />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="max-h-[min(17rem,var(--radix-dropdown-menu-content-available-height))] min-w-52 overflow-y-auto">
            {more.map((c) => (
              <DropdownMenuItem key={c.id} asChild className="min-h-11 text-base">
                <Link href={`/services/${c.slug}${query}`}>{categoryName(t, c)}</Link>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </nav>
  );
}
