import { beforeEach, describe, expect, it, vi } from "vitest";

const {
  mockRequireRoleAction,
  mockRevalidatePath,
  mockRevalidateProvider,
  mockRecomputeRatings,
  mockDestroyCloudinaryImage,
  mockTransaction,
  mockTx,
} = vi.hoisted(() => {
  const tx = {
    user: {
      findUnique: vi.fn(),
      delete: vi.fn(),
    },
    subscription: {
      count: vi.fn(),
    },
    review: {
      findMany: vi.fn(),
      deleteMany: vi.fn(),
    },
    reviewReport: {
      deleteMany: vi.fn(),
    },
    lead: {
      deleteMany: vi.fn(),
    },
    offer: {
      deleteMany: vi.fn(),
    },
    media: {
      deleteMany: vi.fn(),
    },
    providerDailyStat: {
      deleteMany: vi.fn(),
    },
    blockedDate: {
      deleteMany: vi.fn(),
    },
    favorite: {
      deleteMany: vi.fn(),
    },
    providerCategory: {
      deleteMany: vi.fn(),
    },
    auditLog: {
      updateMany: vi.fn(),
      create: vi.fn(),
    },
    provider: {
      delete: vi.fn(),
    },
    verification: {
      deleteMany: vi.fn(),
    },
    session: {
      deleteMany: vi.fn(),
    },
    account: {
      deleteMany: vi.fn(),
    },
  };

  return {
    mockRequireRoleAction: vi.fn(),
    mockRevalidatePath: vi.fn(),
    mockRevalidateProvider: vi.fn(),
    mockRecomputeRatings: vi.fn(),
    mockDestroyCloudinaryImage: vi.fn(),
    mockTransaction: vi.fn(
      async (cb: (client: typeof tx) => Promise<unknown>) => cb(tx)
    ),
    mockTx: tx,
  };
});

vi.mock("next/cache", () => ({
  revalidatePath: mockRevalidatePath,
  revalidateTag: vi.fn(),
}));

vi.mock("next/headers", () => ({
  headers: vi.fn(async () => new Headers({ "x-locale": "ar" })),
}));

vi.mock("@/lib/auth", () => ({
  auth: { api: {} },
}));

vi.mock("@/lib/auth-helpers", () => ({
  requireRoleAction: mockRequireRoleAction,
  setUserActiveStatus: vi.fn(),
}));

vi.mock("@/lib/prisma", () => ({
  prisma: {
    $transaction: mockTransaction,
  },
}));

vi.mock("@/lib/review-aggregates", () => ({
  recomputeProviderRatingAggregates: mockRecomputeRatings,
}));

vi.mock("@/lib/revalidate", () => ({
  revalidateProvider: mockRevalidateProvider,
}));

vi.mock("@/lib/cloudinary", async () => {
  const actual = await vi.importActual<typeof import("@/lib/cloudinary")>(
    "@/lib/cloudinary"
  );
  return {
    ...actual,
    destroyCloudinaryImages: vi.fn(
      async (publicIds: readonly (string | null | undefined)[]) => {
        const unique = Array.from(
          new Set(
            publicIds
              .map((id) => id?.trim())
              .filter((id): id is string => Boolean(id))
          )
        );
        const results = await Promise.allSettled(
          unique.map((id) => mockDestroyCloudinaryImage(id))
        );
        const failed: string[] = [];
        results.forEach((res, idx) => {
          if (res.status === "rejected") {
            failed.push(unique[idx]);
            console.error(
              `[Cloudinary cleanup error] Failed to destroy asset ${unique[idx]}:`,
              res.reason
            );
          }
        });
        return { failed };
      }
    ),
  };
});

import { deleteProviderAccountAction } from "@/app/[lang]/admin/provider-accounts/actions";

