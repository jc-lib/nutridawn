import type {
  ApiSettings,
  GuardrailStats,
  Language,
  RecipeOption,
  UserProfile,
} from '../types/nutridawn';
import { getCuratedFallbackRecipes } from '../data/curatedFallbacks';

const DEFAULT_CLOUDFLARE_WORKER_URL = 'https://nutridawn-api.clbrsnc.workers.dev';
const DEFAULT_GROQ_MODEL = 'openai/gpt-oss-120b';
const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite';
const GUARDRAIL_STATS_KEY = 'nutridawn_guardrail_stats';
const API_SETTINGS_KEY = 'nutridawn_api_settings_v1';

const NON_EDIBLE_PANTRY_PATTERN =
  /\b(cement|concrete|mortar|plaster|brick|bricks|gravel|quicklime|slaked\s+lime|chuna|soil|mud|dirt|clay|ash|charcoal|coal|glass|broken\s+glass|plastic|polythene|thermocol|styrofoam|bleach|detergent|soap|shampoo|phenyl|acid|battery|batteries|metal|iron|steel|copper|aluminium|aluminum|nail|screw|wire|paper|cardboard|sand|stone|pebble|chalk|chemical|poison|pesticide|fertilizer|wood|sawdust|paint|varnish|glue|adhesive|rubber|cloth|fabric|sponge|leather|ink|medicine|tablet|pill|capsule|kerosene|petrol|diesel|alcohol|tobacco|cigarette|সিমেন্ট|কংক্রিট|ইট|মাটি|কাদা|ছাই|কয়লা|কাঁচ|প্লাস্টিক|সাবান|ব্লিচ|ফিনাইল|অ্যাসিড|ব্যাটারি|লোহা|তার|কাগজ|বালি|পাথর|চক|বিষ|কাঠ|রঙ|আঠা|রাবার|কাপড়|ওষুধ|ট্যাবলেট|কেরোসিন|পেট্রোল)\b/i;

const RECOGNIZED_CULINARY_PATTERN =
  /\b(oat|oats|rice|poha|chira|chire|muri|puffed\s+rice|wheat|atta|maida|suji|semolina|rava|daliya|dalia|millet|ragi|jowar|bajra|quinoa|corn|maize|besan|gram\s+flour|sattu|chhatu|bread|toast|roti|ruti|noodle|pasta|vermicelli|sewai|dal|lentil|moong|mung|masoor|chana|chickpea|rajma|bean|beans|pea|peas|matar|soy|soya|tofu|sprout|milk|curd|yogurt|yoghurt|dahi|doi|paneer|chhena|chenna|cheese|butter|ghee|cream|buttermilk|chaas|ghol|egg|eggs|dim|chicken|fish|mach|prawn|mutton|meat|potato|aloo|alu|onion|peyaj|tomato|tamatar|cucumber|shosha|carrot|gajor|spinach|palak|palong|cabbage|cauliflower|broccoli|capsicum|pepper|chili|chilli|lonka|ginger|ada|garlic|rosun|lemon|lime|lebu|coriander|dhania|dhone|mint|pudina|curry\s+leaf|banana|kola|apple|apel|mango|aam|papaya|pomegranate|bedana|berry|berries|grape|orange|date|khejur|raisin|kishmish|coconut|narkel|almond|badam|peanut|chinabadam|walnut|akhrot|cashew|kaju|flax|flaxseed|tisi|chia|sesame|til|pumpkin\s+seed|sunflower\s+seed|oil|olive|mustard|jeera|cumin|turmeric|haldi|holud|cinnamon|cardamom|elach|honey|jaggery|gur|sugar|salt|nun|lobon|tea|coffee|water|ওটস|চাল|ভাত|চিঁড়ে|মুড়ি|আটা|ময়দা|সুজি|ডালিয়া|রাগি|ভুট্টা|বেসন|ছাতু|পাউরুটি|রুটি|ডাল|মুগ|মসুর|ছোলা|রাজমা|মটর|সয়া|পনির|ছানা|দুধ|দই|ঘি|মাখন|ডিম|মাছ|মাংস|আলু|পেঁয়াজ|টমেটো|শসা|গাজর|পালং|বাঁধাকপি|ফুলকপি|ক্যাপসিকাম|লঙ্কা|আদা|রসুন|লেবু|ধনেপাতা|পুদিনা|কলা|আপেল|আম|পেঁপে|বেদানা|খেজুর|কিশমিশ|নারকেল|বাদাম|কাঠবাদাম|চিনাবাদাম|কাজু|তিসি|চিয়া|তিল|তেল|জিরে|হলুদ|মধু|গুড়|চিনি|নুন|লবণ|চা|কফি|জল)\b/i;

function containsNonEdiblePantryItem(rawInput: string): boolean {
  const trimmed = rawInput.trim();
  if (!trimmed) return false;
  if (NON_EDIBLE_PANTRY_PATTERN.test(trimmed)) return true;

  const items = trimmed
    .split(/[,;\n/|]+/)
    .map((item) => item.trim())
    .filter((item) => item.length > 0);

  return items.some((item) => !RECOGNIZED_CULINARY_PATTERN.test(item));
}

export function getApiSettings(): ApiSettings {
  return { mode: 'proxy', groqKey: '', geminiKey: '' };
}

export function saveApiSettings(_settings: ApiSettings): void {
  try {
    window.localStorage.removeItem(API_SETTINGS_KEY);
  } catch {
    // ignore storage errors
  }
}

interface ConstraintSpec {
  label: string;
  standardRef: string;
  rule: string;
  exclusions: string[];
  forbiddenPatterns: RegExp[];
  maxCalories?: number;
  minProteinGrams?: number;
  requireWholeGrainOrSeed?: boolean;
}

