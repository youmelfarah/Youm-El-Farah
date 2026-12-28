/**
 * Join Page Content (For Providers)
 */

import type { ListingIntro } from "@/content/services";

export const joinContent = {
  seo: {
    title: "انضم كمقدم خدمة",
    description:
      "انضم ليوم الفرح وخلّي العرايس يوصلولك مباشرة في بني سويف، بأعمالك وأسعارك وأيامك المتاحة بدون وسيط وبدون عمولات على الحجوزات.",
  },
  hero: {
    title: "انضم كمقدم خدمة",
    intro: {
      description: "يوم الفرح بيوصّلك بالعرايس اللي بيدوّرن على خدمتك في بني سويف.",
      image: "/images/home/florist-hands.webp",
      imageAlt: "إيدين بتنسق بوكيه ورد أبيض وأحمر",
      focus: "50% 40%",
    } satisfies ListingIntro as ListingIntro,
  },
  benefits: {
    title: "إيه اللي هتاخده",
    items: [
      "ملف احترافي بأعمالك وعروضك وأسعارك",
      "تقويم بالأيام المتاحة، فالعروسة تشوف إنك متاح في يوم فرحها",
      "تواصل مباشر مع العروسة على واتساب واتصال",
      "إحصائيات زيارات ملفك وضغطات التواصل",
    ],
  },
  steps: {
    title: "إزاي تبدأ",
    list: [
      {
        number: "01",
        title: "كلمنا على واتساب",
        description: "تواصل معنا مباشرة لنعرف تفاصيل خدمتك ونشاطك في بني سويف.",
      },
      {
        number: "02",
        title: "بنراجع ونجهّز حسابك",
        description: "فريق العمل يراجع بياناتك ويعد حسابك الرسمي على المنصة.",
      },
      {
        number: "03",
        title: "بتضيف شغلك ويظهر بعد المراجعة",
        description: "ترفع صور أعمالك وباقاتك وأيامك المتاحة، ويتم نشر ملفك فوراً.",
      },
    ],
  },
  pricing: {
    title: "الاشتراك",
    text: "الاشتراك سنوي، كلمنا وهنشرحلك التفاصيل.",
  },
  actions: {
    whatsappButton: "كلمنا على واتساب",
    whatsappPrefill: "أهلاً، حابب أنضم كمقدم خدمة على يوم الفرح",
    loginPrompt: "عندك حساب؟ سجّل دخولك",
    loginHref: "/login",
  },
} as const;
