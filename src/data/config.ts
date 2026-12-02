import type {
  AgeGroupId,
  CuisineId,
  DietTypeId,
  GenderId,
  HealthConditionId,
  PrepTimeId,
  RecipeOption,
  UserProfile,
} from '../types/nutridawn';

export const STORAGE_KEYS = {
  profile: 'nutridawn_v2_profile',
  language: 'nutridawn_v2_lang',
  savedRecipes: 'nutridawn_v2_saved_recipes',
  basket: 'nutridawn_v2_basket',
  heroSlideIndex: 'nutridawn_v2_hero_slide',
  heroQuoteIndex: 'nutridawn_v2_hero_quote',
} as const;

export const NUTRIDAWN_LOGO_URL = `${import.meta.env.BASE_URL}assets/aistudio/nutridawn-logo_64e00610.png`;

export const DEFAULT_PROFILE: UserProfile = {
  ageGroup: 'adult',
  gender: 'neutral',
  cuisine: 'bengali',
  dietType: 'vegetarian',
  maxPrepMinutes: 15,
  healthCondition: 'none',
  pantryInput: '',
};

export interface AgeGroupConfig {
  id: AgeGroupId;
  ageRange: string;
  labelEn: string;
  labelBn: string;
  baselineNutrientsEn: string;
  baselineNutrientsBn: string;
  textureNote: string;
}

export const AGE_GROUPS: AgeGroupConfig[] = [
  {
    id: 'kids',
    ageRange: '5–12 yrs',
    labelEn: 'Kids (5–12)',
    labelBn: 'শিশু (৫–১২ বছর)',
    baselineNutrientsEn:
      'Calcium, Iron, Brain-Healthy Fats & Complete Protein for steady growth and school focus',
    baselineNutrientsBn:
      'বৃদ্ধি ও পড়াশোনার মনোযোগের জন্য ক্যালসিয়াম, আয়রন ও সুষম প্রোটিন',
    textureNote: 'Kid-friendly, mild spices, bite-sized and colorful presentation',
  },
  {
    id: 'teen',
    ageRange: '13–19 yrs',
    labelEn: 'Teen (13–19)',
    labelBn: 'কিশোর-কিশোরী (১৩–১৯ বছর)',
    baselineNutrientsEn:
      'High Protein, Iron, Zinc, Calcium & Complex Carbs for active growth spurts and stamina',
    baselineNutrientsBn:
      'দ্রুত শারীরিক গঠন ও শক্তির জন্য উচ্চ প্রোটিন, আয়রন, জিঙ্ক ও জটিল শর্করা',
    textureNote: 'Filling, energizing, easy to eat before classes',
  },
  {
    id: 'young_adult',
    ageRange: '20–35 yrs',
    labelEn: 'Young Adult (20–35)',
    labelBn: 'তরুণ প্রাপ্তবয়স্ক (২০–৩৫ বছর)',
    baselineNutrientsEn:
      'Sustained-release Complex Carbs, Lean Protein, B-Vitamins & Magnesium for busy workdays',
    baselineNutrientsBn:
      'সারাদিনের কর্মক্ষমতার জন্য প্রোটিন, ভিটামিন বি-কমপ্লেক্স ও ম্যাগনেসিয়াম',
    textureNote: 'Quick-prep, portable or desk-friendly wholesome meals',
  },
  {
    id: 'adult',
    ageRange: '36–59 yrs',
    labelEn: 'Adult (36–59)',
    labelBn: 'প্রাপ্তবয়স্ক (৩৬–৫৯ বছর)',
    baselineNutrientsEn:
      'Soluble Dietary Fiber, Lean Protein, Potassium & Antioxidants for metabolic and heart wellness',
    baselineNutrientsBn:
      'বিপাকক্রিয়া ও হৃদযন্ত্রের সুস্থতার জন্য ফাইবার, প্রোটিন ও অ্যান্টিঅক্সিডেন্ট',
    textureNote: 'Balanced glycemic load, moderate healthy fats',
  },
  {
    id: 'senior',
    ageRange: '60+ yrs',
    labelEn: 'Senior (60+)',
    labelBn: 'প্রবীণ (৬০+ বছর)',
    baselineNutrientsEn:
      'Soft-textured Easily Digestible Protein, Vitamin D, Calcium, Potassium & Gut-friendly Fiber',
    baselineNutrientsBn:
      'সহজপাচ্য নরম প্রোটিন, ক্যালসিয়াম, পটাশিয়াম ও হজমসহায়ক ফাইবার',
    textureNote: 'Soft, easy-to-chew, gentle on digestion, low oil',
  },
];

