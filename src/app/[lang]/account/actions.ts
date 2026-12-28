"use server";

import { getRequestT } from "@/i18n/request";
import { randomBytes } from "crypto";
import { revalidateLocalizedPath } from "@/i18n/revalidate";
import { AuthError, requireRoleAction, requireUser } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { deleteUserRecordsInTx } from "@/lib/account-deletion";
import { recomputeProviderRatingAggregates } from "@/lib/review-aggregates";
import { revalidateProvider } from "@/lib/revalidate";

function generateShareToken(): string {
  return randomBytes(18).toString("base64url");
}

export async function createOrRotateFavoritesShareTokenAction(): Promise<{
  ok?: boolean;
  token?: string;
  error?: string;
}> {
  const t = await getRequestT();
  let session;
  try {
    session = await requireRoleAction("VISITOR");
  } catch {
    return { error: t("ميزة مشاركة المفضلة متاحة لحسابات الزائرات فقط") };
  }

  const token = generateShareToken();
  await prisma.user.update({
    where: { id: session.user.id },
    data: { favoritesShareToken: token },
  });

  revalidateLocalizedPath("/account/favorites");
  return { ok: true, token };
}

export async function disableFavoritesShareTokenAction(): Promise<{
  ok?: boolean;
  error?: string;
}> {
  const t = await getRequestT();
  let session;
  try {
    session = await requireRoleAction("VISITOR");
  } catch {
    return { error: t("ميزة مشاركة المفضلة متاحة لحسابات الزائرات فقط") };
  }

  const existing = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { favoritesShareToken: true },
  });

  await prisma.user.update({
    where: { id: session.user.id },
    data: { favoritesShareToken: null },
  });

  if (existing?.favoritesShareToken) {
    revalidateLocalizedPath(`/list/${existing.favoritesShareToken}`);
  }
  revalidateLocalizedPath("/account/favorites");
  return { ok: true };
}

export async function removeFavoriteAction(providerId: string): Promise<{
  ok?: boolean;
  error?: string;
}> {
  const t = await getRequestT();
  let session;
  try {
    session = await requireRoleAction("VISITOR");
  } catch {
    return { error: t("غير مصرح") };
  }

  await prisma.favorite.deleteMany({
    where: {
      userId: session.user.id,
      providerId,
    },
  });

  revalidateLocalizedPath("/account/favorites");
  revalidateLocalizedPath("/account");
  return { ok: true };
}

export async function deleteMyAccountAction(confirmationText: string): Promise<{
  ok?: boolean;
  error?: string;
}> {
  const t = await getRequestT();
  let session;
  try {
    session = await requireUser({ isServerAction: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return { error: t(err.message) };
    }
    return { error: t("يجب تسجيل الدخول") };
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, role: true },
  });

  if (!user) {
    return { error: t("الحساب غير موجود") };
  }

  if (user.role === "ADMIN" || user.role === "PROVIDER") {
    return {
      error:
        t("لا يمكن حذف حسابات مقدمي الخدمة أو الإدارة من هنا. يرجى التواصل مع إدارة المنصة."),
    };
  }

  if (confirmationText.trim() !== "حذف حسابي") {
    return { error: t("يرجى كتابة عبارة «حذف حسابي» بشكل مطابق للتأكيد") };
  }

  // Find providers whose approved review aggregates may change after deletion
  const affectedReviews = await prisma.review.findMany({
    where: { userId: user.id, status: "APPROVED" },
    select: {
      providerId: true,
      provider: { select: { slug: true } },
    },
  });

  const affectedProviders = Array.from(
    new Map(
      affectedReviews.map((r) => [r.providerId, r.provider.slug])
    ).entries()
  );

  try {
    await prisma.$transaction(async (tx) => {
      await deleteUserRecordsInTx(tx, user.id);

      for (const [providerId] of affectedProviders) {
        await recomputeProviderRatingAggregates(tx, providerId);
      }
    });
  } catch {
    return { error: t("تعذر حذف الحساب حالياً. يرجى المحاولة لاحقاً.") };
  }

  for (const [providerId, slug] of affectedProviders) {
    revalidateProvider(slug, providerId);
  }
  revalidateLocalizedPath("/");
  revalidateLocalizedPath("/account");
  return { ok: true };
}
