import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { LaceEdge } from "@/components/ui/lace-edge";
import { ScallopEdge } from "@/components/ui/scallop-edge";
import { loginContent } from "@/content/login";
import { GoogleSignIn, ProviderSignIn } from "./login-forms";

export const metadata: Metadata = {
  title: loginContent.seo.title,
  description: loginContent.seo.description,
};

export default function LoginPage() {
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
          <div className="mx-auto w-full max-w-[480px]">
            <h1 className="font-bold">{bride.title}</h1>
            <p className="mt-1 text-base text-text sm:text-lg">{bride.text}</p>

            <div className="mt-5">
              <Suspense fallback={<div className="h-[52px]" />}>
                <GoogleSignIn />
              </Suspense>
            </div>

            <section
              aria-labelledby="provider-login"
              className="mt-8 rounded-[4px] bg-surface-raised p-5 sm:p-6"
            >
              <h2 id="provider-login" className="font-bold" style={{ fontSize: "1.625rem" }}>
                {provider.title}
              </h2>
              <p className="text-base text-text-muted">{provider.text}</p>
              <ProviderSignIn />
              <p className="mt-3 text-center text-sm text-text-muted">
                {provider.joinPrompt}{" "}
                <Link
                  href="/join"
                  className="inline-flex min-h-[44px] items-center rounded-sm font-medium text-primary underline underline-offset-4 hover:text-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {provider.joinLink}
                </Link>
              </p>
            </section>

            <div className="mt-3 flex justify-center gap-6 text-sm text-text-muted">
              <Link href="/privacy" className="inline-flex min-h-[44px] items-center hover:text-text">
                سياسة الخصوصية
              </Link>
              <Link href="/terms" className="inline-flex min-h-[44px] items-center hover:text-text">
                شروط الاستخدام
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
