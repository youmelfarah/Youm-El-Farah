import { getT } from "@/i18n/server";
import { translateDeep } from "@/i18n/translate";
import type { Metadata } from "next";
import Link from "@/i18n/link";
import { WhatsappLogo } from "@phosphor-icons/react/dist/ssr";
import { getWeddingDateFromCookie } from "@/lib/wedding-date";
import { getBaseAppUrl } from "@/lib/seo";
import { brand as brand_SRC, isBrandConfigured } from "@/lib/brand";
import { contactContent as contactContent_SRC } from "@/content/contact";
import { formatLocalPhone, normalizeWhatsAppDigits } from "@/lib/whatsapp";

import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { ListingHero } from "@/components/marketplace/listing-hero";
import { BrandConfigHint } from "@/components/brand/brand-config-hint";

const TEXT_LINK =
  "inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-8 hover:text-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

const TOPIC_ROW =
  "group grid gap-x-10 gap-y-1 py-4 sm:py-6 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring md:grid-cols-[1fr_1.35fr_auto] md:items-center lg:py-7";

function TopicText({ title, body, action }: { title: string; body: string; action: string }) {
  return (
    <>
      <h3 className="text-xl font-semibold transition-colors group-hover:text-primary">
        {title}
      </h3>
      <p className="text-lg text-text-muted">{body}</p>
      <span className="inline-flex min-h-11 items-center gap-2 font-medium text-primary underline-offset-8 group-hover:underline md:w-40">
        {action}
      </span>
    </>
  );
}

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  const contactContent = translateDeep(contactContent_SRC, t);
  const brand = translateDeep(brand_SRC, t);
  const baseUrl = getBaseAppUrl();
  return {
    title: contactContent.seo.title,
    description: contactContent.seo.description,
    alternates: {
      canonical: `${baseUrl}/contact`,
    },
    openGraph: {
      title: contactContent.seo.title,
      description: contactContent.seo.description,
      url: `${baseUrl}/contact`,
      siteName: brand.name.ar,
      locale: "ar_EG",
      type: "website",
    },
  };
}

export default async function ContactPage() {
  const t = await getT();
  const contactContent = translateDeep(contactContent_SRC, t);
  const brand = translateDeep(brand_SRC, t);
  const weddingDate = await getWeddingDateFromCookie();
  const { hero, topics, answers, otherChannels, fallback } = contactContent;

  const waDigits = isBrandConfigured(brand.whatsapp)
    ? normalizeWhatsAppDigits(brand.whatsapp)
    : null;
  const whatsappUrl = (message: string) =>
    `https://wa.me/${waDigits}?text=${encodeURIComponent(message)}`;

  const channels = [
    { label: otherChannels.instagram, value: brand.instagramUrl, href: brand.instagramUrl },
    { label: otherChannels.facebook, value: brand.facebookUrl, href: brand.facebookUrl },
    { label: otherChannels.email, value: brand.contactEmail, href: `mailto:${brand.contactEmail}` },
  ].filter((channel) => isBrandConfigured(channel.value));

  return (
    <>
      <PublicHeader variant="solid" initialWeddingDate={weddingDate} />

      <ListingHero title={hero.title} intro={hero.intro}>
        {waDigits ? (
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Button asChild size="lg">
              <a href={whatsappUrl(hero.prefilledText)} target="_blank" rel="noopener noreferrer">
                <WhatsappLogo className="h-6 w-6" weight="light" aria-hidden="true" />
                {hero.button}
              </a>
            </Button>
            <bdi dir="ltr" className="whitespace-nowrap text-xl font-semibold tabular-nums">
              {formatLocalPhone(waDigits)}
            </bdi>
          </div>
        ) : (
          channels.length === 0 && (
            <div className="mt-6">
              <p className="text-lg font-medium">{fallback}</p>
              <BrandConfigHint field="contact channels" />
            </div>
          )
        )}
      </ListingHero>

      {/* Pick a topic: opens WhatsApp with the message started */}
      <section className="py-10 lg:py-24">
        <Container>
          <h2 className="font-bold">{topics.title}</h2>
          {waDigits && <p className="mt-2 text-lg text-text-muted">{topics.lead}</p>}
          <ul className="mt-5 list-none divide-y divide-border p-0 lg:mt-7">
            {waDigits &&
              topics.items.map((topic) => (
                <li key={topic.title}>
                  <a
                    href={whatsappUrl(topic.message)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={TOPIC_ROW}
                  >
                    <TopicText {...topic} />
                  </a>
                </li>
              ))}
            <li>
              <Link href={topics.provider.href} className={TOPIC_ROW}>
                <TopicText {...topics.provider} />
              </Link>
            </li>
          </ul>

          {channels.length > 0 && (
            <p className="mt-8 flex flex-wrap items-center gap-x-6 text-lg">
              <span className="text-text-muted">{otherChannels.title}</span>
              {channels.map((channel) => (
                <a
                  key={channel.label}
                  href={channel.href}
                  target={channel.href?.startsWith("mailto:") ? undefined : "_blank"}
                  rel="noopener noreferrer"
                  className={TEXT_LINK}
                >
                  {channel.label}
                </a>
              ))}
            </p>
          )}
        </Container>
      </section>

      {/* Questions that need no message */}
      <section className="bg-tint-petal pb-12 pt-10 lg:pb-32 lg:pt-24">
        <Container>
          <h2 className="font-bold">{answers.title}</h2>
          <dl className="mt-5 grid gap-x-16 gap-y-6 sm:mt-8 sm:gap-y-9 md:grid-cols-2 lg:mt-10 lg:gap-y-12">
            {answers.items.map((item) => (
              <div key={item.question}>
                <dt className="text-xl font-semibold ">{item.question}</dt>
                <dd className="mt-2 max-w-[34em] text-lg">
                  {item.answer}
                  {"link" in item && (
                    <span className="block">
                      <Link href={item.link.href} className={TEXT_LINK}>
                        {item.link.label}
                      </Link>
                    </span>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>
    </>
  );
}
