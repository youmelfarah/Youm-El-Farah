import { translateDeep } from "@/i18n/translate";
import { getT } from "@/i18n/server";
import type { Metadata } from "next";
import { getWeddingDateFromCookie } from "@/lib/wedding-date";
import { getBaseAppUrl } from "@/lib/seo";
import { brand as brand_SRC } from "@/lib/brand";
import { privacyContent as privacyContent_SRC, legalNotice as legalNotice_SRC } from "@/content/legal";

import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { Reveal } from "@/components/ui/reveal";
import { PublicHeader } from "@/components/layout/PublicHeader";

export const revalidate = 86400;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  const privacyContent = translateDeep(privacyContent_SRC, t);
  const brand = translateDeep(brand_SRC, t);
  const baseUrl = getBaseAppUrl();
  return {
    title: privacyContent.seo.title,
    description: privacyContent.seo.description,
    alternates: {
      canonical: `${baseUrl}/privacy`,
    },
    openGraph: {
      title: privacyContent.seo.title,
      description: privacyContent.seo.description,
      url: `${baseUrl}/privacy`,
      siteName: brand.name.ar,
      locale: "ar_EG",
      type: "website",
    },
  };
}

export default async function PrivacyPage() {
  const t = await getT();
  const privacyContent = translateDeep(privacyContent_SRC, t);
  const legalNotice = translateDeep(legalNotice_SRC, t);
  const weddingDate = await getWeddingDateFromCookie();

  return (
    <>
      <PublicHeader variant="solid" initialWeddingDate={weddingDate} />

      <Section spacing="default" className="bg-surface">
        <Container size="narrow">
          <Reveal>
            <div className="border-b border-border pb-8 mb-8">
              <h1 className="mt-4 text-3xl sm:text-4xl font-bold text-text leading-tight">
                {privacyContent.hero.title}
              </h1>
              <p className="mt-3 text-xs text-text-muted">{t("آخر تحديث: {0}", privacyContent.lastUpdated)}</p>

              {/* Developer / Site Owner Note */}
              <div className="mt-4 rounded-[4px] border border-warning/30 bg-warning/10 p-3 text-xs text-warning">
                {legalNotice}
              </div>
            </div>
          </Reveal>

          <div className="flex flex-col gap-10">
            {privacyContent.sections.map((sec, idx) => (
              <Reveal key={idx} delay={idx * 0.03}>
                <article className="border-b border-border/50 pb-8 last:border-b-0">
                  <h2 className="text-lg sm:text-xl font-bold text-text mb-3">
                    {sec.title}
                  </h2>
                  <div className="flex flex-col gap-3">
                    {sec.paragraphs.map((p, pIdx) => (
                      <p key={pIdx} className="text-sm text-text-muted leading-[1.85]">
                        {p}
                      </p>
                    ))}
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </Container>
      </Section>
    </>
  );
}
