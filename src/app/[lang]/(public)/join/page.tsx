import { getT } from "@/i18n/server";
import { translateDeep } from "@/i18n/translate";
import type { Metadata } from "next";
import Link from "@/i18n/link";
import { WhatsappLogo } from "@phosphor-icons/react/dist/ssr";
import { getWeddingDateFromCookie } from "@/lib/wedding-date";
import { getBaseAppUrl } from "@/lib/seo";
import { brand as brand_SRC, isBrandConfigured } from "@/lib/brand";
import { joinContent as joinContent_SRC } from "@/content/join";
import { normalizeWhatsAppDigits } from "@/lib/whatsapp";

import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { ListingHero } from "@/components/marketplace/listing-hero";
import { BrandConfigHint } from "@/components/brand/brand-config-hint";

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  const joinContent = translateDeep(joinContent_SRC, t);
  const brand = translateDeep(brand_SRC, t);
  const baseUrl = getBaseAppUrl();
  return {
    title: joinContent.seo.title,
    description: joinContent.seo.description,
    alternates: {
      canonical: `${baseUrl}/join`,
    },
    openGraph: {
      title: joinContent.seo.title,
      description: joinContent.seo.description,
      url: `${baseUrl}/join`,
      siteName: brand.name.ar,
      locale: "ar_EG",
      type: "website",
    },
  };
}

export default async function JoinPage() {
  const t = await getT();
  const brand = translateDeep(brand_SRC, t);
  const joinContent = translateDeep(joinContent_SRC, t);
  const weddingDate = await getWeddingDateFromCookie();

  const hasWhatsApp = isBrandConfigured(brand.whatsapp);
  const waDigits = hasWhatsApp ? normalizeWhatsAppDigits(brand.whatsapp) : null;
  const whatsappUrl = waDigits
    ? `https://wa.me/${waDigits}?text=${encodeURIComponent(joinContent.actions.whatsappPrefill)}`
    : null;

  return (
    <>
      <PublicHeader variant="solid" initialWeddingDate={weddingDate} />

      <ListingHero
        title={joinContent.hero.title}
        intro={joinContent.hero.intro}
      />

      {/* What the provider gets */}
      <section className="py-10 lg:py-16">
        <Container className="grid gap-5 lg:grid-cols-[1fr_1.35fr] lg:gap-16">
          <h2 className="font-bold">{joinContent.benefits.title}</h2>
          <ul className="list-none divide-y divide-border p-0">
            {joinContent.benefits.items.map((item) => (
              <li key={item} className="py-4 text-lg first:pt-0 last:pb-0 lg:first:pt-2">
                {item}
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* How to start */}
      <section className="bg-tint-petal py-10 lg:py-16">
        <Container>
          <h2 className="font-bold">{joinContent.steps.title}</h2>
          <ol className="mt-5 grid list-none gap-5 p-0 sm:mt-8 md:grid-cols-3 md:gap-10 lg:mt-10">
            {joinContent.steps.list.map((step) => (
              <li key={step.number} className="grid grid-cols-[2.75rem_1fr] content-start gap-x-3 md:block">
                <span aria-hidden="true" className="row-span-2 text-3xl font-bold tabular-nums text-primary">
                  {step.number}
                </span>
                <h3 className="mt-1 text-xl font-semibold">{step.title}</h3>
                <p className="mt-1 text-lg">{step.description}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* Subscription and contact (no prices in the UI) */}
      <section className="pb-12 pt-10 lg:pb-24 lg:pt-16">
        <Container>
          <h2 className="font-bold">{joinContent.pricing.title}</h2>
          <p className="mt-2 max-w-[36em] text-lg text-text-muted">{joinContent.pricing.text}</p>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            {whatsappUrl ? (
              <Button asChild size="lg">
                <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                  <WhatsappLogo className="h-5 w-5" weight="fill" aria-hidden="true" />
                  <span>{joinContent.actions.whatsappButton}</span>
                </a>
              </Button>
            ) : (
              <BrandConfigHint field="whatsapp" />
            )}
            <Button asChild variant="secondary" size="lg">
              <Link href={joinContent.actions.loginHref}>{joinContent.actions.loginPrompt}</Link>
            </Button>
          </div>
        </Container>
      </section>
    </>
  );
}