export interface GenderConfig {
  id: GenderId;
  labelEn: string;
  labelBn: string;
  micronutrientFocusEn: string;
  micronutrientFocusBn: string;
}

export const GENDERS: GenderConfig[] = [
  {
    id: 'female',
    labelEn: 'Female',
    labelBn: 'মহিলা',
    micronutrientFocusEn:
      'Extra emphasis on Dietary Iron, Folate, Calcium & Vitamin B12',
    micronutrientFocusBn: 'আয়রন, ফলেট, ক্যালসিয়াম ও ভিটামিন বি-১২ সমৃদ্ধ উপাদান',
  },
  {
    id: 'male',
    labelEn: 'Male',
    labelBn: 'পুরুষ',
    micronutrientFocusEn:
      'Extra emphasis on Lean Protein, Zinc, Magnesium & Heart-Healthy Fiber',
    micronutrientFocusBn: 'চর্বিহীন প্রোটিন, জিঙ্ক, ম্যাগনেসিয়াম ও হৃদবান্ধব ফাইবার',
  },
  {
    id: 'neutral',
    labelEn: 'Prefer not to say',
    labelBn: 'উল্লেখ করতে অনিচ্ছুক',
    micronutrientFocusEn:
      'Balanced Micronutrients, Complete Plant/Animal Protein & Dietary Fiber',
    micronutrientFocusBn: 'সুষম মাইক্রোনিউট্রিয়েন্ট, প্রোটিন ও ফাইবার',
  },
];

export interface HealthConditionConfig {
  id: HealthConditionId;
  labelEn: string;
  labelBn: string;
  shortEn: string;
  shortBn: string;
}

export const HEALTH_CONDITIONS: HealthConditionConfig[] = [
  {
    id: 'none',
    labelEn: 'Just Everyday Wellness',
    labelBn: 'সাধারণ দৈনন্দিন সুস্বাস্থ্য',
    shortEn: 'Everyday Wellness',
    shortBn: 'দৈনন্দিন সুস্বাস্থ্য',
  },
  {
    id: 'diabetes',
    labelEn: 'Gentle on Blood Sugar (Low-GI)',
    labelBn: 'রক্তে শর্করা নিয়ন্ত্রণ (লো-জিআই)',
    shortEn: 'Low-GI Care',
    shortBn: 'লো-জিআই',
  },
  {
    id: 'hypertension',
    labelEn: 'Heart & Blood Pressure Care (Low-Salt)',
    labelBn: 'হৃদযন্ত্র ও রক্তচাপ যত্ন (কম লবণ)',
    shortEn: 'Low-Salt Care',
    shortBn: 'কম লবণ',
  },
  {
    id: 'acidity',
    labelEn: 'Light & Easy on Digestion',
    labelBn: 'সহজপাচ্য ও অ্যাসিডিটি-মুক্ত',
    shortEn: 'Gentle Digestion',
    shortBn: 'সহজপাচ্য',
  },
  {
    id: 'hormonal',
    labelEn: 'Hormonal & Thyroid Balance',
    labelBn: 'হরমোন ও থাইরয়েড ভারসাম্য',
    shortEn: 'Hormonal Balance',
    shortBn: 'হরমোন ভারসাম্য',
  },
  {
    id: 'weight_energy',
    labelEn: 'Weight & Steady Energy Balance',
    labelBn: 'ওজন ও দীর্ঘস্থায়ী শক্তি নিয়ন্ত্রণ',
    shortEn: 'Steady Energy',
    shortBn: 'ওজন ও শক্তি',
  },
];

