import { getT } from "@/i18n/server";
import { localizedRedirect as redirect } from "@/i18n/request";
import { AuthError, requireRole } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { CategoriesClient } from "./categories-client";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const t = await getT();
  try {
    await requireRole("ADMIN");
  } catch (err) {
    if (err instanceof AuthError && err.code === "FORBIDDEN") {
      return await redirect("/unauthorized");
    }
    return await redirect("/login");
  }

  const categories = await prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    include: {
      _count: {
        select: { providers: true },
      },
    },
  });

  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-4">
        <h1 className="text-2xl font-bold text-text sm:text-3xl">{t("الفئات")}</h1>
        <p className="mt-1 text-xs text-text-muted">{t("إدارة أقسام الأنشطة وترتيب ظهورها وتفعيلها لمقدمي الخدمة والزوار.")}</p>
      </div>

      <CategoriesClient
        categories={categories.map((c) => ({
          id: c.id,
          nameAr: c.nameAr,
          slug: c.slug,
          sortOrder: c.sortOrder,
          isActive: c.isActive,
          providerCount: c._count.providers,
        }))}
      />
    </div>
  );
}
