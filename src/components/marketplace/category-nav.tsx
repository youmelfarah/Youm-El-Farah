"use client";

import * as React from "react";
import Link from "next/link";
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

/** Every category in view on desktop; one swipeable line on smaller screens */
export function CategoryNav({ categories, activeCategorySlug, searchParams = {} }: CategoryNavProps) {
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

  const items = [
    { id: "all", href: `/services${query}`, label: "الكل", count: null, active: !activeCategorySlug },
    ...categories.map((c) => ({
      id: c.id,
      href: `/services/${c.slug}${query}`,
      label: c.nameAr,
      count: c.count,
      active: c.slug === activeCategorySlug,
    })),
  ];

  return (
    <nav aria-label="أقسام الخدمات">
      <ul
        ref={stripRef}
        className="-mx-5 flex list-none gap-x-7 overflow-x-auto px-5 py-1 [scrollbar-width:none] sm:-mx-8 sm:px-8 lg:mx-0 lg:flex-wrap lg:gap-x-9 lg:gap-y-1 lg:overflow-visible lg:px-0 [&::-webkit-scrollbar]:hidden"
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
                  "font-display text-xl font-semibold underline-offset-8",
                  item.active && "underline decoration-primary decoration-2"
                )}
              >{item.label}</span>
              {item.count ? <span className="text-sm tabular-nums text-text-muted">{item.count}</span> : null}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