export const CUISINES: { id: CuisineId; labelEn: string; labelBn: string }[] = [
  { id: 'bengali', labelEn: 'Bengali Home-Style', labelBn: 'বাঙালি ঘরোয়া খাবার' },
  { id: 'indian', labelEn: 'Pan-Indian Quick', labelBn: 'ভারতীয় জলখাবার' },
  { id: 'continental', labelEn: 'Continental Light', labelBn: 'কন্টিনেন্টাল' },
  { id: 'mix', labelEn: 'Any / Chef’s Mix', labelBn: 'সব ধরনের মিশ্রণ' },
];

export const DIET_TYPES: { id: DietTypeId; labelEn: string; labelBn: string }[] = [
  { id: 'vegetarian', labelEn: 'Vegetarian', labelBn: 'নিরামিষ' },
  { id: 'eggetarian', labelEn: 'Eggetarian', labelBn: 'ডিম সহ নিরামিষ' },
  { id: 'non_vegetarian', labelEn: 'Non-Vegetarian', labelBn: 'আমিষ' },
  { id: 'vegan', labelEn: 'Vegan (Plant-Only)', labelBn: 'সম্পূর্ণ উদ্ভিজ্জ (ভিগান)' },
];

export const PREP_TIMES: { id: PrepTimeId; labelEn: string; labelBn: string }[] = [
  { id: 5, labelEn: 'Up to 5 Mins (Express)', labelBn: '৫ মিনিটের মধ্যে (ঝটপট)' },
  { id: 10, labelEn: 'Up to 10 Mins', labelBn: '১০ মিনিটের মধ্যে' },
  { id: 15, labelEn: 'Up to 15 Mins', labelBn: '১৫ মিনিটের মধ্যে' },
  {
    id: 0,
    labelEn: 'No Time Bound (Weekend)',
    labelBn: 'সময়ের বাঁধন নেই (ছুটির সকাল)',
  },
];

export interface QuickCommerceProvider {
  id: 'blinkit' | 'zepto' | 'instamart' | 'bigbasket';
  name: string;
  tagline: string;
  buildUrl: (englishQuery: string) => string;
}

export const QUICK_COMMERCE_PROVIDERS: QuickCommerceProvider[] = [
  {
    id: 'blinkit',
    name: 'Blinkit',
    tagline: '10-min delivery',
    buildUrl: (q) => `https://blinkit.com/s/?q=${encodeURIComponent(q.trim())}`,
  },
  {
    id: 'zepto',
    name: 'Zepto',
    tagline: 'Fresh essentials',
    buildUrl: (q) => `https://www.zeptonow.com/search?query=${encodeURIComponent(q.trim())}`,
  },
  {
    id: 'instamart',
    name: 'Instamart',
    tagline: 'Swiggy groceries',
    buildUrl: (q) =>
      `https://www.swiggy.com/instamart/search?query=${encodeURIComponent(q.trim())}`,
  },
  {
    id: 'bigbasket',
    name: 'BigBasket',
    tagline: 'Pantry & farm fresh',
    buildUrl: (q) => `https://www.bigbasket.com/ps/?q=${encodeURIComponent(q.trim())}`,
  },
];

