import Link from "next/link";
import { MapPin, Heart, MessageCircle } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { Container } from "@/components/ui/container";
import { brand, isBrandConfigured } from "@/lib/brand";
import { normalizeWhatsAppDigits } from "@/lib/whatsapp";

export function PublicFooter() {
  const hasWhatsApp = isBrandConfigured(brand.whatsapp);
  const waDigits = hasWhatsApp ? normalizeWhatsAppDigits(brand.whatsapp) : "201275729927";

  return (
    <footer
      data-theme="dark"
      className="relative border-t border-border bg-surface text-text transition-colors"
    >
      <Container className="py-14 lg:py-20">
        {/* Balanced 4-Column Responsive Grid (4 + 2 + 3 + 3 = 12) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Column 1 — Brand (lg:col-span-4) */}
          <div className="lg:col-span-4 flex flex-col gap-3">
            <Logo variant="stacked" size="lg" />
            <span className="text-sm font-semibold text-accent-text tracking-wide mt-1">
              دليل خدمات الأفراح في بني سويف
            </span>
            <p className="text-sm text-text-muted leading-relaxed max-w-sm">
              منصتك الأولى لاكتشاف وتجهيز كل تفاصيل زفافك في بني سويف بسهولة وثقة وبدون وسيط.
            </p>

            {/* Grounded Location Tag */}
            <div className="flex items-center gap-1.5 text-sm font-medium text-text mt-2">
              <MapPin className="w-4 h-4 text-accent-text shrink-0" />
              <span>بني سويف، مصر</span>
            </div>
          </div>

          {/* Column 2 — الموقع (lg:col-span-2) */}
          <div className="lg:col-span-2 flex flex-col gap-3">
            <h4 className="font-invite text-2xl font-bold text-text">
              الموقع
            </h4>
            <ul className="flex flex-col gap-2 text-sm text-text-muted">
              <li>
                <Link
                  href="/"
                  className="hover:text-accent-text transition-colors inline-block min-h-[32px] py-1"
                >
                  الرئيسية
                </Link>
              </li>
              <li>
                <Link
                  href="/services"
                  className="hover:text-accent-text transition-colors inline-block min-h-[32px] py-1"
                >
                  الخدمات
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="hover:text-accent-text transition-colors inline-block min-h-[32px] py-1"
                >
                  من نحن
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="hover:text-accent-text transition-colors inline-block min-h-[32px] py-1"
                >
                  تواصل معنا
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3 — أشهر الخدمات (lg:col-span-3) */}
          <div className="lg:col-span-3 flex flex-col gap-3">
            <h4 className="font-invite text-2xl font-bold text-text">
              أشهر الخدمات
            </h4>
            <ul className="flex flex-col gap-2 text-sm text-text-muted">
              <li>
                <Link
                  href="/services/venues"
                  className="hover:text-accent-text transition-colors inline-block min-h-[32px] py-1"
                >
                  القاعات
                </Link>
              </li>
              <li>
                <Link
                  href="/services/photographer"
                  className="hover:text-accent-text transition-colors inline-block min-h-[32px] py-1"
                >
                  مصور فوتوغرافي
                </Link>
              </li>
              <li>
                <Link
                  href="/services/makeup-artist"
                  className="hover:text-accent-text transition-colors inline-block min-h-[32px] py-1"
                >
                  ميك اب ارتيست
                </Link>
              </li>
              <li>
                <Link
                  href="/services/atelier"
                  className="hover:text-accent-text transition-colors inline-block min-h-[32px] py-1"
                >
                  الأتيليه
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4 — لمقدمي الخدمة + مساعدة سريعة (lg:col-span-3) */}
          <div className="lg:col-span-3 flex flex-col gap-3">
            <h4 className="font-invite text-2xl font-bold text-text">
              لمقدمي الخدمة
            </h4>
            <ul className="flex flex-col gap-2 text-sm text-text-muted">
              <li>
                <Link
                  href="/join"
                  className="hover:text-accent-text transition-colors inline-block min-h-[32px] py-1"
                >
                  انضم كمقدم خدمة
                </Link>
              </li>
              <li>
                <Link
                  href="/login"
                  className="hover:text-accent-text transition-colors inline-block min-h-[32px] py-1"
                >
                  تسجيل الدخول
                </Link>
              </li>
            </ul>

            {/* Quick Support Card */}
            <div className="mt-4">
              <h5 className="font-invite text-2xl font-bold text-text mb-1">
                محتاجة مساعدة؟
              </h5>
              <p className="text-sm text-text-muted mb-3 leading-relaxed">
                فريقنا جاهز لمساعدتك في تنسيق خدمات فرحك والرد على أي استفسار.
              </p>
              <a
                href={`https://wa.me/${waDigits}`}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-11 rounded-[4px] bg-success-muted hover:bg-success/20 text-success py-2 px-5 text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors border border-success/30"
              >
                <MessageCircle className="w-4 h-4" />
                <span>تواصل واتساب</span>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border pt-6 sm:flex-row text-sm text-text-muted">
          <p>© 2026 يوم الفرح — جميع الحقوق محفوظة</p>

          <div className="flex items-center gap-5">
            <Link href="/privacy" className="hover:text-accent-text transition-colors py-1">
              الخصوصية
            </Link>
            <span className="text-border-strong">·</span>
            <Link href="/terms" className="hover:text-accent-text transition-colors py-1">
              الشروط والأحكام
            </Link>
          </div>

          <div className="text-sm text-text-muted flex items-center gap-1 font-medium">
            <span>صُنع بـ</span>
            <Heart className="w-3.5 h-3.5 fill-accent text-accent inline mx-1" />
            <span>لعرايس بني سويف</span>
          </div>
        </div>
      </Container>
    </footer>
  );
}