const CONSTRAINT_MAP: Record<string, ConstraintSpec> = {
  none: {
    label: 'Everyday Balanced Breakfast',
    standardRef: 'WHO & ICMR-NIN Balanced Morning Plate Principle',
    rule: 'Provide a practical, wholesome breakfast with balanced macros and everyday household ingredients.',
    exclusions: [],
    forbiddenPatterns: [],
  },
  diabetes: {
    label: 'No Added Sugar & Low-GI Ingredients',
    standardRef: 'Low Glycemic Index (GI < 55) Culinary Framework',
    rule: 'Strictly Low-GI whole ingredients, zero added sugars, jaggery, honey, or refined flours (maida/white bread), paired with >= 10g protein and soluble fiber.',
    exclusions: [
      'refined sugar',
      'white sugar',
      'jaggery',
      'gur',
      'honey',
      'white bread',
      'maida',
      'corn syrup',
      'condensed milk',
      'cornflakes',
    ],
    forbiddenPatterns: [
      /\b(white\s+sugar|refined\s+sugar|cane\s+sugar|powdered\s+sugar|sugar\s+syrup)\b/i,
      /\b(jaggery|gur|gud|honey|maple\s+syrup|corn\s+syrup|condensed\s+milk)\b/i,
      /\b(maida|all[- ]purpose\s+flour|refined\s+flour|white\s+bread|cornflakes)\b/i,
      /(চিনি|গুড়|মধু|ময়দা|সাদা\s*পাউরুটি)/,
    ],
    maxCalories: 460,
    minProteinGrams: 10,
  },
  hypertension: {
    label: 'Low-Salt & Mild-Sodium Prep',
    standardRef: 'DASH-Inspired Mild-Sodium Culinary Principle (<= 1/4 tsp salt)',
    rule: 'Low-sodium home preparation (<= 1/4 tsp salt max) flavored with herbs, roasted cumin, and lemon instead of salty condiments or packaged snacks.',
    exclusions: [
      'pickles',
      'achar',
      'papad',
      'processed cheese',
      'salted butter',
      'soy sauce',
      'baking soda',
      'msg',
      'chanachur',
      'bhujia',
      'sev',
      'salted peanuts',
    ],
    forbiddenPatterns: [
      /\b(pickle|pickles|achar|papad|papadum)\b/i,
      /\b(processed\s+cheese|cheese\s+slice|salted\s+butter|soy\s+sauce|baking\s+soda|monosodium|msg)\b/i,
      /\b(chanachur|bhujia|sev|salted\s+peanut|salted\s+nut)\b/i,
      /(আচার|পাঁপড়|সয়া\s*সস|চানাচুর|ভুজিয়া)/,
    ],
  },
  acidity: {
    label: 'Light, Non-Greasy & Easy-to-Digest',
    standardRef: 'Gentle Non-Irritant Morning Preparation Framework',
    rule: 'Soothing, non-greasy, steamed/lightly sautéed or cold-soaked ingredients; strictly avoid deep-frying, fried flatbreads, and harsh red chili triggers.',
    exclusions: [
      'deep-fried items',
      'luchi',
      'puri',
      'pakora',
      'bhaji',
      'red chili powder',
      'dried red chili (shukno lonka)',
      'vinegar',
      'heavy cream',
    ],
    forbiddenPatterns: [
      /\b(red\s+chili\s+powder|red\s+chilli\s+powder|cayenne|dried\s+red\s+chil(i|li)|shukno\s+lonka|vinegar|heavy\s+cream)\b/i,
      /\b(deep[- ]fr(y|ied)|luchi|puri|kachori|kochuri|pakora|bhaji)\b/i,
      /(লঙ্কা\s*গুঁড়ো|শুকনো\s*লঙ্কা|ভিনেগার|লুচি|পুরি|কচুরি|পকোড়া)/,
    ],
  },
  hormonal: {
    label: 'Whole-Grain, Seed & High-Fiber Focus',
    standardRef: 'Whole-Grain, Omega-3 Seed & Dietary Fiber Culinary Framework',
    rule: 'Feature unrefined whole grains, millets, pulses, or seeds (oats, daliya, chire, ragi, whole atta, sprouted moong, flaxseeds, chia, sesame, or almonds) and exclude refined white flour or sugary spreads.',
    exclusions: [
      'refined flour (maida)',
      'white bread',
      'chocolate spread',
      'cornflakes',
      'refined sugar',
      'deep-fried snacks',
    ],
    forbiddenPatterns: [
      /\b(maida|refined\s+flour|white\s+bread|chocolate\s+spread|nutella|cornflakes|white\s+sugar|refined\s+sugar|deep[- ]fr(y|ied))\b/i,
      /(ময়দা|সাদা\s*পাউরুটি|চিনি)/,
    ],
    requireWholeGrainOrSeed: true,
  },
  weight_energy: {
    label: 'Light Calorie & High-Satiety Portion',
    standardRef: 'Moderate-Calorie High-Satiety Portion Band (<= 410 kcal, >= 10g protein)',
    rule: 'High satiety-to-calorie portion (240-390 kcal, strictly <= 410 kcal) with >= 10g protein, high fiber, and minimal added fats (<= 1 tsp oil/ghee).',
    exclusions: [
      'heavy cream',
      'malai',
      'mayonnaise',
      'refined sugar',
      'deep frying',
      'luchi',
      'puri',
    ],
    forbiddenPatterns: [
      /\b(heavy\s+cream|malai|mayonnaise|refined\s+sugar|white\s+sugar|deep[- ]fr(y|ied)|luchi|puri)\b/i,
      /(চিনি|মেয়োনিজ|মালাই|লুচি)/,
    ],
    maxCalories: 410,
    minProteinGrams: 10,
  },
};

