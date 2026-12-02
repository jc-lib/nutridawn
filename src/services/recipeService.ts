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
const DEFAULT_GEMINI_MODEL = 'gemini-2.5-flash';
const GUARDRAIL_STATS_KEY = 'nutridawn_guardrail_stats';
const API_SETTINGS_KEY = 'nutridawn_api_settings_v1';

export function getApiSettings(): ApiSettings {
  try {
    const raw = window.localStorage.getItem(API_SETTINGS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ApiSettings>;
      return {
        mode:
          parsed.mode === 'groq_byok' || parsed.mode === 'gemini_byok'
            ? parsed.mode
            : 'proxy',
        groqKey: typeof parsed.groqKey === 'string' ? parsed.groqKey : '',
        geminiKey: typeof parsed.geminiKey === 'string' ? parsed.geminiKey : '',
      };
    }
  } catch {
    // ignore storage errors
  }
  return { mode: 'proxy', groqKey: '', geminiKey: '' };
}

export function saveApiSettings(settings: ApiSettings): void {
  try {
    window.localStorage.setItem(API_SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore storage errors
  }
}

const AGE_MAP: Record<string, { label: string; nutrients: string; texture: string }> = {
  kids: {
    label: 'Kids (5-12 yrs)',
    nutrients: 'Calcium, Iron, Brain-Healthy Fats & Complete Protein for steady growth and school focus',
    texture: 'Kid-friendly, mild spices, bite-sized and inviting presentation',
  },
  teen: {
    label: 'Teen (13-19 yrs)',
    nutrients: 'High Protein, Iron, Zinc, Calcium & Complex Carbs for active growth spurts and stamina',
    texture: 'Filling, energizing, easy to eat before school or classes',
  },
  young_adult: {
    label: 'Young Adult (20-35 yrs)',
    nutrients: 'Sustained-release Complex Carbs, Lean Protein, B-Vitamins & Magnesium for busy workdays',
    texture: 'Quick-prep, portable or desk-friendly wholesome meals',
  },
  adult: {
    label: 'Adult (36-59 yrs)',
    nutrients: 'Soluble Dietary Fiber, Lean Protein, Potassium & Antioxidants for metabolic and heart wellness',
    texture: 'Balanced glycemic load, moderate healthy fats',
  },
  senior: {
    label: 'Senior (60+ yrs)',
    nutrients: 'Soft-textured Easily Digestible Protein, Vitamin D, Calcium, Potassium & Gut-friendly Fiber',
    texture: 'Soft, easy-to-chew, gentle on digestion, minimal oil',
  },
};

const GENDER_MAP: Record<string, { label: string; focus: string }> = {
  female: { label: 'Female', focus: 'Extra emphasis on Dietary Iron, Folate, Calcium & Vitamin B12' },
  male: { label: 'Male', focus: 'Extra emphasis on Lean Protein, Zinc, Magnesium & Heart-Healthy Fiber' },
  neutral: { label: 'Prefer not to say', focus: 'Balanced Micronutrients, Complete Plant/Animal Protein & Dietary Fiber' },
};

interface ConditionSpec {
  label: string;
  standardRef: string;
  rule: string;
  exclusions: string[];
  forbiddenPatterns: RegExp[];
  maxCalories?: number;
}

const CONDITION_MAP: Record<string, ConditionSpec> = {
  none: {
    label: 'Everyday Wellness',
    standardRef: 'WHO & ICMR-NIN Balanced Morning Plate',
    rule: 'Apply standard age- and gender-specific baseline nutrition with balanced macros and whole ingredients.',
    exclusions: [],
    forbiddenPatterns: [],
  },
  diabetes: {
    label: 'Gentle on Blood Sugar (Low-GI)',
    standardRef: 'ADA / Glycemic Index Foundation (GI < 55) & ICMR-NIN',
    rule: 'Strictly Low Glycemic Index (GI < 55), zero added sugars or refined flours, high soluble fiber paired with >= 10g protein or healthy fats.',
    exclusions: ['refined sugar', 'white sugar', 'jaggery', 'gur', 'honey', 'white bread', 'maida', 'corn syrup', 'condensed milk'],
    forbiddenPatterns: [
      /\b(white\s+sugar|refined\s+sugar|cane\s+sugar|powdered\s+sugar|sugar\s+syrup|চিনি)\b/i,
      /\b(jaggery|gur|gud|honey|maple\s+syrup|corn\s+syrup|condensed\s+milk|গুড়|মধু)\b/i,
      /\b(maida|all[- ]purpose\s+flour|refined\s+flour|white\s+bread|ময়দা|সাদা\s*পাউরুটি)\b/i,
    ],
    maxCalories: 460,
  },
  hypertension: {
    label: 'Heart & Blood Pressure Care (Low-Salt)',
    standardRef: 'AHA / DASH Sodium Target (< 350-400 mg sodium per breakfast)',
    rule: 'DASH-inspired low-sodium preparation (<= 1/4 tsp salt max), rich in potassium and magnesium.',
    exclusions: ['pickles', 'achar', 'papad', 'processed cheese', 'salted butter', 'soy sauce', 'baking soda', 'msg'],
    forbiddenPatterns: [
      /\b(pickle|pickles|achar|papad|papadum|আচার|পাঁপড়)\b/i,
      /\b(processed\s+cheese|cheese\s+slice|salted\s+butter|soy\s+sauce|baking\s+soda|monosodium|msg|সয়া\s*সস)\b/i,
    ],
  },
  acidity: {
    label: 'Light & Easy on Digestion',
    standardRef: 'Alkaline-Leaning Non-Irritant Morning Meal Framework',
    rule: 'Alkaline-leaning, soothing, non-greasy, easily digestible ingredients; avoid deep-frying and harsh chili/acid triggers.',
    exclusions: ['deep-fried items', 'red chili powder', 'vinegar', 'heavy cream', 'raw onion', 'excess garlic'],
    forbiddenPatterns: [
      /\b(red\s+chili\s+powder|red\s+chilli\s+powder|cayenne|vinegar|heavy\s+cream|deep[- ]fr(y|ied)|লঙ্কা\s*গুঁড়ো|ভিনেগার)\b/i,
    ],
  },
  hormonal: {
    label: 'Hormonal & Thyroid Balance',
    standardRef: 'Anti-Inflammatory Whole-Food Selenium/Zinc/Omega-3 Guide',
    rule: 'Anti-inflammatory whole foods rich in selenium, zinc, omega-3s, and high fiber; strictly avoid refined flour and sugary spreads.',
    exclusions: ['refined flour (maida)', 'sugary spreads', 'deep-fried snacks', 'ultra-processed cereals'],
    forbiddenPatterns: [
      /\b(maida|refined\s+flour|chocolate\s+spread|nutella|cornflakes|deep[- ]fr(y|ied)|ময়দা)\b/i,
    ],
  },
  weight_energy: {
    label: 'Weight & Steady Energy Balance',
    standardRef: 'High-Satiety Moderate-Calorie Band (240-390 kcal)',
    rule: 'High satiety-to-calorie ratio (260-380 kcal), high protein and soluble fiber, minimal added oils (<= 1 tsp).',
    exclusions: ['heavy cream', 'deep frying', 'refined sugar', 'mayonnaise'],
    forbiddenPatterns: [
      /\b(heavy\s+cream|mayonnaise|refined\s+sugar|white\s+sugar|deep[- ]fr(y|ied)|চিনি|মেয়োনিজ)\b/i,
    ],
    maxCalories: 410,
  },
};

const CUISINE_RULES: Record<string, { label: string; strictGuidance: string }> = {
  bengali: {
    label: 'Bengali Home-Style',
    strictGuidance:
      'ALL 3 DISHES MUST BE AUTHENTIC BENGALI HOME-STYLE BREAKFASTS (e.g., doi-chire with seasonal fruit & flaxseeds, roasted chhatur sharbat/smoothie with cucumber, sprouted moong-chana makha, muri-ghugni, suji-upma, atta ruti with shobji-torkari, dimer mamlet, Bengali pora/gola ruti). NEVER return Continental salads, Greek salads, avocado toast, smoothie bowls, or South Indian idli/dosa.',
  },
  indian: {
    label: 'Pan-Indian Quick',
    strictGuidance:
      'ALL 3 DISHES MUST BE AUTHENTIC REGIONAL INDIAN BREAKFASTS (e.g., sprouted moong chaat, spiced buttermilk/sattu smoothie, masala poha, vegetable upma, moong dal chilla, besan cheela, dhokla, idli, stuffed paratha). NEVER return Western/Continental salads (such as Greek salad, Caesar salad, quinoa salad, garden green salad, avocado toast, or chia pudding).',
  },
  continental: {
    label: 'Continental Light',
    strictGuidance:
      'ALL 3 DISHES MUST BE CONTINENTAL LIGHT BREAKFASTS (e.g., warm rolled oats porridge, multigrain toast with mashed paneer/avocado or poached egg, vegetable frittata, fruit-nut smoothie, yogurt parfait).',
  },
  mix: {
    label: 'Any / Chef Mix (blend of Bengali, Indian & Continental)',
    strictGuidance:
      'Provide 1 Bengali Home-Style dish, 1 Pan-Indian dish, and 1 Continental Light dish.',
  },
};

const DIET_LABELS: Record<string, string> = {
  vegetarian: 'Vegetarian (no meat, fish, or eggs)',
  eggetarian: 'Eggetarian (vegetarian plus eggs)',
  non_vegetarian: 'Non-Vegetarian',
  vegan: 'Vegan (100% plant-based, no dairy, honey, or eggs)',
};

const DIET_FORBIDDEN_PATTERNS: Record<string, RegExp[]> = {
  vegetarian: [/\b(chicken|mutton|fish|prawn|shrimp|egg|eggs|bacon|ham|মাংস|মাছ|ডিম|চিংড়ি)\b/i],
  eggetarian: [/\b(chicken|mutton|fish|prawn|shrimp|bacon|ham|মাংস|মাছ|চিংড়ি)\b/i],
  vegan: [/\b(chicken|mutton|fish|prawn|egg|eggs|milk|curd|yogurt|dahi|doi|paneer|cheese|butter|ghee|honey|মাংস|মাছ|ডিম|দুধ|দই|পনির|ঘি|মাখন|মধু)\b/i],
  non_vegetarian: [],
};

// Deterministic 5-minute express slow-prep blockers (cannot genuinely be cooked from scratch in <= 5 mins)
const EXPRESS_5MIN_SLOW_PATTERNS: RegExp[] = [
  /\b(moong\s+dal\s+chilla|besan\s+chilla|dal\s+cheela|rava\s+upma|suji\s+upma|semolina\s+upma|paratha|porota|khichdi|khichuri|idli|dosa|dhokla|stuffed|knead|ferment|soak\s+overnight|grind\s+batter|pressure\s+cook)\b/i,
];

// Deterministic blockers so Pan-Indian & Bengali never return Continental salads/bowls
const NON_INDIAN_CONTINENTAL_SALAD_PATTERNS: RegExp[] = [
  /\b(greek\s+salad|caesar\s+salad|quinoa\s+salad|mediterranean\s+salad|garden\s+salad|kale\s+salad|pasta\s+salad|avocado\s+toast|chia\s+pudding|acai\s+bowl|smoothie\s+bowl|frittata|granola)\b/i,
];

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
  const cond = CONDITION_MAP[profile.healthCondition] || CONDITION_MAP.none;
  const dietPatterns = DIET_FORBIDDEN_PATTERNS[profile.dietType] || [];
  const maxPrep = Number(profile.maxPrepMinutes);
  const violations: string[] = [];
  let macroFixes = 0;

  const sanitized = recipes.map((recipe) => {
    const dishFullText = `${recipe.title} ${recipe.subtitle} ${recipe.categoryTag} ${recipe.steps.join(' ')}`;

    if (maxPrep > 0 && recipe.prepMinutes > maxPrep) {
      violations.push(
        `"${recipe.title}" takes ${recipe.prepMinutes} mins (exceeds ${maxPrep} min limit)`
      );
    }

    // Enforce realistic <= 5-minute express preparation (no soaking/grinding/stuffed flatbreads/rava upma)
    if (maxPrep === 5) {
      for (const slowRegex of EXPRESS_5MIN_SLOW_PATTERNS) {
        if (slowRegex.test(dishFullText)) {
          violations.push(
            `"${recipe.title}" requires >5 min prep/cooking (${slowRegex.source}); use true <=5 min express dishes like sprouts chaat, sattu/fruit smoothie, doi-chira, paneer/egg toast, or instant oats`
          );
          break;
        }
      }
    }

    // Enforce authentic regional cuisine (block Continental salads in Bengali or Pan-Indian)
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
  const age = AGE_MAP[profile.ageGroup] || AGE_MAP.adult;
  const gender = GENDER_MAP[profile.gender] || GENDER_MAP.neutral;
  const cond = CONDITION_MAP[profile.healthCondition] || CONDITION_MAP.none;
  const cuisineSpec = CUISINE_RULES[profile.cuisine] || CUISINE_RULES.bengali;
  const dietLabel = DIET_LABELS[profile.dietType] || DIET_LABELS.vegetarian;
  const prep = Number(profile.maxPrepMinutes);

  const langInstruction =
    lang === 'bn'
      ? 'Write all user-facing display fields (categoryTag, title, subtitle, glycemicTag, healthRationale, ingredients.quantity, ingredients.displayName, ingredients.aisle, pantrySwap fields, steps) in natural, clean Bengali Unicode (বাংলা). Keep ingredients.englishSearchQuery and photoKeywords strictly in concise English.'
      : 'Write all fields in clear, warm, practical English.';

  let timingRule = `Every recipe MUST realistically cook from scratch in <= ${prep || 15} minutes.`;
  if (prep === 5) {
    timingRule =
      'STRICT 5-MINUTE EXPRESS RULE: Every dish MUST genuinely take <= 5 minutes start-to-plate with ZERO soaking, grinding, or multi-veggie sautéing. Actively include refreshing, ready-in-5-min dishes such as Sprouted Moong & Cucumber Chaat, Roasted Chana Sattu / Curd Smoothie, Doi-Chira with Banana & Flaxseeds, Mashed Paneer/Chhena Herb Toast, Instant Rolled Oats Bowl, or Quick Egg Bhurji/Poached Egg Toast (when diet permits). NEVER output moong dal chilla, rava/suji upma, paratha, idli, or dosa for 5 minutes.';
  } else if (prep === 0) {
    timingRule =
      'WEEKEND / NO TIME BOUND (20-40 mins allowed): Include beloved traditional rolled, stuffed, or slow-cooked breakfast classics matching the cuisine while honoring all dietary care exclusions.';
  }

  const servingRule =
    'PROPER SERVING & ACCOMPANIMENT RULE: Every dish must be presented and served as a complete, proper breakfast plate with its authentic accompaniment/garnish (e.g., roasted cumin curd/doi, fresh coriander-mint chutney, lemon wedge, sliced cucumber/tomato, or warm ginger-tulsi tea pairing) clearly stated in the subtitle and final serving step.';

  const exclusionsRule =
    cond.exclusions.length > 0
      ? `STRICTLY FORBIDDEN INGREDIENTS (NEVER INCLUDE): ${cond.exclusions.join(', ')}.`
      : 'Use wholesome everyday household ingredients.';

  const pantryNote = profile.pantryInput?.trim()
    ? `MANDATORY PANTRY INGREDIENT RULE: The user has entered "${profile.pantryInput.trim().slice(0, 220)}" on hand. You MUST creatively feature at least one of those pantry ingredients inside EVERY SINGLE ONE of the 3 generated recipes (all 3 options, not just 1).`
    : '';

  const excludeNote =
    excludeTitles.length > 0
      ? `VARIETY RULE: Do NOT repeat these previously shown dish titles: ${excludeTitles.slice(0, 8).join('; ')}.`
      : '';

  const systemPrompt = `You are NutriDawn's Clinical Culinary Architect. Generate exactly 3 distinct, imaginative, home-cookable breakfast recipes aligned with WHO, IMA, and ICMR-NIN dietary frameworks.

User Profile:
- Life Stage: ${age.label} (${age.nutrients}; Texture: ${age.texture})
- Nutritional Modifier: ${gender.label} (${gender.focus})
- Cuisine: ${cuisineSpec.label} — ${cuisineSpec.strictGuidance}
- Diet: ${dietLabel}
- Dietary Care Mode: ${cond.label} (${cond.standardRef}) — ${cond.rule}

Rules:
- ${timingRule}
- ${servingRule}
- ${exclusionsRule}
- ${langInstruction}
${pantryNote ? `- ${pantryNote}` : ''} ${excludeNote ? `- ${excludeNote}` : ''}
${safetyFeedback ? `- CRITICAL SAFETY CORRECTION: ${safetyFeedback}` : ''}
- Ensure calories accurately match (proteinGrams * 4) + (carbsGrams * 4) + (fatGrams * 9).
- Return ONLY valid JSON matching:
{"options":[{"id":"opt-1","categoryTag":"Bengali Heritage","title":"Dish Name","subtitle":"1-line summary with proper accompaniment","prepMinutes":5,"calories":290,"proteinGrams":14,"carbsGrams":34,"fatGrams":8,"glycemicTag":"Low-GI Balanced","healthRationale":"Why this fits","photoKeywords":"3 English keywords","ingredients":[{"quantity":"1/2 cup","displayName":"Sprouted moong","englishSearchQuery":"sprouted moong","aisle":"Produce & Sprouts"}],"pantrySwap":{"original":"White bread","replacement":"Multigrain toast","impactNote":"Higher fiber"},"steps":["Step 1","Step 2","Step 3","Step 4: Plate neatly and serve with accompaniment"]}]}`;

  const userPrompt = `Generate 3 creative, authentic, properly served, time-accurate ${cuisineSpec.label} (${dietLabel}) breakfast options in strict JSON for ${age.label} (${cond.label})${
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
      subtitle: String(opt.subtitle || 'Wholesome, balanced morning meal served fresh.'),
      prepMinutes: Math.max(1, Math.round(Number(opt.prepMinutes) || 10)),
      calories: Math.max(100, Math.round(Number(opt.calories) || 300)),
      proteinGrams: Math.max(1, Math.round(Number(opt.proteinGrams) || 12)),
      carbsGrams: Math.max(1, Math.round(Number(opt.carbsGrams) || 35)),
      fatGrams: Math.max(1, Math.round(Number(opt.fatGrams) || 8)),
      glycemicTag: String(opt.glycemicTag || 'Balanced Energy'),
      healthRationale: String(
        opt.healthRationale || 'Formulated for balanced morning energy and micronutrient coverage.'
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

function parseJsonFromModelText(rawContent: string): RecipeOption[] {
  const content = String(rawContent || '')
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '');

  if (!content) throw new Error('Empty AI response.');
  const firstBrace = content.indexOf('{');
  const lastBrace = content.lastIndexOf('}');
  const slice =
    firstBrace !== -1 && lastBrace > firstBrace
      ? content.slice(firstBrace, lastBrace + 1)
      : content;
  const repaired = slice.replace(/,\s*([}\]])/g, '$1');
  const parsed = JSON.parse(repaired);
  const normalized = normalizeOptions(parsed);
  if (normalized.length === 0) throw new Error('No recipes parsed from response.');
  return normalized;
}

async function callSelectedProvider(
  systemPrompt: string,
  userPrompt: string,
  hasVarietySeed: boolean
): Promise<RecipeOption[]> {
  const settings = getApiSettings();
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 28000);
  const temperature = hasVarietySeed ? 0.82 : 0.72;

  try {
    // Option 3: Direct Google Gemini API (BYOK)
    if (settings.mode === 'gemini_byok') {
      const apiKey = settings.geminiKey.trim();
      if (!apiKey) {
        throw new Error('Please enter your Google Gemini API key in API Settings (Key icon) or switch to Free Built-In Proxy.');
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
        throw new Error('Please enter your Groq API key in API Settings (Key icon) or switch to Free Built-In Proxy.');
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
          max_tokens: 4500,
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

    // Option 1 (Default): Built-in Cloudflare Groq Proxy (Zero Key Required)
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
        max_tokens: 4500,
        response_format: { type: 'json_object' },
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`Cloudflare Groq proxy HTTP ${res.status}: ${errText.slice(0, 140)}`);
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
  updateGuardrailStats({ totalGenerations: 1 });
  const hasVarietySeed = excludeTitles.length > 0;

  // Attempt 1
  const { systemPrompt, userPrompt } = buildPrompts(profile, lang, excludeTitles);
  const firstRaw = await callSelectedProvider(systemPrompt, userPrompt, hasVarietySeed);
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
    true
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
