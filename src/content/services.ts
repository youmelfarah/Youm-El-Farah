/**
 * Services listing content: the opening band of /services and each category page.
 */

export interface ListingIntro {
  description: string;
  image: string;
  imageAlt: string;
  /** CSS object-position that keeps the subject inside a wide, short crop */
  focus: string;
  tint: "blush" | "peach" | "mint" | "sky" | "butter";
}

const HOME = "/images/home";
const WHEEL = "/images/hero-wheel";
const JOURNEY = "/demo-images/journey";

export const servicesContent = {
  title: "كل خدمات الفرح في بني سويف",
  intro: {
    description: "اختاري القسم اللي محتاجاه، وقارني الشغل والأسعار، وشوفي مين فاضي في يومك.",
    image: `${HOME}/kosha-white.webp`,
    imageAlt: "كوشة بيضا عليها ورد وستاير وإضاءة دافية",
    focus: "50% 62%",
    tint: "peach",
  } satisfies ListingIntro as ListingIntro,
};

const CATEGORY_INTROS: Record<string, ListingIntro> = {
  venues: {
    description: "شوفي صور كل قاعة وأسعارها، واعرفي إذا كانت فاضية في يومك قبل ما تكلميهم.",
    image: `${HOME}/venue-flower-arch.webp`,
    imageAlt: "قاعة فرح مدخلها قوس ورد أحمر وأبيض",
    focus: "50% 50%",
    tint: "butter",
  },
  "wedding-planner": {
    description: "حد يرتب معاكي تفاصيل اليوم من أوله لآخره.",
    image: `${JOURNEY}/05-wedding-hall.webp`,
    imageAlt: "قاعة واسعة ترابيزاتها جاهزة للمعازيم",
    focus: "50% 72%",
    tint: "mint",
  },
  photographer: {
    description: "اتفرجي على شغل كل مصور، واختاري الستايل اللي شبهكم.",
    image: `${WHEEL}/photographers.webp`,
    imageAlt: "إيد ماسكة كاميرا والشمس وراها",
    focus: "50% 45%",
    tint: "sky",
  },
  videographer: {
    description: "فيديو الفرح اللي هتتفرجوا عليه كل سنة. قارني الشغل والأسعار.",
    image: `${HOME}/dancing-couple.webp`,
    imageAlt: "عريس بيلفّ عروسته وهي بتضحك",
    focus: "50% 70%",
    tint: "sky",
  },
  "media-coverage": {
    description: "تغطية يومك أول بأول للسوشيال ميديا.",
    image: `${WHEEL}/photographers.webp`,
    imageAlt: "إيد ماسكة كاميرا والشمس وراها",
    focus: "50% 45%",
    tint: "butter",
  },
  "makeup-artist": {
    description: "شوفي شغل كل ميك أب أرتيست على عرايس قبلك، وقارني الأسعار.",
    image: `${HOME}/makeup.webp`,
    imageAlt: "ميك أب أرتيست بتحط بلاشر لعروسة",
    focus: "50% 36%",
    tint: "blush",
  },
  "hair-artist": {
    description: "تسريحة الفرح والطرحة. شوفي الشغل واحجزي يومك بدري.",
    image: `${JOURNEY}/02-getting-ready.webp`,
    imageAlt: "عروسة شعرها مرفوع وبتجهز لفرحها",
    focus: "50% 22%",
    tint: "peach",
  },
  mazoon: {
    description: "كلمي المأذون بنفسك، واتفقي على ميعاد ومكان كتب الكتاب.",
    image: `${JOURNEY}/04a-katb-ketab-hands.webp`,
    imageAlt: "إيد عروسة وعريسها لابسين الدبل",
    focus: "50% 52%",
    tint: "mint",
  },
  hotels: {
    description: "أوضة تجهزي فيها يوم الفرح، أو ليلة ليكم بعده.",
    image: `${WHEEL}/hotels.webp`,
    imageAlt: "أوضة فندق بسرير كبير وإضاءة دافية",
    focus: "50% 58%",
    tint: "butter",
  },
  "photo-session-locations": {
    description: "أماكن للسيشن جوه بني سويف وحواليها. شوفي الصور قبل ما تروحي.",
    image: `${HOME}/session-golden-hour.webp`,
    imageAlt: "عروسة رافعة بوكيه الورد وعريسها جنبها وقت الغروب",
    focus: "50% 45%",
    tint: "peach",
  },
  atelier: {
    description: "فساتين الفرح والخطوبة. شوفي الموديلات والأسعار قبل ما تنزلي تقيسي.",
    image: `${HOME}/hero-couple.webp`,
    imageAlt: "عروسة لابسة فستان دانتيل وطرحة طويلة",
    focus: "50% 12%",
    tint: "blush",
  },
  decorations: {
    description: "كوشة وورد وترابيزات. اختاري الشكل اللي في خيالك واعرفي سعره.",
    image: `${WHEEL}/decorations.webp`,
    imageAlt: "ترابيزة فرح عليها ورد في فازات صغيرة",
    focus: "50% 55%",
    tint: "mint",
  },
  "dress-accessories": {
    description: "تيجان وطرح وكل اللي بيكمّل الفستان.",
    image: `${JOURNEY}/03-photo-session.webp`,
    imageAlt: "عروسة لابسة تاج وعريسها حاضنها",
    focus: "50% 12%",
    tint: "sky",
  },
  flowers: {
    description: "بوكيه العروسة وورد الفرح. شوفي الشغل واطلبي اللي يليق على فستانك.",
    image: `${HOME}/florist-hands.webp`,
    imageAlt: "إيدين بتنسق ورد أبيض وأحمر",
    focus: "50% 50%",
    tint: "blush",
  },
  "wedding-car": {
    description: "عربية الزفة بزينتها. اختاري العربية واتأكدي إنها فاضية في يومك.",
    image: `${JOURNEY}/06-wedding-car-alt.webp`,
    imageAlt: "عربية كلاسيك بيضا متزينة بالورد",
    focus: "50% 55%",
    tint: "peach",
  },
};

export function getCategoryIntro(slug: string): ListingIntro {
  return (
    CATEGORY_INTROS[slug] ?? {
      ...servicesContent.intro,
      description: "قارني الشغل والأسعار، وشوفي مين فاضي في يومك.",
    }
  );
}