const WHOLE_GRAIN_OR_SEED_PATTERN =
  /\b(oat|oats|daliya|dalia|broken\s+wheat|cracked\s+wheat|chira|chire|chirer|flattened\s+rice|poha|ragi|millet|jowar|bajra|quinoa|whole\s+wheat|atta|multigrain|brown\s+rice|sprout|moong|chana|sattu|lentil|dal|flax|flaxseed|chia|sesame|til|pumpkin\s+seed|sunflower\s+seed|almond|walnut)\b/i;

const BENGALI_WHOLE_GRAIN_OR_SEED_PATTERN =
  /(ওটস|ডালিয়া|চিঁড়ে|রাগি|আটা|অঙ্কুরিত|মুগ|ছোলা|ছাতু|তিসি|চিয়া|তিল|কাঠবাদাম)/;

function getCuisineGuidance(cuisine: string, maxPrep: number): { label: string; strictGuidance: string } {
  const is5Min = maxPrep === 5;

  if (cuisine === 'bengali') {
    return {
      label: 'Bengali Home-Style',
      strictGuidance: is5Min
        ? 'ALL 3 DISHES MUST BE AUTHENTIC 5-MINUTE NO-BOIL / NO-KNEAD BENGALI HOME-STYLE BREAKFASTS (such as: Doi-Chire with Banana & Flaxseeds, Roasted Chhatur Sharbat/Smoothie with Cucumber & Roasted Cumin, Sprouted Moong-Chana Makha with Lemon & Ginger, Mashed Chhena & Herb Multigrain Toast, Jhalmuri with Sprouts & Roasted Peanuts, or 5-Min Pan Dimer Bhurji/Mamlet on Toast). NEVER output ghugni, roti/ruti, boiled eggs, fish, prawns, luchi, or khichuri.'
        : 'ALL 3 DISHES MUST BE AUTHENTIC BENGALI HOME-STYLE BREAKFASTS (e.g., doi-chire with seasonal fruit & flaxseeds, roasted chhatur sharbat/smoothie, sprouted moong-chana makha, muri-ghugni, suji-upma, atta ruti with shobji-torkari, dimer mamlet, Bengali gola ruti). NEVER return Continental salads, Greek salads, avocado toast, smoothie bowls, or South Indian idli/dosa.',
    };
  }

  if (cuisine === 'indian') {
    return {
      label: 'Pan-Indian Quick',
      strictGuidance: is5Min
        ? 'ALL 3 DISHES MUST BE AUTHENTIC 5-MINUTE NO-BOIL / NO-KNEAD REGIONAL INDIAN EXPRESS BREAKFASTS (such as: Sprouted Moong & Cucumber Chaat, Roasted Chana Sattu / Spiced Buttermilk Smoothie, Dahi-Poha Bowl with Pomegranate, Instant Rolled Oats & Curd Bowl, Grated Paneer & Mint Multigrain Sandwich/Toast, or 5-Min Egg Bhurji Toast). NEVER output moong dal chilla, rava upma, paratha, roti, idli, dosa, boiled eggs, fish, or prawns.'
        : 'ALL 3 DISHES MUST BE AUTHENTIC REGIONAL INDIAN BREAKFASTS (e.g., sprouted moong chaat, spiced buttermilk/sattu smoothie, masala poha, vegetable upma, moong dal chilla, besan cheela, dhokla, idli, stuffed paratha). NEVER return Western/Continental salads (such as Greek salad, Caesar salad, quinoa salad, garden green salad, avocado toast, or chia pudding).',
    };
  }

  if (cuisine === 'continental') {
    return {
      label: 'Continental Light',
      strictGuidance: is5Min
        ? 'ALL 3 DISHES MUST BE 5-MINUTE EXPRESS CONTINENTAL LIGHT BREAKFASTS (such as: Instant Rolled Oats & Berry Bowl, Mashed Paneer/Avocado & Herb Multigrain Toast, Banana-Peanut/Almond Smoothie, Greek Yogurt & Seed Parfait, or 5-Min Soft Scrambled Egg Toast). NEVER output baked frittata, boiled eggs, or slow-cooked dishes.'
        : 'ALL 3 DISHES MUST BE CONTINENTAL LIGHT BREAKFASTS (e.g., warm rolled oats porridge, multigrain toast with mashed paneer/avocado or poached egg, vegetable frittata, fruit-nut smoothie, yogurt parfait).',
    };
  }

  return {
    label: 'Any / Chef Mix (blend of Bengali, Indian & Continental)',
    strictGuidance: is5Min
      ? 'Provide 1 authentic 5-min Bengali dish (e.g., Doi-Chire or Chhatu Drink), 1 authentic 5-min Pan-Indian dish (e.g., Sprouts Chaat or Paneer Toast), and 1 authentic 5-min Continental dish (e.g., Instant Oats or Smoothie Bowl) — zero boiling, kneading, or slow cooking.'
      : 'Provide 1 Bengali Home-Style dish, 1 Pan-Indian dish, and 1 Continental Light dish.',
  };
}

const DIET_LABELS: Record<string, string> = {
  vegetarian: 'Vegetarian (no meat, fish, or eggs)',
  eggetarian: 'Eggetarian (vegetarian plus eggs)',
  non_vegetarian: 'Non-Vegetarian',
  vegan: 'Vegan (100% plant-based, no dairy, honey, or eggs)',
};