export const HEALTH_QUOTES: {
  en: string;
  bn: string;
  authorEn: string;
  authorBn: string;
}[] = [
  {
    en: 'Pairing plant-based iron from poha or greens with fresh vitamin C boosts iron absorption up to threefold.',
    bn: 'চিঁড়ে বা শাকসবজির আয়রনের সাথে সামান্য লেবুর রস (ভিটামিন সি) মেশালে শরীরে আয়রন শোষণ তিনগুণ পর্যন্ত বেড়ে যায়।',
    authorEn: 'ICMR–NIN Morning Nutrition Insight',
    authorBn: 'আইসিএমআর–এনআইএন পুষ্টি তথ্য',
  },
  {
    en: 'Starting the morning with 12–18g of protein alongside soluble fiber keeps blood glucose steady through midday.',
    bn: 'সকালে ১২–১৮ গ্রাম প্রোটিনের সাথে পর্যাপ্ত ফাইবার রাখলে দুপুর পর্যন্ত রক্তে শর্করা ও শক্তি স্থিতিশীল থাকে।',
    authorEn: 'WHO Balanced Plate Principle',
    authorBn: 'ডব্লিউএইচও সুষম খাদ্য নীতি',
  },
  {
    en: 'Seasoning warm breakfasts with roasted cumin, curry leaves, and lemon lets you cut sodium without losing flavor.',
    bn: 'ভাজা জিরে, কারিপাতা ও লেবুর ব্যবহারে লবণ কমিয়েও সকালের জলখাবার দারুণ সুস্বাদু রাখা যায়।',
    authorEn: 'Heart-Smart Kitchen Note',
    authorBn: 'হৃদবান্ধব রান্নাঘর টিপস',
  },
  {
    en: 'Fermented foods like curd, idli, or dosa batter support gut microbiome diversity right at the start of the day.',
    bn: 'টক দই, ইডলি বা ধোসার মতো ফার্মেন্টেড খাবার দিনের শুরুতেই অন্ত্রের সুস্বাস্থ্য ও হজমশক্তি বাড়ায়।',
    authorEn: 'Gut & Digestive Wellness Guide',
    authorBn: 'হজম ও অন্ত্রের সুস্থতা নির্দেশিকা',
  },
  {
    en: 'Whole pulses like moong dal and roasted chana sattu release glucose gradually, making mornings gentler for diabetics.',
    bn: 'মুগ ডাল ও ছোলার ছাতুর মতো গোটা শস্য ধীরে ধীরে শর্করা ছাড়ে, যা ডায়াবেটিস রোগীদের সকালের জন্য অত্যন্ত নিরাপদ।',
    authorEn: 'Low-GI Culinary Guideline',
    authorBn: 'লো-জিআই পুষ্টি নির্দেশিকা',
  },
  {
    en: 'A handful of soaked almonds or flaxseeds alongside your breakfast adds omega-3 fats that support heart and brain health.',
    bn: 'সকালের জলখাবারের সাথে কয়েকটি ভেজানো কাঠবাদাম বা ভাজা তিসি হৃদযন্ত্র ও মস্তিষ্কের জন্য উপকারী ওমেগা-৩ জোগায়।',
    authorEn: 'IMA Everyday Wellness Tip',
    authorBn: 'আইএমএ দৈনন্দিন স্বাস্থ্য টিপস',
  },
  {
    en: 'Keeping morning salt below a quarter teaspoon and adding potassium-rich spinach or cucumber helps maintain calm blood pressure.',
    bn: 'সকালের খাবারে লবণ এক-চতুর্থাংশ চামচের নিচে রেখে পালং বা শসা যোগ করলে রক্তচাপ স্বাভাবিক রাখতে সাহায্য করে।',
    authorEn: 'DASH Morning Balance Principle',
    authorBn: 'ড্যাশ (DASH) রক্তচাপ যত্ন নীতি',
  },
  {
    en: 'Warm, lightly cooked grains like daliya or suji upma are gentle on sensitive stomachs across both kids and seniors.',
    bn: 'হালকা গরম ডালিয়া বা সুজির উপমা শিশু থেকে প্রবীণ—সবার হজমের জন্যই সহজপাচ্য ও আরামদায়ক।',
    authorEn: 'All-Age Kitchen Comfort Note',
    authorBn: 'সর্ববয়সী সহজপাচ্য পুষ্টি তথ্য',
  },
];

// Verified Copyleft (CC-BY-SA / Public Domain) Wikimedia Commons Food Photography
export const STUDIO_IMAGES = {
  hero: 'https://commons.wikimedia.org/wiki/Special:FilePath/Poha_snack.jpg?width=900',
  bengali: 'https://commons.wikimedia.org/wiki/Special:FilePath/Aloo_Paratha_also_known_as_Batatay_Jo_Phulko.jpg?width=900',
  poha_upma: 'https://commons.wikimedia.org/wiki/Special:FilePath/Kanda_Poha.jpg?width=900',
  chilla_pancake: 'https://commons.wikimedia.org/wiki/Special:FilePath/Besan_cheela.jpg?width=900',
  doi_chira_bowl: 'https://commons.wikimedia.org/wiki/Special:FilePath/Dahi_Chura.jpg?width=900',
  khichdi_daliya: 'https://commons.wikimedia.org/wiki/Special:FilePath/Moong_Dal_Khichdi.jpg?width=900',
  idli_dosa: 'https://commons.wikimedia.org/wiki/Special:FilePath/Idli_Sambar.jpg?width=900',
  sprout_paneer_bowl: 'https://commons.wikimedia.org/wiki/Special:FilePath/Sprouted_moong_salad.jpg?width=900',
  sattu_toast: 'https://commons.wikimedia.org/wiki/Special:FilePath/Avocado_toast_with_poached_egg.jpg?width=900',
  eggs_toast: 'https://commons.wikimedia.org/wiki/Special:FilePath/Masala_Omelette.jpg?width=900',
  sweet_oats_bowl: 'https://commons.wikimedia.org/wiki/Special:FilePath/Oatmeal_with_berries.jpg?width=900',
  paratha_dal: 'https://commons.wikimedia.org/wiki/Special:FilePath/Aloo_Paratha_also_known_as_Batatay_Jo_Phulko.jpg?width=900',
} as const;

