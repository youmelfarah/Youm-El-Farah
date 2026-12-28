"use client";

import { useT } from "@/i18n/client";
import * as React from "react";
import Link from "@/i18n/link";
import { useSearchParams } from "next/navigation";
import { useLocalizedPathname as usePathname } from "@/i18n/client";
import { CaretLeft, CaretRight, DotsThree } from "@phosphor-icons/react";
import { cn } from "@/lib/cn";
import { buttonVariants } from "@/components/ui/button";

export const Pagination = ({
  className,
  ...props
}: React.ComponentProps<"nav">) => (
  <nav
    role="navigation"
    aria-label="pagination"
    className={cn("mx-auto flex w-full justify-center", className)}
    {...props}
  />
);
Pagination.displayName = "Pagination";

export const PaginationContent = React.forwardRef<
  HTMLUListElement,
  React.ComponentProps<"ul">
>(({ className, ...props }, ref) => (
  <ul
    ref={ref}
    className={cn("flex flex-row items-center gap-1", className)}
    {...props}
  />
));
PaginationContent.displayName = "PaginationContent";

export const PaginationItem = React.forwardRef<
  HTMLLIElement,
  React.ComponentProps<"li">
>(({ className, ...props }, ref) => (
  <li ref={ref} className={cn("", className)} {...props} />
));
PaginationItem.displayName = "PaginationItem";

export type PaginationLinkProps = {
  isActive?: boolean;
} & (
  | (Omit<React.ComponentProps<typeof Link>, "href"> & { href: string })
  | (React.ComponentProps<"button"> & { href?: undefined })
);

export const PaginationLink = ({
  className,
  isActive,
  children,
  ...props
}: PaginationLinkProps) => {
  const commonClasses = cn(
    buttonVariants({
      variant: isActive ? "primary" : "secondary",
      size: "sm",
    }),
    "min-h-11 min-w-11 rounded-[4px] px-3 font-medium",
    isActive && "pointer-events-none",
    className
  );

  if ("href" in props && typeof props.href === "string") {
    return (
      <Link
        aria-current={isActive ? "page" : undefined}
        className={commonClasses}
        {...(props as React.ComponentProps<typeof Link>)}
      >
        {children}
      </Link>
    );
  }

  return (
    <button
      aria-current={isActive ? "page" : undefined}
      className={commonClasses}
      {...(props as React.ComponentProps<"button">)}
    >
      {children}
    </button>
  );
};
PaginationLink.displayName = "PaginationLink";

export const PaginationPrevious = ({
  className,
  ...props
}: PaginationLinkProps) => {
  const t = useT();
  return (
  <PaginationLink
    aria-label={t("الانتقال إلى الصفحة السابقة")}
    className={cn("gap-1.5 px-3", className)}
    {...props}
  >
    <CaretRight className="ltr:-scale-x-100 h-4 w-4" weight="bold" />
    <span className="hidden sm:inline">{t("السابق")}</span>
  </PaginationLink>
);
};
PaginationPrevious.displayName = "PaginationPrevious";

export const PaginationNext = ({
  className,
  ...props
}: PaginationLinkProps) => {
  const t = useT();
  return (
  <PaginationLink
    aria-label={t("الانتقال إلى الصفحة التالية")}
    className={cn("gap-1.5 px-3", className)}
    {...props}
  >
    <span className="hidden sm:inline">{t("التالي")}</span>
    <CaretLeft className="ltr:-scale-x-100 h-4 w-4" weight="bold" />
  </PaginationLink>
);
};
PaginationNext.displayName = "PaginationNext";

export const PaginationEllipsis = ({
  className,
  ...props
}: React.ComponentProps<"span">) => {
  const t = useT();
  return (
  <span
    aria-hidden
    className={cn("flex h-11 w-11 items-center justify-center text-text-muted", className)}
    {...props}
  >
    <DotsThree className="h-5 w-5" weight="bold" />
    <span className="sr-only">{t("صفحات إضافية")}</span>
  </span>
);
};
PaginationEllipsis.displayName = "PaginationEllipsis";

/**
 * DataPagination: Connected pagination bar for data tables (with total count & URL search params).
 * Formatted with Western digits (0-9) and 44px touch targets.
 */
export interface DataPaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  className?: string;
}

export function DataPagination({
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  className,
}: DataPaginationProps) {
  const t = useT();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  if (totalPages <= 1) {
    return (
      <div className={cn("flex items-center justify-between border-t border-border bg-surface-raised px-4 py-3 text-xs text-text-muted", className)}>
        <span>{t("إجمالي النتائج:")}{" "}<strong className="tabular-nums text-text">{totalItems}</strong></span>
      </div>
    );
  }

  function createPageURL(page: number) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(page));
    return `${pathname}?${params.toString()}`;
  }

  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalItems);

  return (
    <div className={cn("flex flex-wrap items-center justify-between gap-3 border-t border-border bg-surface-raised px-4 py-3 text-xs text-text-muted", className)}>
      <div className="tabular-nums">{t("عرض {0} إلى {1} من أصل {2} نتيجة", startItem, endItem, totalItems)}</div>
      <div className="flex items-center gap-2">
        {currentPage > 1 ? (
          <Link
            href={createPageURL(currentPage - 1)}
            className="inline-flex min-h-11 items-center justify-center rounded-[4px] border border-border bg-surface-raised px-3.5 py-1.5 font-medium text-text transition hover:bg-surface-muted"
          >{t("السابق")}</Link>
        ) : (
          <span className="inline-flex min-h-11 cursor-not-allowed items-center justify-center rounded-[4px] border border-border bg-surface-muted px-3.5 py-1.5 opacity-50">{t("السابق")}</span>
        )}

        <span className="px-2 font-medium tabular-nums text-text">{t("صفحة {0} من {1}", currentPage, totalPages)}</span>

        {currentPage < totalPages ? (
          <Link
            href={createPageURL(currentPage + 1)}
            className="inline-flex min-h-11 items-center justify-center rounded-[4px] border border-border bg-surface-raised px-3.5 py-1.5 font-medium text-text transition hover:bg-surface-muted"
          >{t("التالي")}</Link>
        ) : (
          <span className="inline-flex min-h-11 cursor-not-allowed items-center justify-center rounded-[4px] border border-border bg-surface-muted px-3.5 py-1.5 opacity-50">{t("التالي")}</span>
        )}
      </div>
    </div>
  );
}

// Backward-compatible alias
export const AdminPagination = DataPagination;
