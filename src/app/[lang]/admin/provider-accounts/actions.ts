"use server";

import { getRequestT } from "@/i18n/request";
import { z } from "zod";
import { revalidateLocalizedPath } from "@/i18n/revalidate";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { headers } from "next/headers";
import { requireRoleAction, setUserActiveStatus } from "@/lib/auth-helpers";
import { logAuditEntry } from "@/lib/audit";
import { deleteUserRecordsInTx } from "@/lib/account-deletion";
import { destroyCloudinaryImages } from "@/lib/cloudinary";
import { recomputeProviderRatingAggregates } from "@/lib/review-aggregates";
import { revalidateProvider } from "@/lib/revalidate";
import { randomBytes } from "crypto";

const createProviderSchema = z.object({
  name: z.string().trim().min(2, "الاسم يجب أن يكون حرفين على الأقل").max(100),
  email: z.string().trim().email("بريد إلكتروني غير صالح"),
  password: z
    .string()
    .min(8, "كلمة المرور يجب أن تكون 8 أحرف على الأقل")
    .max(128, "كلمة المرور طويلة جداً"),
});

const userIdSchema = z.object({
  userId: z.string().trim().min(1, "معرف المستخدم غير صالح"),
});

const deleteProviderSchema = z.object({
  userId: z.string().trim().min(1, "معرف المستخدم غير صالح"),
  confirmEmail: z
    .string()
    .trim()
    .min(1, "يرجى كتابة البريد الإلكتروني للتأكيد"),
});

class DeleteBlockedError extends Error {}

export async function createProviderAction(input: {
  name: string;
  email: string;
  password: string;
}): Promise<{ error?: string; temporaryPassword?: string }> {
  const t = await getRequestT();
  let session;
  try {
    session = await requireRoleAction("ADMIN");
  } catch {
    return { error: t("ليس لديك صلاحية للوصول") };
  }

  const parsed = createProviderSchema.safeParse(input);
  if (!parsed.success) {
    return { error: t(parsed.error.issues[0]?.message ?? "بيانات غير صالحة") };
  }

  const email = parsed.data.email.toLowerCase();

  // Check if email is already taken
  const existing = await prisma.user.findUnique({
    where: { email },
  });
  if (existing) {
    return { error: t("البريد الإلكتروني مستخدم بالفعل") };
  }

  try {
    // Use Better Auth's createUser API to ensure password hashing is compatible.
    // Database hooks enforce that admin-created accounts can only ever be PROVIDER.
    await auth.api.createUser({
      headers: await headers(),
      body: {
        email,
        password: parsed.data.password,
        name: parsed.data.name,
        role: "PROVIDER",
        data: {
          mustChangePassword: true,
          isActive: true,
          emailVerified: true,
        },
      },
    });

    // Ensure non-input additionalFields and audit log are persisted in one transaction
    await prisma.$transaction(async (tx) => {
      const u = await tx.user.update({
        where: { email },
        data: {
          role: "PROVIDER",
          mustChangePassword: true,
          emailVerified: true,
          isActive: true,
          banned: false,
          banReason: null,
          banExpires: null,
        },
      });

      await tx.auditLog.create({
        data: {
          adminId: session.user.id,
          action: "account.create",
          entityType: "User",
          entityId: u.id,
          details: {
            name: u.name,
            email: u.email,
            role: "PROVIDER",
          },
        },
      });
    });

    return { temporaryPassword: parsed.data.password };
  } catch (e) {
    const message = e instanceof Error ? e.message : "";
    if (message.includes("duplicate") || message.includes("unique")) {
      return { error: t("البريد الإلكتروني مستخدم بالفعل") };
    }
    return { error: t("حدث خطأ أثناء إنشاء الحساب") };
  }
}