describe("deleteProviderAccountAction", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockRequireRoleAction.mockResolvedValue({
      user: { id: "admin-1", role: "ADMIN" },
    });
    mockTx.review.findMany.mockResolvedValue([]);
    mockDestroyCloudinaryImage.mockResolvedValue(undefined);
  });

  it("blocks non-admin callers", async () => {
    mockRequireRoleAction.mockRejectedValue(new Error("FORBIDDEN"));

    const res = await deleteProviderAccountAction({
      userId: "user-1",
      confirmEmail: "provider@example.com",
    });

    expect(res).toEqual({ error: "ليس لديك صلاحية للوصول" });
    expect(mockTransaction).not.toHaveBeenCalled();
  });

  it("never deletes an ADMIN or VISITOR account", async () => {
    for (const role of ["ADMIN", "VISITOR"] as const) {
      mockTx.user.findUnique.mockResolvedValueOnce({
        id: "user-2",
        email: "other@example.com",
        role,
        isActive: false,
        provider: null,
      });

      const res = await deleteProviderAccountAction({
        userId: "user-2",
        confirmEmail: "other@example.com",
      });

      expect(res).toEqual({ error: "يمكن حذف حسابات مقدمي الخدمة فقط" });
      expect(mockTx.user.delete).not.toHaveBeenCalled();
      expect(mockTx.provider.delete).not.toHaveBeenCalled();
    }
  });

  it("blocks deleting an active provider account", async () => {
    mockTx.user.findUnique.mockResolvedValue({
      id: "prov-user-1",
      email: "active@example.com",
      role: "PROVIDER",
      isActive: true,
      provider: null,
    });

    const res = await deleteProviderAccountAction({
      userId: "prov-user-1",
      confirmEmail: "active@example.com",
    });

    expect(res).toEqual({ error: "يجب تعطيل الحساب أولاً قبل حذفه" });
    expect(mockTx.user.delete).not.toHaveBeenCalled();
  });

  it("requires exact email confirmation", async () => {
    mockTx.user.findUnique.mockResolvedValue({
      id: "prov-user-1",
      email: "provider@example.com",
      role: "PROVIDER",
      isActive: false,
      provider: null,
    });

    const res = await deleteProviderAccountAction({
      userId: "prov-user-1",
      confirmEmail: "wrong@example.com",
    });

    expect(res).toEqual({
      error: "البريد الإلكتروني المدخل غير مطابق لبريد الحساب",
    });
    expect(mockTx.user.delete).not.toHaveBeenCalled();
  });

  it("blocks deletion when provider has any subscription record", async () => {
    mockTx.user.findUnique.mockResolvedValue({
      id: "prov-user-1",
      email: "sub@example.com",
      role: "PROVIDER",
      isActive: false,
      provider: {
        id: "prov-1",
        slug: "sub-provider",
        logoPublicId: "logo-1",
        coverPublicId: null,
        media: [],
      },
    });
    mockTx.subscription.count.mockResolvedValue(1);

    const res = await deleteProviderAccountAction({
      userId: "prov-user-1",
      confirmEmail: "sub@example.com",
    });

    expect(res).toEqual({
      error: "له سجل اشتراكات — استخدم التعطيل بدل الحذف",
    });
    expect(mockTx.provider.delete).not.toHaveBeenCalled();
    expect(mockTx.user.delete).not.toHaveBeenCalled();
    expect(mockDestroyCloudinaryImage).not.toHaveBeenCalled();
  });

  it("deletes disabled provider without profile, logs audit with email only, and revalidates", async () => {
    mockTx.user.findUnique.mockResolvedValue({
      id: "prov-user-no-profile",
      email: "newbie@example.com",
      role: "PROVIDER",
      isActive: false,
      provider: null,
    });

    const res = await deleteProviderAccountAction({
      userId: "prov-user-no-profile",
      confirmEmail: "newbie@example.com",
    });

    expect(res).toEqual({ ok: true });
    expect(mockTx.provider.delete).not.toHaveBeenCalled();
    expect(mockTx.user.delete).toHaveBeenCalledWith({
      where: { id: "prov-user-no-profile" },
    });
    expect(mockTx.auditLog.create).toHaveBeenCalledWith({
      data: {
        adminId: "admin-1",
        action: "account.delete",
        entityType: "User",
        entityId: "prov-user-no-profile",
        providerId: null,
        details: {
          email: "newbie@example.com",
        },
      },
    });
    expect(mockDestroyCloudinaryImage).not.toHaveBeenCalled();
    expect(mockRevalidatePath).toHaveBeenCalledWith("/en/admin/provider-accounts", undefined);
    expect(mockRevalidatePath).toHaveBeenCalledWith("/ar/admin/provider-accounts", undefined);
  });

  it("deletes provider and user records in strict FK order, removes Cloudinary assets post-commit, and logs audit", async () => {
    const callOrder: string[] = [];
    const track =
      (label: string) =>
      async (..._args: unknown[]) => {
        callOrder.push(label);
        return { count: 1 };
      };

    mockTx.reviewReport.deleteMany.mockImplementation(
      track("reviewReport.deleteMany")
    );
    mockTx.review.deleteMany.mockImplementation(track("review.deleteMany"));
    mockTx.lead.deleteMany.mockImplementation(track("lead.deleteMany"));
    mockTx.offer.deleteMany.mockImplementation(track("offer.deleteMany"));
    mockTx.media.deleteMany.mockImplementation(track("media.deleteMany"));
    mockTx.providerDailyStat.deleteMany.mockImplementation(
      track("providerDailyStat.deleteMany")
    );
    mockTx.blockedDate.deleteMany.mockImplementation(
      track("blockedDate.deleteMany")
    );
    mockTx.favorite.deleteMany.mockImplementation(track("favorite.deleteMany"));
    mockTx.providerCategory.deleteMany.mockImplementation(
      track("providerCategory.deleteMany")
    );
    mockTx.auditLog.updateMany.mockImplementation(
      track("auditLog.updateMany")
    );
    mockTx.provider.delete.mockImplementation(async () => {
      callOrder.push("provider.delete");
      return { id: "prov-1" };
    });
    mockTx.verification.deleteMany.mockImplementation(
      track("verification.deleteMany")
    );
    mockTx.session.deleteMany.mockImplementation(track("session.deleteMany"));
    mockTx.account.deleteMany.mockImplementation(track("account.deleteMany"));
    mockTx.user.delete.mockImplementation(async () => {
      callOrder.push("user.delete");
      return { id: "prov-user-1" };
    });
    mockTx.auditLog.create.mockImplementation(async () => {
      callOrder.push("auditLog.create");
      return { id: "log-1" };
    });
    mockDestroyCloudinaryImage.mockImplementation(async (id: string) => {
      callOrder.push(`cloudinary.destroy:${id}`);
    });

    mockTx.user.findUnique.mockResolvedValue({
      id: "prov-user-1",
      email: "full@example.com",
      role: "PROVIDER",
      isActive: false,
      provider: {
        id: "prov-1",
        slug: "full-provider",
        logoPublicId: "yom-el-farah/providers/prov-1/logo",
        coverPublicId: "yom-el-farah/providers/prov-1/cover",
        media: [
          { cloudinaryPublicId: "yom-el-farah/providers/prov-1/img1" },
          { cloudinaryPublicId: null },
          { cloudinaryPublicId: "yom-el-farah/providers/prov-1/logo" }, // duplicate should be deduped
        ],
      },
    });
    mockTx.subscription.count.mockResolvedValue(0);

    const res = await deleteProviderAccountAction({
      userId: "prov-user-1",
      confirmEmail: "full@example.com",
    });

    expect(res).toEqual({ ok: true });

    // Provider deleted BEFORE User (Provider.userId has ON DELETE RESTRICT)
    expect(callOrder.indexOf("provider.delete")).toBeLessThan(
      callOrder.indexOf("user.delete")
    );
    // Lead deleted BEFORE Offer (Lead.offerId references Offer)
    expect(callOrder.indexOf("lead.deleteMany")).toBeLessThan(
      callOrder.indexOf("offer.deleteMany")
    );
    // ReviewReport deleted BEFORE Review
    expect(callOrder.indexOf("reviewReport.deleteMany")).toBeLessThan(
      callOrder.indexOf("review.deleteMany")
    );
    // Cloudinary cleanup runs AFTER DB transaction (after auditLog.create / user.delete)
    expect(callOrder.indexOf("auditLog.create")).toBeLessThan(
      callOrder.indexOf("cloudinary.destroy:yom-el-farah/providers/prov-1/logo")
    );

    expect(mockDestroyCloudinaryImage).toHaveBeenCalledTimes(3);
    expect(mockDestroyCloudinaryImage).toHaveBeenCalledWith(
      "yom-el-farah/providers/prov-1/logo"
    );
    expect(mockDestroyCloudinaryImage).toHaveBeenCalledWith(
      "yom-el-farah/providers/prov-1/cover"
    );
    expect(mockDestroyCloudinaryImage).toHaveBeenCalledWith(
      "yom-el-farah/providers/prov-1/img1"
    );

    expect(mockTx.auditLog.create).toHaveBeenCalledWith({
      data: {
        adminId: "admin-1",
        action: "account.delete",
        entityType: "User",
        entityId: "prov-user-1",
        providerId: null,
        details: {
          email: "full@example.com",
        },
      },
    });

    expect(mockRevalidatePath).toHaveBeenCalledWith("/en/admin/provider-accounts", undefined);
    expect(mockRevalidatePath).toHaveBeenCalledWith("/ar/admin/provider-accounts", undefined);
    expect(mockRevalidateProvider).toHaveBeenCalledWith(
      "full-provider",
      "prov-1"
    );
  });

  it("logs Cloudinary failures without rolling back DB deletion", async () => {
    const consoleErrorSpy = vi
      .spyOn(console, "error")
      .mockImplementation(() => undefined);

    mockTx.user.findUnique.mockResolvedValue({
      id: "prov-user-2",
      email: "cld-fail@example.com",
      role: "PROVIDER",
      isActive: false,
      provider: {
        id: "prov-2",
        slug: "cld-fail",
        logoPublicId: "broken-public-id",
        coverPublicId: null,
        media: [],
      },
    });
    mockTx.subscription.count.mockResolvedValue(0);
    mockDestroyCloudinaryImage.mockRejectedValue(new Error("Cloudinary down"));

    const res = await deleteProviderAccountAction({
      userId: "prov-user-2",
      confirmEmail: "cld-fail@example.com",
    });

    expect(res).toEqual({ ok: true });
    expect(mockTx.provider.delete).toHaveBeenCalledWith({
      where: { id: "prov-2" },
    });
    expect(mockTx.user.delete).toHaveBeenCalledWith({
      where: { id: "prov-user-2" },
    });
    expect(consoleErrorSpy).toHaveBeenCalled();

    consoleErrorSpy.mockRestore();
  });
});
