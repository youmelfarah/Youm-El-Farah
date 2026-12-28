import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { PublicHeader } from "@/components/layout/PublicHeader";

export const metadata: Metadata = { title: "الصفحة مش موجودة" };

export default function NotFound() {
  return (
    <div className="bridal flex min-h-screen flex-col bg-surface text-text">
      <PublicHeader variant="solid" />
      <main className="flex flex-1 items-center">
        <Container className="py-20 lg:py-28">
          <h1 className="font-bold">الصفحة دي مش موجودة</h1>
          <p className="mt-2 max-w-[30em] text-lg text-text-muted">
            ممكن اللينك قديم أو مكتوب غلط. ارجعي للرئيسية أو دوري في الخدمات.
          </p>
          <div className="mt-7 flex flex-wrap gap-4">
            <Button asChild size="lg">
              <Link href="/services">شوفي كل الخدمات</Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link href="/">الصفحة الرئيسية</Link>
            </Button>
          </div>
        </Container>
      </main>
      <PublicFooter />
    </div>
  );
}