export async function resetProviderPasswordAction(input: {
  userId: string;
}): Promise<{ error?: string; temporaryPassword?: string }> {
  const t = await getRequestT();
  let session;
  try {
    session = await requireRoleAction("ADMIN");
  } catch {
    return { error: t("ليس لديك صلاحية للوصول") };
  }

  const parsed = userIdSchema.safeParse(input);
  if (!parsed.success) {
    return { error: t("بيانات غير صالحة") };
  }

  const user = await prisma.user.findUnique({
    where: { id: parsed.data.userId },
    select: { role: true, email: true },
  });

  if (!user || user.role !== "PROVIDER") {
    return { error: t("الحساب غير موجود") };
  }

  const tempPassword = generateStrongPassword();
  const requestHeaders = await headers();

  try {
    await auth.api.setUserPassword({
      headers: requestHeaders,
      body: {
        userId: parsed.data.userId,
        newPassword: tempPassword,
      },
    });

    await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: parsed.data.userId },
        data: { mustChangePassword: true },
      });

      const provider = await tx.provider.findUnique({
        where: { userId: parsed.data.userId },
        select: { id: true },
      });

      await tx.auditLog.create({
        data: {
          adminId: session.user.id,
          action: "account.reset_password",
          entityType: "User",
          entityId: parsed.data.userId,
          providerId: provider?.id ?? null,
          details: {
            email: user.email,
          },
        },
      });
    });

    await auth.api.revokeUserSessions({
      headers: requestHeaders,
      body: { userId: parsed.data.userId },
    });

    return { temporaryPassword: tempPassword };
  } catch {
    return { error: t("حدث خطأ أثناء إعادة تعيين كلمة المرور") };
  }
}

export async function toggleProviderActiveAction(input: {
  userId: string;
}): Promise<{ error?: string; isActive?: boolean }> {
  const t = await getRequestT();
  let session;
  try {
    session = await requireRoleAction("ADMIN");
  } catch {
    return { error: t("ليس لديك صلاحية للوصول") };
  }

  const parsed = userIdSchema.safeParse(input);
  if (!parsed.success) {
    return { error: t("بيانات غير صالحة") };
  }

  if (parsed.data.userId === session.user.id) {
    return { error: t("لا يمكنك تعطيل حسابك الخاص") };
  }

  const user = await prisma.user.findUnique({
    where: { id: parsed.data.userId },
    select: { role: true, isActive: true, email: true },
  });

  if (!user || user.role !== "PROVIDER") {
    return { error: t("الحساب غير موجود") };
  }

  const newIsActive = !user.isActive;

  await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: parsed.data.userId },
      data: {
        isActive: newIsActive,
        banned: !newIsActive,
        banReason: newIsActive ? null : "Account deactivated by admin",
        banExpires: null,
      },
    });

    if (!newIsActive) {
      await tx.session.deleteMany({
        where: { userId: parsed.data.userId },
      });
    }

    const provider = await tx.provider.findUnique({
      where: { userId: parsed.data.userId },
      select: { id: true },
    });

    await tx.auditLog.create({
      data: {
        adminId: session.user.id,
        action: "account.toggle_active",
        entityType: "User",
        entityId: parsed.data.userId,
        providerId: provider?.id ?? null,
        details: {
          email: user.email,
          before: { isActive: user.isActive },
          after: { isActive: newIsActive },
        },
      },
    });
  });

  return { isActive: newIsActive };
}

