/**
 * Navigation Content - Public Header & Footer
 */

export const navigationContent = {
  header: {
    links: [
      { href: "/", label: "الرئيسية" },
      { href: "/services", label: "الخدمات" },
      { href: "/about", label: "من نحن" },
      { href: "/contact", label: "تواصل معنا" },
    ],
    actions: {
      join: "انضم كمقدم خدمة",
      login: "تسجيل الدخول",
      logout: "تسجيل الخروج",
      adminDashboard: "لوحة الإدارة",
      providerDashboard: "لوحة مقدم الخدمة",
      myAccount: "حسابي",
      favorites: "المفضلة",
      myReviews: "تقييماتي",
    },
  },
  footer: {
    about:
      "قاعات ومصورين وميك أب وأتيليهات من بني سويف والمراكز اللي حواليها. بتشوفي الشغل والسعر، وبتتفقي مع صاحب الخدمة بنفسك.",
    whatsapp: "عندك سؤال؟ ابعتيلنا واتساب",
    groups: [
      {
        title: "للعروسة",
        links: [
          { href: "/services", label: "كل الخدمات" },
          { href: "/services/venues", label: "القاعات" },
          { href: "/services/photographer", label: "مصور فوتوغرافي" },
          { href: "/services/makeup-artist", label: "ميك أب أرتيست" },
          { href: "/services/atelier", label: "الأتيليه" },
        ],
      },
      {
        title: "يوم الفرح",
        links: [
          { href: "/about", label: "من نحن" },
          { href: "/contact", label: "تواصل معنا" },
          { href: "/join", label: "انضم كمقدم خدمة" },
          { href: "/login", label: "تسجيل الدخول" },
        ],
      },
    ],
    bottom: {
      privacy: "الخصوصية",
      terms: "الشروط والأحكام",
      copyright: "يوم الفرح",
    },
  },
} as const;
