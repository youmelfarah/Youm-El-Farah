/**
 * Home Page Content
 */

export interface FeaturedCategory {
  slug: string;
  label: string;
  subtitle: string;
  image: string;
  /** CSS object-position that keeps the subject inside a tall, narrow crop */
  focus: string;
}

export const FEATURED_CATEGORIES: readonly FeaturedCategory[] = [
  {
    slug: "venues",
    label: "القاعات",
    subtitle: "قاعات أفراح وكوشة فاخرة لليلة العمر",
    image: "/images/hero-wheel/venues.webp",
    focus: "50% 60%",
  },
  {
    slug: "photo-session-locations",
    label: "أماكن السيشنز",
    subtitle: "لوكيشنز تصوير خارجية وداخلية مميزة",
    image: "/images/hero-wheel/photo-sessions.webp",
    focus: "52% 40%",
  },
  {
    slug: "hotels",
    label: "الفنادق",
    subtitle: "أجنحة تجهيز العروسين وإقامة راقية",
    image: "/images/hero-wheel/hotels.webp",
    focus: "35% 50%",
  },
  {
    slug: "photographer",
    label: "المصورين",
    subtitle: "توثيق أجمل لحظات فرحك بعدسة محترفة",
    image: "/images/hero-wheel/photographers.webp",
    focus: "45% 50%",
  },
  {
    slug: "makeup-artist",
    label: "الميكب أرتيست",
    subtitle: "إطلالة عروسة ساحرة ومميزة في يومك",
    image: "/images/hero-wheel/makeup-artists.webp",
    focus: "78% 40%",
  },
  {
    slug: "decorations",
    label: "ديكوريشنز",
    subtitle: "كوشة وزهور وتنسيق قاعات بذوق رفيع",
    image: "/images/hero-wheel/decorations.webp",
    focus: "50% 50%",
  },
];

export const homeContent = {
  seo: {
    title: "يوم الفرح | دليل خدمات الأفراح في بني سويف",
    description:
      "قاعات وتصوير وميك أب وتجهيزات، كلها من بني سويف. شوفي المتاح في يوم فرحك، وقارني الأعمال والأسعار، وكلمي مقدم الخدمة مباشرة على واتساب.",
  },
  hero: {
    titleLines: ["كل تفاصيل يوم فرحك،", "في مكان واحد"],
    paragraph:
      "قاعات وتصوير وميك أب وفساتين من بني سويف. اختاري يومك وشوفي مين فاضي فيه.",
    imageAlt: "عروسة بتاج وفستان أبيض وعريسها حاضنها",
    searchCard: {
      allCategories: "كل الخدمات",
      categoryPlaceholder: "اختاري نوع الخدمة",
      datePlaceholder: "اختاري تاريخ الفرح",
      submitButton: "شوفي المتاح",
    },
  },
  servicesIndex: {
    title: "هتبدئي بإيه؟",
    more: "وكمان",
    emptyState: "بنجهّز أول مقدمي الخدمة، ارجعي قريب.",
    providerCountSuffix: "مقدمين",
  },
  howItWorks: {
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
  shareList: {
    title: "اختاري مع اللي بتحبيهم",
    paragraph:
      "احفظي اللي عجبك في المفضلة، وابعتي القايمة كلها لماما أو لصحباتك على واتساب بلينك واحد.",
    button: "افتحي المفضلة",
    imageAlt: "ترابيزة فرح عليها ورد في فازات صغيرة",
  },
  forProviders: {
    title: "عندك خدمة أفراح في بني سويف؟",
    paragraph:
      "انضم ليوم الفرح وخلّي العرايس يوصلولك مباشرة، بأعمالك وأسعارك وأيامك المتاحة.",
    button: "اعرف أكتر",
    buttonHref: "/join",
  },
} as const;