export async function listProvidersAction(): Promise<{
  providers: {
    id: string;
    name: string;
    email: string;
    isActive: boolean;
    mustChangePassword: boolean;
    createdAt: string;
    hasSubscriptions: boolean;
  }[];
}> {
  try {
    await requireRoleAction("ADMIN");
  } catch {
    return { providers: [] };
  }

  const providers = await prisma.user.findMany({
    where: { role: "PROVIDER" },
    select: {
      id: true,
      name: true,
      email: true,
      isActive: true,
      mustChangePassword: true,
      createdAt: true,
      provider: {
        select: {
          subscriptions: {
            select: { id: true },
            take: 1,
          },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return {
    providers: providers.map((p) => ({
      id: p.id,
      name: p.name,
      email: p.email,
      isActive: p.isActive,
      mustChangePassword: p.mustChangePassword,
      createdAt: p.createdAt.toISOString(),
      hasSubscriptions: (p.provider?.subscriptions.length ?? 0) > 0,
    })),
  };
}

export async function deleteProviderAccountAction(input: {
  userId: string;
  confirmEmail: string;
}): Promise<{ ok?: boolean; error?: string }> {
  const t = await getRequestT();
  let session;
  try {
    session = await requireRoleAction("ADMIN");
  } catch {
    return { error: t("ليس لديك صلاحية للوصول") };
  }

  const parsed = deleteProviderSchema.safeParse(input);
  if (!parsed.success) {
    return { error: t(parsed.error.issues[0]?.message ?? "بيانات غير صالحة") };
  }

  if (parsed.data.userId === session.user.id) {
    return { error: t("لا يمكنك حذف حسابك الخاص") };
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.findUnique({
        where: { id: parsed.data.userId },
        select: {
          id: true,
          email: true,
          role: true,
          isActive: true,
          provider: {
            select: {
              id: true,
              slug: true,
              logoPublicId: true,
              coverPublicId: true,
              media: {
                select: { cloudinaryPublicId: true },
              },
            },
          },
        },
      });

      if (!user) {
        throw new DeleteBlockedError(t("الحساب غير موجود"));
      }

      if (user.role !== "PROVIDER") {
        throw new DeleteBlockedError(t("يمكن حذف حسابات مقدمي الخدمة فقط"));
      }

      if (user.isActive) {
        throw new DeleteBlockedError(t("يجب تعطيل الحساب أولاً قبل حذفه"));
      }

      if (parsed.data.confirmEmail.trim() !== user.email) {
        throw new DeleteBlockedError(
          t("البريد الإلكتروني المدخل غير مطابق لبريد الحساب")
        );
      }

      const provider = user.provider;
      const cloudinaryPublicIds: (string | null | undefined)[] = [];

      if (provider) {
        const subscriptionCount = await tx.subscription.count({
          where: { providerId: provider.id },
        });
        if (subscriptionCount > 0) {
          throw new DeleteBlockedError(
            t("له سجل اشتراكات — استخدم التعطيل بدل الحذف")
          );
        }

        cloudinaryPublicIds.push(
          provider.logoPublicId,
          provider.coverPublicId,
          ...provider.media.map((m) => m.cloudinaryPublicId)
        );
      }

      const affectedReviews = await tx.review.findMany({
        where: {
          userId: user.id,
          status: "APPROVED",
          ...(provider ? { providerId: { not: provider.id } } : {}),
        },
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

      if (provider) {
        await tx.reviewReport.deleteMany({
          where: { review: { providerId: provider.id } },
        });
        await tx.review.deleteMany({ where: { providerId: provider.id } });
        await tx.lead.deleteMany({ where: { providerId: provider.id } });
        await tx.offer.deleteMany({ where: { providerId: provider.id } });
        await tx.media.deleteMany({ where: { providerId: provider.id } });
        await tx.providerDailyStat.deleteMany({
          where: { providerId: provider.id },
        });
        await tx.blockedDate.deleteMany({ where: { providerId: provider.id } });
        await tx.favorite.deleteMany({ where: { providerId: provider.id } });
        await tx.providerCategory.deleteMany({
          where: { providerId: provider.id },
        });
        await tx.auditLog.updateMany({
          where: { providerId: provider.id },
          data: { providerId: null },
        });
        await tx.provider.delete({ where: { id: provider.id } });
      }

      await deleteUserRecordsInTx(tx, user.id);

      for (const [otherProviderId] of affectedProviders) {
        await recomputeProviderRatingAggregates(tx, otherProviderId);
      }

      await logAuditEntry(tx, {
        adminId: session.user.id,
        action: "account.delete",
        entityType: "User",
        entityId: user.id,
        providerId: null,
        details: {
          email: user.email,
        },
      });

      return {
        providerId: provider?.id ?? null,
        providerSlug: provider?.slug ?? null,
        cloudinaryPublicIds,
        affectedProviders,
      };
    });

    if (result.cloudinaryPublicIds.length > 0) {
      await destroyCloudinaryImages(result.cloudinaryPublicIds).catch((err) => {
        console.error("[Cloudinary cleanup error]", err);
      });
    }

    revalidateLocalizedPath("/admin/provider-accounts");
    revalidateLocalizedPath("/admin/providers");
    if (result.providerSlug && result.providerId) {
      revalidateProvider(result.providerSlug, result.providerId);
    }
    for (const [otherProviderId, slug] of result.affectedProviders) {
      revalidateProvider(slug, otherProviderId);
    }

    return { ok: true };
  } catch (err) {
    if (err instanceof DeleteBlockedError) {
      return { error: t(err.message) };
    }
    console.error("[deleteProviderAccountAction error]", err);
    return { error: t("حدث خطأ أثناء حذف الحساب") };
  }
}

function generateStrongPassword(length: number = 16): string {
  const chars =
    "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*";
  const bytes = randomBytes(length);
  let password = "";
  for (let i = 0; i < length; i++) {
    password += chars[bytes[i] % chars.length];
  }
  return password;
}
