import { getT } from "@/i18n/server";
import { translateDeep } from "@/i18n/translate";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "@/i18n/link";
import { getWeddingDateFromCookie } from "@/lib/wedding-date";
import { getBaseAppUrl } from "@/lib/seo";
import { brand as brand_SRC } from "@/lib/brand";
import { DISTRICT_OPTIONS as DISTRICT_OPTIONS_SRC } from "@/lib/districts";
import { aboutContent as aboutContent_SRC } from "@/content/about";

import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { ListingHero } from "@/components/marketplace/listing-hero";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { CloudinaryImage } from "@/components/ui/cloudinary-image";

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  const aboutContent = translateDeep(aboutContent_SRC, t);
  const brand = translateDeep(brand_SRC, t);
  const baseUrl = getBaseAppUrl();
  return {
    title: aboutContent.seo.title,
    description: aboutContent.seo.description,
    alternates: {
      canonical: `${baseUrl}/about`,
    },
    openGraph: {
      title: aboutContent.seo.title,
      description: aboutContent.seo.description,
      url: `${baseUrl}/about`,
      siteName: brand.name.ar,
      locale: "ar_EG",
      type: "website",
    },
  };
}

export default async function AboutPage() {
  const t = await getT();
  const aboutContent = translateDeep(aboutContent_SRC, t);
  const brand = translateDeep(brand_SRC, t);
  const DISTRICT_OPTIONS = translateDeep(DISTRICT_OPTIONS_SRC, t);
  const weddingDate = await getWeddingDateFromCookie();
  const { hero, idea, profile, roles, money, districts, cta, team } = aboutContent;
  const members = brand.team ?? [];

  return (
    <>
      <PublicHeader variant="solid" initialWeddingDate={weddingDate} />

      <ListingHero title={hero.title} intro={hero.intro} />

      {/* Why the site exists */}
      <section className="py-10 lg:py-16">
        <Container className="grid gap-5 lg:grid-cols-[1fr_1.35fr] lg:gap-16">
          <h2 className="font-bold">{idea.title}</h2>
          <div className="flex max-w-[36em] flex-col gap-4 text-lg lg:text-xl lg:leading-[1.85]">
            {idea.paragraphs.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </div>
        </Container>
      </section>

      {/* What a provider page holds */}
      <section className="bg-tint-blush lg:grid lg:grid-cols-[42vw_1fr]">
        <div className="relative h-48 sm:h-96 lg:h-auto">
          <Image
            src={profile.image}
            alt={profile.imageAlt}
            fill
            sizes="(max-width: 1023px) 100vw, 42vw"
            className="object-cover object-[50%_36%]"
          />
        </div>
        <div className="px-5 py-10 sm:px-8 lg:py-16 lg:ps-20 lg:pe-[max(2.5rem,calc((100vw-80rem)/2+2.5rem))]">
          <h2 className="font-bold">{profile.title}</h2>
          <dl className="mt-5 grid gap-x-10 gap-y-4 sm:gap-y-7 sm:grid-cols-2 lg:mt-10 lg:gap-y-10">
            {profile.items.map((item) => (
              <div key={item.title}>
                <dt className="text-xl font-semibold text-primary">{item.title}</dt>
                <dd className="mt-1 text-lg">{item.body}</dd>
              </div>
            ))}
          </dl>
          <Button asChild size="lg" className="mt-9 lg:mt-12">
            <Link href={profile.href}>{profile.button}</Link>
          </Button>
        </div>
      </section>

      {/* Who is responsible for what, and who pays */}
      <section className="py-10 lg:py-16">
        <Container>
          <h2 className="font-bold">{roles.title}</h2>
          <div className="mt-5 grid gap-6 sm:mt-8 md:grid-cols-2 md:gap-16 lg:mt-10">
            {[roles.ours, roles.yours].map((side) => (
              <div key={side.title}>
                <h3 className="text-xl font-semibold text-primary">{side.title}</h3>
                <ul className="mt-3 list-none p-0">
                  {side.items.map((item) => (
                    <li key={item} className="border-b border-border py-3 text-lg sm:py-4 last:border-b-0">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div data-theme="dark" className="mt-10 grid gap-2 px-6 py-8 sm:px-10 lg:mt-14 lg:grid-cols-[1fr_1.35fr] lg:items-center lg:gap-12 lg:py-10">
            <h2 className="font-bold">{money.title}</h2>
            <p className="max-w-[36em] text-lg">{money.body}</p>
          </div>
        </Container>
      </section>

      {/* Coverage */}
      <section className="bg-tint-petal py-10 lg:py-16">
        <Container>
          <h2 className="font-bold">{districts.title}</h2>
          <p className="mt-2 max-w-[36em] text-lg">{districts.body}</p>
          <ul className="mt-6 flex list-none flex-wrap gap-x-9 gap-y-2 p-0 lg:mt-8 lg:gap-x-12">
            {DISTRICT_OPTIONS.map((district) => (
              <li key={district.value}>
                <Link
                  href={`/services?district=${district.value}`}
                  className="inline-flex min-h-11 items-center text-xl font-semibold underline decoration-border-strong decoration-1 underline-offset-8 transition-colors hover:text-primary hover:decoration-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
                >
                  {district.label}
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* Team: only when brand.team is filled in */}
      {members.length > 0 && (
        <section className="pt-10 lg:pt-16">
          <Container>
            <h2 className="font-bold">{team.title}</h2>
            <ul className="mt-8 flex list-none flex-wrap gap-x-12 gap-y-8 p-0">
              {members.map((member) => (
                <li key={member.name} className="flex items-center gap-4">
                  <div className="h-20 w-20 shrink-0 overflow-hidden rounded-full bg-surface-muted">
                    {member.photoPublicId ? (
                      <CloudinaryImage
                        publicId={member.photoPublicId}
                        alt={member.name}
                        aspectRatio="1:1"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Avatar className="h-full w-full">
                        <AvatarFallback className="text-lg">
                          {member.name.slice(0, 2)}
                        </AvatarFallback>
                      </Avatar>
                    )}
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold">{member.name}</h3>
                    <p className="text-text-muted">{member.role}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}

      {/* Next step for each reader */}
      <section className="pb-12 pt-10 lg:pb-24 lg:pt-16">
        <Container className="grid gap-8 md:grid-cols-2 md:gap-16">
          {[cta.bride, cta.provider].map((item, i) => (
            <div key={item.href}>
              <h2 className="font-bold">{item.title}</h2>
              <p className="mt-2 text-lg text-text-muted">{item.body}</p>
              <Button asChild size="lg" variant={i === 0 ? "primary" : "secondary"} className="mt-5">
                <Link href={item.href}>{item.button}</Link>
              </Button>
            </div>
          ))}
        </Container>
      </section>
    </>
  );
}
