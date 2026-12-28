import { getRequestT } from "@/i18n/request";
import { NextResponse } from "next/server";
import { z } from "zod";
import { AuthError, requireUser } from "@/lib/auth-helpers";
import { requestPhoneOtp } from "@/lib/phone-otp";

const sendOtpBodySchema = z.object({
  phone: z.string().trim().min(1, "رقم الهاتف مطلوب"),
});

export async function POST(request: Request) {
  const t = await getRequestT();
  let session;
  try {
    session = await requireUser({ isServerAction: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: t(err.message) }, { status: 401 });
    }
    return NextResponse.json({ error: t("يجب تسجيل الدخول") }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: t("بيانات غير صالحة") }, { status: 400 });
  }

  const parsed = sendOtpBodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: t(parsed.error.issues[0]?.message ?? "بيانات غير صالحة") },
      { status: 400 }
    );
  }

  const result = await requestPhoneOtp({
    userId: session.user.id,
    rawPhone: parsed.data.phone,
  });

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  return NextResponse.json({
    ok: true,
    phone: result.phone,
    expiresInSeconds: result.expiresInSeconds,
  });
}

