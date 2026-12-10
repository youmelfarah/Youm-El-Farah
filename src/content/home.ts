/**
 * Home Page Content
 */

export interface HeroWheelGroupPalette {
  ringColor: string;
  heroTint: string;
  numberColor: string;
}

export const HERO_WHEEL_PALETTE: readonly HeroWheelGroupPalette[] = [
  { ringColor: "#E8798F", heroTint: "#FBD9DF", numberColor: "#2B1633" },
  { ringColor: "#F2896B", heroTint: "#FFE1D1", numberColor: "#2B1633" },
  { ringColor: "#F2B84B", heroTint: "#FFF0C2", numberColor: "#2B1633" },
  { ringColor: "#6DB596", heroTint: "#D8F0E3", numberColor: "#2B1633" },
  { ringColor: "#55B3BE", heroTint: "#D3EEF0", numberColor: "#2B1633" },
  { ringColor: "#A38AD4", heroTint: "#E6DDF6", numberColor: "#2B1633" },
  { ringColor: "#8E4A9E", heroTint: "#F3D6EC", numberColor: "#FFFFFF" },
] as const;

export interface HeroWheelCategory {
  slug: string;
  label: string;
  subtitle: string;
  image: string;
  ringColor: string;
  heroTint: string;
  numberColor: string;
}

const RAW_HERO_WHEEL_GROUPS = [
  {
    slug: "venues",
    label: "القاعات",
    subtitle: "قاعات أفراح وكوشة فاخرة لليلة العمر",
    image: "/images/hero-wheel/venues.webp",
  },
  {
    slug: "photo-session-locations",
    label: "أماكن السيشنز",
    subtitle: "لوكيشنز تصوير خارجية وداخلية مميزة",
    image: "/images/hero-wheel/photo-sessions.webp",
  },
  {
    slug: "hotels",
    label: "الفنادق",
    subtitle: "أجنحة تجهيز العروسين وإقامة راقية",
    image: "/images/hero-wheel/hotels.webp",
  },
  {
    slug: "photographer",
    label: "المصورين",
    subtitle: "توثيق أجمل لحظات فرحك بعدسة محترفة",
    image: "/images/hero-wheel/photographers.webp",
  },
  {
    slug: "makeup-artist",
    label: "الميكب أرتيست",
    subtitle: "إطلالة عروسة ساحرة ومميزة في يومك",
    image: "/images/hero-wheel/makeup-artists.webp",
  },
  {
    slug: "decorations",
    label: "ديكوريشنز",
    subtitle: "كوشة وزهور وتنسيق قاعات بذوق رفيع",
    image: "/images/hero-wheel/decorations.webp",
  },
] as const;

export const HERO_WHEEL_CATEGORIES: HeroWheelCategory[] = RAW_HERO_WHEEL_GROUPS.map(
  (group, index) => ({
    ...group,
    ...HERO_WHEEL_PALETTE[index],
  })
);

export const homeContent = {
  seo: {
    title: "يوم الفرح | دليل خدمات الأفراح في بني سويف",
    description:
      "قاعات وتصوير وميك أب وتجهيزات، كلها من بني سويف. شوفي المتاح في يوم فرحك، وقارني الأعمال والأسعار، وكلمي مقدم الخدمة مباشرة على واتساب.",
  },
  hero: {
    eyebrow: "BENI SUEF · WEDDINGS",
    title: "كل تفاصيل يوم فرحك، في مكان واحد",
    paragraph:
      "قاعات وتصوير وميك أب وتجهيزات، كلها من بني سويف. شوفي المتاح في يوم فرحك، وقارني الأعمال والأسعار، وكلمي مقدم الخدمة مباشرة على واتساب.",
    searchCard: {
      allCategories: "كل الخدمات",
      categoryPlaceholder: "اختاري نوع الخدمة",
      datePlaceholder: "اختاري تاريخ الفرح",
      submitButton: "شوفي المتاح",
    },
  },
  servicesIndex: {
    eyebrow: "SERVICES",
    title: "الخدمات",
    emptyState: "بنجهّز أول مقدمي الخدمة، ارجعي قريب.",
    providerCountSuffix: "مقدمين",
  },
  howItWorks: {
    eyebrow: "HOW IT WORKS",
    title: "إزاي بتجهزي معانا",
    steps: [
      {
        number: "01",
        title: "اختاري يوم فرحك",
        description: "اعرضي المتاح بس في اليوم ده من غير ما تتصلي بعشرين حد.",
      },
      {
        number: "02",
        title: "قارني براحتك",
        description: "الأعمال والعروض والأسعار في صفحة واحدة لكل مقدم خدمة.",
      },
      {
        number: "03",
        title: "كلمي مقدم الخدمة مباشرة",
        description: "واتساب أو اتصال، من غير وسيط ومن غير رسوم عليكِ.",
      },
    ],
  },
  latestProviders: {
    titleDefault: "أحدث المنضمين",
    titleTopRated: "الأعلى تقييماً",
    viewAll: "عرض كل الخدمات",
  },
  forProviders: {
    title: "عندك خدمة أفراح في بني سويف؟",
    paragraph:
      "انضم ليوم الفرح وخلّي العرايس يوصلولك مباشرة، بأعمالك وأسعارك وأيامك المتاحة.",
    button: "اعرف أكتر",
    buttonHref: "/join",
  },
} as const;
