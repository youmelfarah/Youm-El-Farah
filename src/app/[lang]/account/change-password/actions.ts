"use server";

import { getRequestT } from "@/i18n/request";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "كلمة المرور الحالية مطلوبة"),
  newPassword: z
    .string()
    .min(8, "كلمة المرور يجب أن تكون 8 أحرف على الأقل")
    .max(128, "كلمة المرور طويلة جداً"),
});

export async function changePasswordAction(input: {
  currentPassword: string;
  newPassword: string;
}): Promise<{ error?: string }> {
  const t = await getRequestT();
  const parsed = changePasswordSchema.safeParse(input);
  if (!parsed.success) {
    return { error: t(parsed.error.issues[0]?.message ?? "بيانات غير صالحة") };
  }

  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return { error: t("يجب تسجيل الدخول") };
  }

  try {
    await auth.api.changePassword({
      headers: await headers(),
      body: {
        currentPassword: parsed.data.currentPassword,
        newPassword: parsed.data.newPassword,
        revokeOtherSessions: true,
      },
    });

    // Set mustChangePassword to false
    await prisma.user.update({
      where: { id: session.user.id },
      data: { mustChangePassword: false },
    });

    return {};
  } catch {
    return { error: t("كلمة المرور الحالية غير صحيحة") };
  }
}

