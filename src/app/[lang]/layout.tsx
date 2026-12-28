import type { Metadata, Viewport } from "next";
import { Aref_Ruqaa, IBM_Plex_Sans_Arabic, Manrope, Marcellus } from "next/font/google";
import { Toaster } from "@/components/ui/toast";
import { getBaseAppUrl } from "@/lib/seo";
import { notFound } from "next/navigation";
import { LocaleProvider } from "@/i18n/client";
import { dirFor, LOCALES, localizeHref } from "@/i18n/config";
import { getLocale, getT } from "@/i18n/server";
import "../globals.css";

/** Headings only: logo, page titles and section titles (rules in globals.css) */
const arefRuqaa = Aref_Ruqaa({
  subsets: ["arabic"],
  weight: ["700"],
  display: "swap",
  preload: true,
  variable: "--ff-heading",
});

/** Everything that is read rather than announced */
const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  preload: true,
  variable: "--ff-body",
});

/** English voices (see latinFamily below) */
const marcellus = Marcellus({
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  display: "swap",
});

/** The face alone: next/font's Arial/Times fallback would claim Arabic letters before the Arabic faces. */
const latinFamily = (font: { style: { fontFamily: string } }) => font.style.fontFamily.split(",")[0];

const latinVars = {
  "--ff-latin-heading": latinFamily(marcellus),
  "--ff-latin-body": latinFamily(manrope),
} as React.CSSProperties;

export const viewport: Viewport = {
  themeColor: "#FFFBFA",
  width: "device-width",
  initialScale: 1,
};

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getT();
  const title = t("يوم الفرح - دليل خدمات الأفراح في بني سويف");
  const url = `${getBaseAppUrl()}${localizeHref("/", locale)}`;

  return {
    title: { default: title, template: `%s | ${t("يوم الفرح")}` },
    description: t("يوم الفرح هو دليلك الشامل لخدمات الأفراح في بني سويف. تصفحي، قارني، واختاري أفضل مقدمي خدمات الزفاف."),
    metadataBase: new URL(getBaseAppUrl()),
    openGraph: {
      title,
      description: t("قاعات وتصوير وميك أب وتجهيزات، كلها من بني سويف."),
      url,
      siteName: t("يوم الفرح"),
      locale: locale === "ar" ? "ar_EG" : "en_US",
      type: "website",
    },
  };
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!(LOCALES as readonly string[]).includes(lang)) notFound();
  const locale = await getLocale();

  return (
    <html lang={locale} dir={dirFor(locale)} data-theme="light" suppressHydrationWarning>
      <body
        className={`${arefRuqaa.variable} ${plexArabic.variable} min-h-screen bg-surface font-body text-text antialiased`}
        style={latinVars}
        suppressHydrationWarning
      >
        <LocaleProvider locale={locale}>
          {children}
          <Toaster />
        </LocaleProvider>
      </body>
    </html>
  );
}
