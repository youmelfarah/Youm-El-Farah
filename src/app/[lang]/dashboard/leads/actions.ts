"use server";

import { getRequestT } from "@/i18n/request";
import { revalidateLocalizedPath } from "@/i18n/revalidate";
import type { LeadStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireOwnedProviderAction } from "@/lib/provider-dashboard";
import { updateLeadStatusSchema } from "@/lib/lead-validation";

export async function updateProviderLeadAction(input: {
  leadId: string;
  status: LeadStatus;
  providerNote?: string | null;
}): Promise<{ ok?: boolean; error?: string }> {
  const t = await getRequestT();
  const authResult = await requireOwnedProviderAction();
  if (!authResult.ok) {
    return { error: authResult.error };
  }

  const parsed = updateLeadStatusSchema.safeParse({
    leadId: input.leadId,
    status: input.status,
    providerNote: input.providerNote ?? null,
  });

  if (!parsed.success) {
    return { error: t(parsed.error.issues[0]?.message ?? "بيانات غير صالحة") };
  }

  const lead = await prisma.lead.findUnique({
    where: { id: parsed.data.leadId },
    select: { id: true, providerId: true },
  });

  if (!lead || lead.providerId !== authResult.provider.id) {
    return { error: t("الطلب غير موجود") };
  }

  try {
    await prisma.lead.update({
      where: { id: lead.id },
      data: {
        status: parsed.data.status,
        providerNote: parsed.data.providerNote,
      },
    });
  } catch {
    return { error: t("تعذر تحديث حالة الطلب") };
  }

  revalidateLocalizedPath("/dashboard/leads");
  revalidateLocalizedPath("/dashboard");
  revalidateLocalizedPath("/account");
  revalidateLocalizedPath("/admin/leads");
  return { ok: true };
}