const DIET_FORBIDDEN_PATTERNS: Record<string, RegExp[]> = {
  vegetarian: [
    /\b(chicken|mutton|fish|prawn|shrimp|egg|eggs|bacon|ham)\b/i,
    /(মাংস|মাছ|ডিম|চিংড়ি)/,
  ],
  eggetarian: [
    /\b(chicken|mutton|fish|prawn|shrimp|bacon|ham)\b/i,
    /(মাংস|মাছ|চিংড়ি)/,
  ],
  vegan: [
    /\b(chicken|mutton|fish|prawn|egg|eggs|milk|curd|yogurt|dahi|doi|paneer|cheese|butter|ghee|honey)\b/i,
    /(মাংস|মাছ|ডিম|দুধ|দই|পনির|ঘি|মাখন|মধু)/,
  ],
  non_vegetarian: [],
};

// Strict 5-minute express slow-prep blockers
const EXPRESS_5MIN_SLOW_PATTERNS: RegExp[] = [
  /\b(roti|ruti|paratha|porota|luchi|puri|kachori|kochuri)\b/i,
  /(রুটি|পরোটা|লুচি)/,
  /\b(boiled\s+egg|soft[- ]boiled|hard[- ]boiled|poached\s+egg)\b/i,
  /(সেদ্ধ\s*ডিম)/,
  /\b(ghugni|chana\s+masala|rajma|chole|khichdi|khichuri|daliya)\b/i,
  /(ঘুগনি|খিচুড়ি|ডালিয়া)/,
  /\b(prawn|shrimp|fish|hilsa|ilish|rohu|katla|macher|chicken|mutton)\b/i,
  /(চিংড়ি|মাছ|ইলিশ|চিকেন|মাংস)/,
  /\b(moong\s+dal\s+chilla|besan\s+chilla|dal\s+cheela|rava\s+upma|suji\s+upma|semolina\s+upma|idli|dosa|dhokla|stuffed|knead|ferment|soak\s+overnight|grind\s+batter|pressure\s+cook|simmer\s+for\s+1\d)\b/i,
];

// Deterministic blockers so Pan-Indian & Bengali never return Continental salads/bowls
const NON_INDIAN_CONTINENTAL_SALAD_PATTERNS: RegExp[] = [
  /\b(greek\s+salad|caesar\s+salad|quinoa\s+salad|mediterranean\s+salad|garden\s+salad|kale\s+salad|pasta\s+salad|avocado\s+toast|chia\s+pudding|acai\s+bowl|smoothie\s+bowl|frittata|granola)\b/i,
];

// Universal pantry basics that do not require explicit keyword matching in steps
const TRIVIAL_PANTRY_WORDS = new Set([
  'water',
  'warm',
  'cold',
  'salt',
  'pinch',
  'taste',
  'oil',
  'ghee',
  'fresh',
  'chopped',
  'sliced',
  'grated',
  'roasted',
  'optional',
  'garnish',
  'serving',
  'জল',
  'নুন',
  'লবণ',
  'তেল',
  'স্বাদমতো',
  'কুচি',
  'গুঁড়ো',
  'চিমটি',
]);

function extractTotalStepMinutes(steps: string[]): number {
  let total = 0;
  for (const step of steps) {
    const matches = step.matchAll(/(\d+)\s*(?:-\s*(\d+)\s*)?(?:min|mins|minute|minutes|মিনিট)/gi);
    for (const m of matches) {
      const high = m[2] ? Number(m[2]) : Number(m[1]);
      if (!Number.isNaN(high) && high > 0 && high <= 60) {
        total += high;
      }
    }
  }
  return total;
}

function findUnreferencedIngredients(recipe: RecipeOption): string[] {
  const stepsLower = recipe.steps.join(' ').toLowerCase();
  const hasBengaliSteps = /[\u0980-\u09ff]/.test(stepsLower);
  const missingFromSteps: string[] = [];

  for (const ing of recipe.ingredients) {
    const sourcePhrase = hasBengaliSteps
      ? ing.displayName
      : `${ing.displayName} ${ing.englishSearchQuery}`;
    const cleaned = (sourcePhrase || '')
      .toLowerCase()
      .replace(/[^a-z0-9\u0980-\u09ff\s-]/g, ' ');

    const tokens = cleaned
      .split(/[\s-]+/)
      .map((w) => w.trim())
      .filter((w) => w.length >= 2 && !TRIVIAL_PANTRY_WORDS.has(w));

    if (tokens.length === 0) continue;

    const matched = tokens.some((tok) => {
      if (/[\u0980-\u09ff]/.test(tok)) {
        const bnRoot = tok.length > 3 ? tok.slice(0, 3) : tok;
        return stepsLower.includes(bnRoot);
      }
      const stem = tok.endsWith('s') && tok.length > 4 ? tok.slice(0, -1) : tok;
      return stepsLower.includes(tok) || stepsLower.includes(stem);
    });

    if (!matched) {
      missingFromSteps.push(ing.displayName);
    }
  }

  return missingFromSteps;
}

export function getGuardrailStats(): GuardrailStats {
  try {
    const raw = window.localStorage.getItem(GUARDRAIL_STATS_KEY);
    if (raw) return JSON.parse(raw) as GuardrailStats;
  } catch {
    // ignore
  }
  return {
    totalGenerations: 0,
    firstPassValidations: 0,
    blockedViolations: 0,
    macroCorrections: 0,
  };
}