export const HERO_SHOWCASE_SLIDES = [
  {
    src: STUDIO_IMAGES.hero,
    altEn: 'Sunlit morning table with vegetable poha, poached egg on multigrain toast, fresh fruit, and tea',
    captionEn: 'Sunlit Morning Spread · Balanced Macros',
    captionBn: 'সকালের সুষম জলখাবার · পরিমিত পুষ্টি',
    timeRange: '5 – 30 min',
  },
  {
    src: STUDIO_IMAGES.doi_chira_bowl,
    altEn: 'Bengali morning bowl of creamy curd-soaked flattened rice with sliced banana, flaxseeds, and almonds',
    captionEn: 'Bengali Home-Style · Probiotic & Fiber-Rich',
    captionBn: 'বাঙালি ঘরোয়া সকাল · প্রোবায়োটিক ও ফাইবার সমৃদ্ধ',
    timeRange: '5 – 10 min',
  },
  {
    src: STUDIO_IMAGES.poha_upma,
    altEn: 'Fluffy vegetable poha and savory upma with green peas, carrots, roasted peanuts, and lime',
    captionEn: 'Savory Poha & Upma · Light & Iron-Rich',
    captionBn: 'চিঁড়ের পোলাও ও উপমা · হালকা ও আয়রন সমৃদ্ধ',
    timeRange: '10 – 15 min',
  },
  {
    src: STUDIO_IMAGES.chilla_pancake,
    altEn: 'Golden savory besan and spinach chilla with mint chutney and spiced curd',
    captionEn: 'Pan-Indian Protein · Low-GI & Low-Salt',
    captionBn: 'ভারতীয় প্রোটিন পদ · লো-জিআই ও কম লবণ',
    timeRange: '10 – 15 min',
  },
  {
    src: STUDIO_IMAGES.eggs_toast,
    altEn: 'Soft poached eggs on seeded multigrain toast with sautéed baby spinach and cherry tomatoes',
    captionEn: 'Express Protein Plate · Complete Amino Profile',
    captionBn: 'ঝটপট প্রোটিন প্লেট · সম্পূর্ণ অ্যামিনো অ্যাসিড',
    timeRange: '5 – 10 min',
  },
  {
    src: STUDIO_IMAGES.sweet_oats_bowl,
    altEn: 'Warm spiced rolled oats and chia bowl with toasted almonds, pumpkin seeds, and fresh fruit',
    captionEn: 'Heart-Smart Warm Bowl · Soluble Beta-Glucan',
    captionBn: 'হৃদবান্ধব ওয়ার্ম বোল · সলিউবল ফাইবার',
    timeRange: '8 – 12 min',
  },
  {
    src: STUDIO_IMAGES.paratha_dal,
    altEn: 'Wholesome whole-wheat stuffed paratha with light chholar dal and crisp cucumber salad',
    captionEn: 'Weekend Heritage Classic · All-Age Comfort',
    captionBn: 'ছুটির সকালের ঐতিহ্য · সর্ববয়সী সুষম খাবার',
    timeRange: '20 – 30 min',
  },
] as const;

