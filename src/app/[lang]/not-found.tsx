import { getT } from "@/i18n/server";
import type { Metadata } from "next";
import Link from "@/i18n/link";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { PublicHeader } from "@/components/layout/PublicHeader";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("الصفحة مش موجودة") };
}

export default async function NotFound() {
  const t = await getT();
  return (
    <div className="bridal flex min-h-screen flex-col bg-surface text-text">
      <PublicHeader variant="solid" />
      <main className="flex flex-1 items-center">
        <Container className="py-12 lg:py-28">
          <h1 className="font-bold">{t("الصفحة دي مش موجودة")}</h1>
          <p className="mt-2 max-w-[30em] text-lg text-text-muted">{t("ممكن اللينك قديم أو مكتوب غلط. ارجعي للرئيسية أو دوري في الخدمات.")}</p>
          <div className="mt-7 flex flex-wrap gap-4">
            <Button asChild size="lg">
              <Link href="/services">{t("شوفي كل الخدمات")}</Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link href="/">{t("الصفحة الرئيسية")}</Link>
            </Button>
          </div>
        </Container>
      </main>
      <PublicFooter />
    </div>
  );
}