function updateGuardrailStats(delta: Partial<GuardrailStats>) {
  const cur = getGuardrailStats();
  const next: GuardrailStats = {
    totalGenerations: cur.totalGenerations + (delta.totalGenerations || 0),
    firstPassValidations: cur.firstPassValidations + (delta.firstPassValidations || 0),
    blockedViolations: cur.blockedViolations + (delta.blockedViolations || 0),
    macroCorrections: cur.macroCorrections + (delta.macroCorrections || 0),
  };
  try {
    window.localStorage.setItem(GUARDRAIL_STATS_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
}

export function validateMealPlan(
  recipes: RecipeOption[],
  profile: UserProfile
): { valid: boolean; violations: string[]; sanitized: RecipeOption[]; macroFixes: number } {
  const cond = CONSTRAINT_MAP[profile.healthCondition] || CONSTRAINT_MAP.none;
  const dietPatterns = DIET_FORBIDDEN_PATTERNS[profile.dietType] || [];
  const maxPrep = Number(profile.maxPrepMinutes);
  const violations: string[] = [];
  let macroFixes = 0;

  const sanitized = recipes.map((recipe) => {
    const ingredientCorpus = recipe.ingredients
      .map((ing) => `${ing.displayName} ${ing.englishSearchQuery}`)
      .join(' ');
    const dishFullText = `${recipe.title} ${recipe.subtitle} ${recipe.categoryTag} ${ingredientCorpus} ${recipe.steps.join(' ')}`;

    // 1. Prep-time upper limit check (strictly enforces <= 5, <= 10, and <= 15 min bounds)
    if (maxPrep > 0 && recipe.prepMinutes > maxPrep) {
      violations.push(
        `"${recipe.title}" takes ${recipe.prepMinutes} mins (strictly exceeds ${maxPrep} min limit)`
      );
    }

    // 2. Practical step-count & cumulative step-duration check
    if (recipe.steps.length < 3 || recipe.ingredients.length < 3) {
      violations.push(
        `"${recipe.title}" has incomplete ingredients or fewer than 3 clear preparation steps`
      );
    }
    const cumulativeStepMins = extractTotalStepMinutes(recipe.steps);
    if (maxPrep > 0 && cumulativeStepMins > maxPrep + 2) {
      violations.push(
        `"${recipe.title}" step timers total ${cumulativeStepMins} mins, exceeding the ${maxPrep}-minute prep limit`
      );
    }

    // 3. Ingredient-to-step cross-verification (allow up to 1 minor garnish/seasoning paraphrase)
    const orphanedIngredients = findUnreferencedIngredients(recipe);
    if (orphanedIngredients.length > 1) {
      violations.push(
        `"${recipe.title}" lists ingredients not used in the instructions: ${orphanedIngredients.join(', ')}`
      );
    }

    // 4. Realistic <= 5-minute express preparation guardrail
    if (maxPrep === 5) {
      for (const slowRegex of EXPRESS_5MIN_SLOW_PATTERNS) {
        if (slowRegex.test(dishFullText)) {
          violations.push(
            `"${recipe.title}" cannot realistically be made from scratch in 5 minutes (contains slow-cook item/step); use true <=5 min no-boil/no-knead assembly like doi-chira, sattu/fruit smoothie, sprouts chaat, paneer/chhena toast, instant oats, or 5-min pan egg bhurji`
          );
          break;
        }
      }
    }

    // 5. Regional cuisine purity guardrail (no Continental salads in Bengali or Pan-Indian)
    if (profile.cuisine === 'indian' || profile.cuisine === 'bengali') {
      for (const westRegex of NON_INDIAN_CONTINENTAL_SALAD_PATTERNS) {
        if (westRegex.test(dishFullText)) {
          violations.push(
            `"${recipe.title}" is a Continental salad/dish, not authentic ${profile.cuisine} breakfast`
          );
          break;
        }
      }
    }

    // 6. Ingredient & cooking-method constraint guardrail
    for (const ing of recipe.ingredients) {
      const checkText = `${ing.displayName} ${ing.englishSearchQuery}`;
      for (const regex of [...cond.forbiddenPatterns, ...dietPatterns]) {
        if (regex.test(checkText)) {
          violations.push(
            `"${recipe.title}" contains restricted ingredient "${ing.englishSearchQuery}"`
          );
        }
      }
    }
    for (const regex of cond.forbiddenPatterns) {
      if (regex.test(recipe.title)) {
        violations.push(
          `"${recipe.title}" uses a restricted preparation item/method for ${cond.label}`
        );
        break;
      }
    }

    // 7. Positive whole-grain / seed / pulse presence guardrail
    const wholeGrainCorpus = `${recipe.title} ${recipe.titleBn || ''} ${ingredientCorpus}`;
    if (
      cond.requireWholeGrainOrSeed &&
      !WHOLE_GRAIN_OR_SEED_PATTERN.test(wholeGrainCorpus) &&
      !BENGALI_WHOLE_GRAIN_OR_SEED_PATTERN.test(wholeGrainCorpus)
    ) {
      violations.push(
        `"${recipe.title}" lacks an explicit whole grain, pulse, or seed required for ${cond.label}`
      );
    }

    // 8. Minimum protein satiety floor guardrail
    if (cond.minProteinGrams && recipe.proteinGrams < cond.minProteinGrams) {
      violations.push(
        `"${recipe.title}" has ${recipe.proteinGrams}g protein (requires >= ${cond.minProteinGrams}g for ${cond.label})`
      );
    }

    // 9. Macro math verification & auto-correction (>15% variance check)
    const calculatedKcal =
      recipe.proteinGrams * 4 + recipe.carbsGrams * 4 + recipe.fatGrams * 9;
    let finalCalories = recipe.calories;
    let macroCorrected = false;

    if (
      calculatedKcal > 0 &&
      Math.abs(recipe.calories - calculatedKcal) / calculatedKcal > 0.15
    ) {
      finalCalories = Math.round(calculatedKcal);
      macroCorrected = true;
      macroFixes += 1;
    }

    // 10. Calorie ceiling guardrail (checked after macro math verification)
    if (cond.maxCalories && finalCalories > cond.maxCalories) {
      violations.push(
        `"${recipe.title}" is ${finalCalories} kcal (exceeds ${cond.maxCalories} kcal cap for ${cond.label})`
      );
    }

    return {
      ...recipe,
      calories: finalCalories,
      macroCorrected,
      guardrailVerified: true,
    };
  });

  return {
    valid: violations.length === 0,
    violations,
    sanitized,
    macroFixes,
  };
}

function buildPrompts(
  profile: UserProfile,
  lang: Language,
  excludeTitles: string[],
  safetyFeedback?: string
) {
  const cond = CONSTRAINT_MAP[profile.healthCondition] || CONSTRAINT_MAP.none;
  const prep = Number(profile.maxPrepMinutes);
  const cuisineSpec = getCuisineGuidance(profile.cuisine, prep);
  const dietLabel = DIET_LABELS[profile.dietType] || DIET_LABELS.vegetarian;

  const langInstruction =
    lang === 'bn'
      ? 'Write all user-facing display fields (categoryTag, title, titleBn, subtitle, glycemicTag, healthRationale, ingredients.quantity, ingredients.displayName, ingredients.aisle, pantrySwap fields, steps) in concise, natural Bengali Unicode (প্রমিত বাংলা লিপি). Keep ingredients.englishSearchQuery and photoKeywords strictly in concise English.'
      : 'Write all fields in clear, warm, practical English, and always populate titleBn with the natural Bengali dish name in clean Bengali Unicode (প্রমিত বাংলা লিপি).';

  let timingRule = `STRICT PREP-TIME CAP: Every recipe MUST realistically cook from scratch in <= ${prep || 15} minutes (prepMinutes MUST be <= ${prep || 15}).`;
  if (prep === 5) {
    timingRule =
      'STRICT 5-MINUTE EXPRESS RULE: Every dish MUST genuinely take <= 5 minutes start-to-plate from raw kitchen staples with ZERO boiling water/eggs, ZERO kneading/rolling roti/ruti, ZERO cooking legumes/ghugni, and ZERO cooking raw fish/prawns/meat. Only use instant no-cook assembly or quick 3-minute single-pan sauté/toast (such as Doi-Chira with Fruit & Seeds, Roasted Chana Sattu / Curd Smoothie, Sprouted Moong & Cucumber Chaat, Mashed Paneer/Chhena Herb Toast, Instant Rolled Oats Bowl, or 4-Minute Pan Egg Bhurji/Omelette Toast when diet permits).';
  } else if (prep === 15) {
    timingRule =
      'STRICT 15-MINUTE LIMIT: Every recipe MUST realistically prepare and cook from scratch in <= 15 minutes (prepMinutes <= 15). Do NOT suggest slow-simmered dishes, soaking-required batters, or multi-step items taking more than 15 minutes.';
  } else if (prep === 0) {
    timingRule =
      'WEEKEND / NO TIME BOUND (20-40 mins allowed): Include beloved traditional rolled, stuffed, or slow-cooked breakfast classics matching the cuisine while honoring all user-supplied dietary constraints.';
  }

  const consistencyRule =
    'RECIPE & INGREDIENT CONSISTENCY RULE: Every single ingredient in the ingredients array MUST be explicitly mentioned and used in the numbered steps with matching realistic home quantities, and every ingredient used in the steps (except water/salt) MUST appear in the ingredients array. Include 3 to 4 clear, concise, actionable steps whose total cooking time fits within prepMinutes.';

  const servingRule =
    'PROPER SERVING & ACCOMPANIMENT RULE: Every dish must be presented and served as a complete, proper breakfast plate with a quick, realistic accompaniment/garnish (e.g., roasted cumin curd/doi, sliced cucumber & tomato, lemon wedge, roasted peanuts, or warm ginger-tulsi tea pairing) clearly stated in the subtitle, ingredients list, and final serving step.';

  const exclusionsRule =
    cond.exclusions.length > 0
      ? `STRICTLY FORBIDDEN INGREDIENTS (NEVER INCLUDE): ${cond.exclusions.join(', ')}.`
      : 'Use wholesome everyday household ingredients.';

  const macroBoundRule = [
    cond.maxCalories ? `Keep each serving <= ${cond.maxCalories} kcal.` : '',
    cond.minProteinGrams ? `Include at least ${cond.minProteinGrams}g protein per serving.` : '',
    cond.requireWholeGrainOrSeed
      ? 'Explicitly include at least one whole grain, pulse, or seed (e.g., oats, daliya, chire, ragi, atta, sprouted moong, flaxseeds, chia, sesame, or almonds).'
      : '',
  ]
    .filter(Boolean)
    .join(' ');

  const pantryNote = profile.pantryInput?.trim()
    ? `MANDATORY PANTRY INGREDIENT RULE: The user has entered "${profile.pantryInput.trim().slice(0, 220)}" on hand. Use only safe, edible food items from this list and creatively feature at least one edible pantry ingredient inside EVERY SINGLE ONE of the 3 generated recipes (all 3 options, not just 1).`
    : '';

  const excludeNote =
    excludeTitles.length > 0
      ? `VARIETY RULE: Do NOT repeat these previously shown dish titles: ${excludeTitles.slice(0, 8).join('; ')}.`
      : '';

  const systemPrompt = `You are NutriDawn's Personalised Breakfast Planning Assistant. Generate exactly 3 distinct, practical, home-cookable breakfast ideas tailored to the user's preferences and constraints, aligned with general WHO, IMA, and ICMR-NIN balanced breakfast principles.

User Preferences & Constraints:
- Cuisine: ${cuisineSpec.label} — ${cuisineSpec.strictGuidance}
- Dietary Preference: ${dietLabel}
- User-Supplied Dietary Constraint: ${cond.label} (${cond.standardRef}) — ${cond.rule}

Rules:
- ${timingRule}
- ${consistencyRule}
- ${servingRule}
- ${exclusionsRule}
${macroBoundRule ? `- ${macroBoundRule}` : ''}
- ${langInstruction}
${pantryNote ? `- ${pantryNote}` : ''} ${excludeNote ? `- ${excludeNote}` : ''}
${safetyFeedback ? `- CRITICAL GUARDRAIL CORRECTION: ${safetyFeedback}` : ''}
- Ensure calories accurately match (proteinGrams * 4) + (carbsGrams * 4) + (fatGrams * 9).
- Return ONLY a single valid JSON object (no markdown fences, no trailing notes) matching:
{"options":[{"id":"opt-1","categoryTag":"Bengali Heritage","title":"Dish Name","titleBn":"বাংলা পদের নাম","subtitle":"1-line summary with proper accompaniment","prepMinutes":5,"calories":290,"proteinGrams":14,"carbsGrams":34,"fatGrams":8,"glycemicTag":"Low-GI Balanced","healthRationale":"Why this fits the user's preferences and constraints","photoKeywords":"3 English keywords","ingredients":[{"quantity":"1/2 cup","displayName":"Sprouted moong","englishSearchQuery":"sprouted moong","aisle":"Produce & Sprouts"}],"pantrySwap":{"original":"White bread","replacement":"Multigrain toast","impactNote":"Higher fiber"},"steps":["Step 1","Step 2","Step 3","Step 4: Plate neatly and serve with accompaniment"]}]}`;

  const userPrompt = `Generate 3 creative, authentic, properly served, strictly time-accurate ${cuisineSpec.label} (${dietLabel}) breakfast options in strict JSON matching the user-supplied constraint "${cond.label}"${
    profile.pantryInput?.trim() ? ` featuring ${profile.pantryInput.trim()} in all 3 dishes` : ''
  }.`;
  return { systemPrompt, userPrompt };
}

function normalizeOptions(rawParsed: unknown): RecipeOption[] {
  const list = Array.isArray((rawParsed as { options?: unknown[] })?.options)
    ? (rawParsed as { options: Record<string, unknown>[] }).options
    : [];

  return list.slice(0, 3).map((opt, idx) => {
    const ingredientsRaw = Array.isArray(opt.ingredients) ? opt.ingredients : [];
    const swap = (opt.pantrySwap || {}) as Record<string, unknown>;
    const stepsRaw = Array.isArray(opt.steps) ? opt.steps : [];

    return {
      id:
        typeof opt.id === 'string' && opt.id.trim()
          ? `${opt.id.trim()}-${Date.now()}-${idx}`
          : `nd-${Date.now()}-${idx}`,
      categoryTag: String(opt.categoryTag || 'Balanced Morning'),
      title: String(opt.title || `Morning Option ${idx + 1}`),
      titleBn:
        typeof opt.titleBn === 'string' && opt.titleBn.trim()
          ? opt.titleBn.trim()
          : undefined,
      subtitle: String(opt.subtitle || 'Wholesome, balanced morning meal served fresh.'),
      prepMinutes: Math.max(1, Math.round(Number(opt.prepMinutes) || 10)),
      calories: Math.max(100, Math.round(Number(opt.calories) || 300)),
      proteinGrams: Math.max(1, Math.round(Number(opt.proteinGrams) || 12)),
      carbsGrams: Math.max(1, Math.round(Number(opt.carbsGrams) || 35)),
      fatGrams: Math.max(1, Math.round(Number(opt.fatGrams) || 8)),
      glycemicTag: String(opt.glycemicTag || 'Balanced Energy'),
      healthRationale: String(
        opt.healthRationale || 'Tailored to your morning preferences and dietary constraints.'
      ),
      photoKeywords: String(opt.photoKeywords || opt.title || 'healthy breakfast'),
      ingredients: ingredientsRaw.map((ing) => {
        const i = (ing || {}) as Record<string, unknown>;
        return {
          quantity: String(i.quantity || '1 serving'),
          displayName: String(i.displayName || 'Whole ingredient'),
          englishSearchQuery: String(i.englishSearchQuery || i.displayName || 'groceries'),
          aisle: String(i.aisle || 'Kitchen Staples'),
        };
      }),
      pantrySwap: {
        original: String(swap.original || 'Refined morning staple'),
        replacement: String(swap.replacement || 'Whole-grain nutrient-dense swap'),
        impactNote: String(swap.impactNote || 'Improves fiber and micronutrient balance.'),
      },
      steps:
        stepsRaw.length > 0
          ? stepsRaw.map((s) => String(s))
          : ['Prepare ingredients fresh, plate neatly with accompaniment, and serve immediately.'],
      source: 'ai',
    };
  });
}

function extractFirstBalancedJsonObject(text: string): string {
  const start = text.indexOf('{');
  if (start === -1) return text;

  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let i = start; i < text.length; i++) {
    const ch = text[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === '\\' && inString) {
      escaped = true;
      continue;
    }
    if (ch === '"') {
      inString = !inString;
      continue;
    }
    if (!inString) {
      if (ch === '{') depth++;
      else if (ch === '}') {
        depth--;
        if (depth === 0) {
          return text.slice(start, i + 1);
        }
      }
    }
  }

  const lastBrace = text.lastIndexOf('}');
  return lastBrace > start ? text.slice(start, lastBrace + 1) : text.slice(start);
}

function parseJsonFromModelText(rawContent: string): RecipeOption[] {
  const content = String(rawContent || '')
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '');

  if (!content) throw new Error('Empty AI response.');
  const slice = extractFirstBalancedJsonObject(content);
  const repaired = slice.replace(/,\s*([}\]])/g, '$1');
  const parsed = JSON.parse(repaired);
  const normalized = normalizeOptions(parsed);
  if (normalized.length === 0) throw new Error('No recipes parsed from response.');
  return normalized;
}