const VISUAL_CATEGORY_MAP: Record<string, string> = {
  poha_upma: STUDIO_IMAGES.poha_upma,
  chilla_pancake: STUDIO_IMAGES.chilla_pancake,
  doi_chira_bowl: STUDIO_IMAGES.doi_chira_bowl,
  khichdi_daliya: STUDIO_IMAGES.khichdi_daliya,
  idli_dosa: STUDIO_IMAGES.idli_dosa,
  sprout_paneer_bowl: STUDIO_IMAGES.sprout_paneer_bowl,
  sattu_toast: STUDIO_IMAGES.sattu_toast,
  eggs_toast: STUDIO_IMAGES.eggs_toast,
  sweet_oats_bowl: STUDIO_IMAGES.sweet_oats_bowl,
  paratha_dal: STUDIO_IMAGES.paratha_dal,
};

function classifyDishText(text: string): string | null {
  const s = text.toLowerCase();

  if (
    /(dahi|doi|curd|yogurt|দই)/.test(s) &&
    /(chira|chire|chide|poha|চিঁড়ে|চিড়ে|flax|banana|guava|fruit|bowl|parfait|chia)/.test(s)
  ) {
    return STUDIO_IMAGES.doi_chira_bowl;
  }

  if (
    /(chilla|cheela|chila|puda|pudla|pesarattu|uttapam|dhirde|thalipeeth|crepe|pancake|gola\s*ruti|গোলা\s*রুটি|চিল্লা|চিলা|সরুচাকলি|পাটিসাপটা)/.test(
      s
    )
  ) {
    return STUDIO_IMAGES.chilla_pancake;
  }

  if (/(idli|dosa|dhokla|khaman|appam|paniyaram|handvo|ইডলি|ধোসা|ধোকলা)/.test(s)) {
    return STUDIO_IMAGES.idli_dosa;
  }

  if (
    /(egg|omelet|omlet|poach|shakshuka|frittata|dim\b|ডিম)/.test(s) &&
    !/eggless/.test(s)
  ) {
    return STUDIO_IMAGES.eggs_toast;
  }

  if (/(khichdi|khichuri|daliya|dalia|broken[- ]wheat|cracked[- ]wheat|pongal|খিচুড়ি|ডালিয়া)/.test(s)) {
    return STUDIO_IMAGES.khichdi_daliya;
  }

  if (
    /(poha|upma|polao|pulao|chira|chire|chirer|suji|rava|semolina|vermicelli|sevai|jhalmuri|muri|চিঁড়ে|চিঁড়ের|পোলাও|উপমা|সুজি)/.test(
      s
    ) &&
    !/(sweet\s+suji|halwa|sheera|payesh|kheer)/.test(s)
  ) {
    return STUDIO_IMAGES.poha_upma;
  }

  if (
    /(oat|oats|ওটস)/.test(s) &&
    /(savory|savoury|masala|veg|vegetable|spinach|palak|mustard|sarson|peas|pepper|cumin|jeera|curry|onion|tomato|সবজি|মশলা)/.test(
      s
    )
  ) {
    return STUDIO_IMAGES.khichdi_daliya;
  }

  if (
    /(sprout|chaat|salad|ghugni|chana\s+bowl|chickpea|kala\s+chana|tofu\s+scramble|অঙ্কুরিত|স্যালাড|চাট|ঘুগনি)/.test(
      s
    )
  ) {
    return STUDIO_IMAGES.sprout_paneer_bowl;
  }

  if (
    /(sattu\s*(drink|cooler|sharbat)|chhatu|ছাতুর\s*শরবত|শরবত|smoothie|toast|sandwich|paneer\s*bhurji|ছানা\s*ভুর্জি|টোস্ট|স্যান্ডউইচ|avocado|hummus)/.test(
      s
    )
  ) {
    return STUDIO_IMAGES.sattu_toast;
  }

  if (
    /(paratha|porota|roti|ruti|thepla|luchi|puri|kochuri|radhaballabhi|wrap|roll|torkari|chholar\s+dal|dal\s+tadka|পরোটা|রুটি|লুচি|রোল|তরকারি|ছোলার\s+ডাল)/.test(
      s
    )
  ) {
    return STUDIO_IMAGES.paratha_dal;
  }

  if (
    /(oat|oats|chia|porridge|muesli|granola|berry|berries|fig|apple|ragi|millet|cinnamon|quinoa\s+bowl|পোরিজ|রাগি|ওটস|চিয়া)/.test(
      s
    )
  ) {
    return STUDIO_IMAGES.sweet_oats_bowl;
  }

  if (/(dahi|doi|curd|yogurt|দই)/.test(s)) {
    return STUDIO_IMAGES.doi_chira_bowl;
  }

  if (/(paneer|chhena|ছানা|পনির)/.test(s)) {
    return STUDIO_IMAGES.sprout_paneer_bowl;
  }
  if (/(chicken|fish|tuna|চিকেন|মাছ)/.test(s)) {
    return STUDIO_IMAGES.paratha_dal;
  }

  return null;
}

