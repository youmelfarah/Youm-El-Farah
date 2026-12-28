import { translateDeep } from "@/i18n/translate";
import { getT } from "@/i18n/server";
import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "@/i18n/link";
import { CaretDown } from "@phosphor-icons/react/dist/ssr";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { LaceEdge } from "@/components/ui/lace-edge";
import { ScallopEdge } from "@/components/ui/scallop-edge";
import { loginContent as loginContent_SRC } from "@/content/login";
import { GoogleSignIn, ProviderSignIn } from "./login-forms";

export async function generateMetadata(): Promise<Metadata> {
  const { seo } = translateDeep(loginContent_SRC, await getT());
  return { title: seo.title, description: seo.description };
}

export default async function LoginPage() {
  const t = await getT();
  const loginContent = translateDeep(loginContent_SRC, t);
  const { image, bride, provider } = loginContent;

  return (
    <div className="bridal min-h-screen bg-tint-blush text-text">
      <PublicHeader variant="solid" />

      <main className="lg:grid lg:grid-cols-2">
        {/* Photo: short band on phones, full-height half on desktop */}
        <div className="relative h-52 sm:h-72 lg:sticky lg:top-16 lg:order-2 lg:h-[calc(100svh-4rem)]">
          <Image
            src={image.src}
            alt={image.alt}
            fill
            priority
            sizes="(max-width: 1023px) 100vw, 80vw"
            className="object-cover object-[50%_32%] lg:object-[52%_50%]"
          />
          <ScallopEdge className="absolute inset-x-0 -bottom-px text-tint-blush lg:hidden" />
          <LaceEdge className="absolute inset-y-0 right-0 hidden -scale-x-100 text-tint-blush lg:block" />
        </div>

        <div className="flex flex-col justify-center px-5 pb-10 pt-4 sm:px-8 lg:min-h-[calc(100svh-4rem)] lg:py-8">
          <div className="mx-auto w-full max-w-[30rem]">
            <h1 className="font-bold">{bride.title}</h1>
            <p className="mt-1 text-base text-text sm:text-lg">{bride.text}</p>

            <div className="mt-5">
              <Suspense fallback={<div className="h-13" />}>
                <GoogleSignIn />
              </Suspense>
            </div>

            <details className="group mt-6 rounded-[4px] border border-border-strong">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 rounded-[4px] px-4 font-medium transition-colors hover:bg-surface-raised/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
                {provider.title}
                <CaretDown
                  className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <div className="px-4 pb-4 pt-1 sm:px-5 sm:pb-5">
                <p className="text-base text-text-muted">{provider.text}</p>
                <ProviderSignIn />
                <p className="mt-3 text-center text-sm text-text-muted">
                  {provider.joinPrompt}{" "}
                  <Link
                    href="/join"
                    className="inline-flex min-h-11 items-center rounded-sm font-medium text-primary underline underline-offset-4 hover:text-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {provider.joinLink}
                  </Link>
                </p>
              </div>
            </details>

            <div className="mt-3 flex justify-center gap-6 text-sm text-text-muted">
              <Link href="/privacy" className="inline-flex min-h-11 items-center hover:text-text">{t("سياسة الخصوصية")}</Link>
              <Link href="/terms" className="inline-flex min-h-11 items-center hover:text-text">{t("شروط الاستخدام")}</Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