async function callSelectedProvider(
  systemPrompt: string,
  userPrompt: string,
  hasVarietySeed: boolean,
  lang: Language
): Promise<RecipeOption[]> {
  const settings = getApiSettings();
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 28000);
  const temperature = hasVarietySeed ? 0.72 : 0.65;
  const maxTokens = lang === 'bn' ? 3400 : 2600;

  try {
    // Option 3: Direct Google Gemini API (BYOK)
    if (settings.mode === 'gemini_byok') {
      const apiKey = settings.geminiKey.trim();
      if (!apiKey) {
        throw new Error(
          'Please enter your Google Gemini API key in AI Engine Settings or use Built-In Proxy.'
        );
      }
      const res = await fetch(
        `[https://generativelanguage.googleapis.com/v1beta/models/$](https://generativelanguage.googleapis.com/v1beta/models/$){DEFAULT_GEMINI_MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
            generationConfig: {
              temperature,
              maxOutputTokens: 4096,
              responseMimeType: 'application/json',
            },
          }),
        }
      );

      if (!res.ok) {
        const errText = await res.text().catch(() => '');
        throw new Error(`Gemini API HTTP ${res.status}: ${errText.slice(0, 140)}`);
      }

      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      return parseJsonFromModelText(text);
    }

    // Option 2: Direct Groq API (BYOK)
    if (settings.mode === 'groq_byok') {
      const apiKey = settings.groqKey.trim();
      if (!apiKey) {
        throw new Error(
          'Please enter your Groq API key in AI Engine Settings or use Built-In Proxy.'
        );
      }
      const res = await fetch('[https://api.groq.com/openai/v1/chat/completions](https://api.groq.com/openai/v1/chat/completions)', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        signal: controller.signal,
        body: JSON.stringify({
          model: DEFAULT_GROQ_MODEL,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
          temperature,
          max_tokens: maxTokens,
          response_format: { type: 'json_object' },
        }),
      });

      if (!res.ok) {
        const errText = await res.text().catch(() => '');
        throw new Error(`Groq API HTTP ${res.status}: ${errText.slice(0, 140)}`);
      }

      const data = await res.json();
      const content = data?.choices?.[0]?.message?.content || '';
      return parseJsonFromModelText(content);
    }

    // Option 1 (Default): Built-in Cloudflare Dual-AI Proxy (Groq primary + Gemini 3.5 Flash-Lite backup)
    const res = await fetch(DEFAULT_CLOUDFLARE_WORKER_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        model: DEFAULT_GROQ_MODEL,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        temperature,
        max_tokens: maxTokens,
        response_format: { type: 'json_object' },
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`Cloudflare proxy HTTP ${res.status}: ${errText.slice(0, 140)}`);
    }

    const data = await res.json();
    if (Array.isArray(data?.options) && data.options.length > 0) {
      return normalizeOptions(data);
    }
    const content = data?.choices?.[0]?.message?.content || '';
    return parseJsonFromModelText(content);
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function generateValidatedBreakfasts(
  profile: UserProfile,
  lang: Language,
  excludeTitles: string[] = []
): Promise<{ options: RecipeOption[]; usedFallback: boolean }> {
  // Safety Guardrail: Refuse non-edible or hazardous items in pantry input immediately
  if (profile.pantryInput && containsNonEdiblePantryItem(profile.pantryInput)) {
    updateGuardrailStats({ blockedViolations: 1 });
    throw new Error(
      lang === 'bn'
        ? 'অনুগ্রহ করে শুধুমাত্র ভোজ্য রান্নার উপকরণ লিখুন। অখাদ্য বা অনিরাপদ বস্তু ব্যবহার করে রেসিপি তৈরি করা সম্ভব নয়।'
        : 'Please enter only edible food ingredients. NutriDawn cannot generate recipes using non-edible or hazardous items.'
    );
  }

  updateGuardrailStats({ totalGenerations: 1 });
  const hasVarietySeed = excludeTitles.length > 0;

  // Attempt 1
  const { systemPrompt, userPrompt } = buildPrompts(profile, lang, excludeTitles);
  const firstRaw = await callSelectedProvider(systemPrompt, userPrompt, hasVarietySeed, lang);
  const firstCheck = validateMealPlan(firstRaw, profile);

  if (firstCheck.valid) {
    updateGuardrailStats({
      firstPassValidations: 1,
      macroCorrections: firstCheck.macroFixes,
    });
    return { options: firstCheck.sanitized, usedFallback: false };
  }

  // Attempt 2: Auto-retry once with explicit violation feedback
  updateGuardrailStats({ blockedViolations: firstCheck.violations.length });
  const retryPrompts = buildPrompts(
    profile,
    lang,
    excludeTitles,
    `Previous draft failed validation (${firstCheck.violations.join('; ')}). Fix all violations strictly.`
  );
  const secondRaw = await callSelectedProvider(
    retryPrompts.systemPrompt,
    retryPrompts.userPrompt,
    true,
    lang
  );
  const secondCheck = validateMealPlan(secondRaw, profile);

  if (secondCheck.valid) {
    updateGuardrailStats({ macroCorrections: secondCheck.macroFixes });
    return { options: secondCheck.sanitized, usedFallback: false };
  }

  // Fallback to verified offline recipes if both attempts violate guardrails
  updateGuardrailStats({ blockedViolations: secondCheck.violations.length });
  const fallback = getCuratedFallbackRecipes(profile, lang).map((r) => ({
    ...r,
    guardrailVerified: true,
  }));
  return { options: fallback, usedFallback: true };
}