export function resolveDishImage(
  recipe: Pick<
    RecipeOption,
    'photoKeywords' | 'title' | 'subtitle' | 'categoryTag' | 'prepMinutes' | 'visualCategory'
  >,
  fallbackIndex = 0
): string {
  const titleMatch = classifyDishText(recipe.title || '');
  if (titleMatch) return titleMatch;

  if (recipe.visualCategory && VISUAL_CATEGORY_MAP[recipe.visualCategory]) {
    return VISUAL_CATEGORY_MAP[recipe.visualCategory];
  }

  const combinedMatch = classifyDishText(
    `${recipe.title || ''} ${recipe.subtitle || ''} ${recipe.photoKeywords || ''}`
  );
  if (combinedMatch) return combinedMatch;

  if (recipe.prepMinutes >= 20) {
    return STUDIO_IMAGES.paratha_dal;
  }

  const rotation = [
    STUDIO_IMAGES.poha_upma,
    STUDIO_IMAGES.chilla_pancake,
    STUDIO_IMAGES.doi_chira_bowl,
    STUDIO_IMAGES.khichdi_daliya,
    STUDIO_IMAGES.sprout_paneer_bowl,
    STUDIO_IMAGES.sattu_toast,
  ];
  return rotation[fallbackIndex % rotation.length];
}

// Live Copyleft Image Search via Wikimedia Commons API (CC-BY-SA / Public Domain)
const COMMONS_IMAGE_CACHE = new Map<string, string>();

export async function fetchCopyleftDishImage(
  recipe: Pick<
    RecipeOption,
    'photoKeywords' | 'title' | 'subtitle' | 'categoryTag' | 'prepMinutes' | 'visualCategory'
  >,
  fallbackIndex = 0
): Promise<string> {
  const rawQuery = (recipe.photoKeywords || recipe.title || '').trim();
  const cacheKey = rawQuery.toLowerCase();
  if (cacheKey && COMMONS_IMAGE_CACHE.has(cacheKey)) {
    return COMMONS_IMAGE_CACHE.get(cacheKey)!;
  }

  const fallback = resolveDishImage(recipe, fallbackIndex);
  if (!rawQuery) return fallback;

  try {
    const searchQuery = `${rawQuery} food dish`;
    const apiUrl = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
      searchQuery
    )}&gsrnamespace=6&gsrlimit=5&prop=imageinfo&iiprop=url&iiurlwidth=800&format=json&origin=*`;

    const res = await fetch(apiUrl);
    if (!res.ok) return fallback;

    const data = await res.json();
    const pages = Object.values(data?.query?.pages || {}) as Array<{
      title?: string;
      imageinfo?: Array<{ thumburl?: string; url?: string }>;
    }>;

    const validPhoto = pages.find((p) => {
      const title = (p.title || '').toLowerCase();
      const url = p.imageinfo?.[0]?.thumburl || p.imageinfo?.[0]?.url || '';
      return (
        url &&
        /\.(jpg|jpeg|png|webp)$/i.test(title) &&
        !/logo|icon|map|diagram|flag|chart/i.test(title)
      );
    });

    const chosenUrl =
      validPhoto?.imageinfo?.[0]?.thumburl ||
      validPhoto?.imageinfo?.[0]?.url ||
      fallback;

    COMMONS_IMAGE_CACHE.set(cacheKey, chosenUrl);
    return chosenUrl;
  } catch {
    return fallback;
  }
}
