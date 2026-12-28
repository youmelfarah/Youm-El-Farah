import type { Metadata, Viewport } from "next";
import { Aref_Ruqaa, IBM_Plex_Sans_Arabic } from "next/font/google";
import { Toaster } from "@/components/ui/toast";
import { getBaseAppUrl } from "@/lib/seo";
import "./globals.css";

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

export const viewport: Viewport = {
  themeColor: "#FFFBFA",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: {
    default: "يوم الفرح - دليل خدمات الأفراح في بني سويف",
    template: "%s | يوم الفرح",
  },
  description:
    "يوم الفرح هو دليلك الشامل لخدمات الأفراح في بني سويف. تصفحي، قارني، واختاري أفضل مقدمي خدمات الزفاف.",
  metadataBase: new URL(getBaseAppUrl()),
  openGraph: {
    title: "يوم الفرح - دليل خدمات الأفراح في بني سويف",
    description: "قاعات وتصوير وميك أب وتجهيزات، كلها من بني سويف.",
    url: getBaseAppUrl(),
    siteName: "يوم الفرح",
    locale: "ar_EG",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" data-theme="light" suppressHydrationWarning>
      <body
        className={`${arefRuqaa.variable} ${plexArabic.variable} min-h-screen bg-surface font-body text-text antialiased`}
        suppressHydrationWarning
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
