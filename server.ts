import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DEFAULT_CLOUDFLARE_WORKER_URL = 'https://nutridawn-api.clbrsnc.workers.dev';
const DEFAULT_GROQ_MODEL = 'openai/gpt-oss-120b';

const AGE_MAP: Record<string, { label: string; nutrients: string; texture: string }> = {
  kids: {
    label: 'Kids (5-12 yrs)',
    nutrients:
      'Calcium, Iron, Brain-Healthy Fats & Complete Protein for steady growth and school focus',
    texture: 'Kid-friendly, mild spices, bite-sized and inviting presentation',
  },
  teen: {
    label: 'Teen (13-19 yrs)',
    nutrients:
      'High Protein, Iron, Zinc, Calcium & Complex Carbs for active growth spurts and stamina',
    texture: 'Filling, energizing, easy to eat before school or classes',
  },
  young_adult: {
    label: 'Young Adult (20-35 yrs)',
    nutrients:
      'Sustained-release Complex Carbs, Lean Protein, B-Vitamins & Magnesium for busy workdays',
    texture: 'Quick-prep, portable or desk-friendly wholesome meals',
  },
  adult: {
    label: 'Adult (36-59 yrs)',
    nutrients:
      'Soluble Dietary Fiber, Lean Protein, Potassium & Antioxidants for metabolic and heart wellness',
    texture: 'Balanced glycemic load, moderate healthy fats',
  },
  senior: {
    label: 'Senior (60+ yrs)',
    nutrients:
      'Soft-textured Easily Digestible Protein, Vitamin D, Calcium, Potassium & Gut-friendly Fiber',
    texture: 'Soft, easy-to-chew, gentle on digestion, minimal oil',
  },
};

const GENDER_MAP: Record<string, { label: string; focus: string }> = {
  female: {
    label: 'Female',
    focus: 'Extra emphasis on Dietary Iron, Folate, Calcium & Vitamin B12',
  },
  male: {
    label: 'Male',
    focus: 'Extra emphasis on Lean Protein, Zinc, Magnesium & Heart-Healthy Fiber',
  },
  neutral: {
    label: 'Prefer not to say',
    focus: 'Balanced Micronutrients, Complete Plant/Animal Protein & Dietary Fiber',
  },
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
    rule: 'Strictly Low Glycemic Index (GI < 55), zero added sugars or refined flours, high soluble fiber paired with >= 10g protein or healthy fats to blunt glucose spikes.',
    exclusions: [
      'refined sugar',
      'white sugar',
      'jaggery',
      'gur',
      'honey',
      'white bread',
      'maida',
      'corn syrup',
      'maple syrup',
      'sweetened condensed milk',
    ],
    forbiddenPatterns: [
      /\b(white\s+sugar|refined\s+sugar|cane\s+sugar|powdered\s+sugar|icing\s+sugar|sugar\s+syrup)\b/i,
      /\b(jaggery|gur|gud|honey|maple\s+syrup|corn\s+syrup|condensed\s+milk)\b/i,
      /\b(maida|all[- ]purpose\s+flour|refined\s+flour|white\s+bread)\b/i,
    ],
    maxCalories: 460,
  },
  hypertension: {
    label: 'Heart & Blood Pressure Care (Low-Salt)',
    standardRef: 'AHA / DASH Sodium Target (< 350-400 mg sodium per breakfast)',
    rule: 'DASH-inspired low-sodium preparation (<= 1/4 tsp salt max), rich in potassium and magnesium; season with herbs, lemon, roasted cumin, and spices.',
    exclusions: [
      'pickles',
      'achar',
      'papad',
      'processed cheese',
      'salted butter',
      'soy sauce',
      'baking soda',
      'msg',
      'instant noodle seasoning',
    ],
    forbiddenPatterns: [
      /\b(pickle|pickles|achar|papad|papadum)\b/i,
      /\b(processed\s+cheese|cheese\s+slice|salted\s+butter|soy\s+sauce|baking\s+soda|monosodium|msg)\b/i,
    ],
  },
  acidity: {
    label: 'Light & Easy on Digestion',
    standardRef: 'Alkaline-Leaning Non-Irritant Morning Meal Framework',
    rule: 'Alkaline-leaning, soothing, non-greasy, easily digestible ingredients gentle on sensitive stomachs; avoid deep-frying and harsh chili/acid triggers.',
    exclusions: [
      'deep-fried items',
      'red chili powder',
      'vinegar',
      'heavy cream',
      'raw onion',
      'excess garlic',
    ],
    forbiddenPatterns: [
      /\b(red\s+chili\s+powder|red\s+chilli\s+powder|cayenne|vinegar|heavy\s+cream|deep[- ]fr(y|ied))\b/i,
    ],
  },
  hormonal: {
    label: 'Hormonal & Thyroid Balance',
    standardRef: 'Anti-Inflammatory Whole-Food Selenium/Zinc/Omega-3 Guide',
    rule: 'Anti-inflammatory whole foods rich in selenium, zinc, omega-3s, and high fiber; strictly avoid refined flour and sugary spreads.',
    exclusions: [
      'refined flour (maida)',
      'sugary spreads',
      'deep-fried snacks',
      'ultra-processed cereals',
    ],
    forbiddenPatterns: [
      /\b(maida|refined\s+flour|chocolate\s+spread|nutella|cornflakes|deep[- ]fr(y|ied))\b/i,
    ],
  },
  weight_energy: {
    label: 'Weight & Steady Energy Balance',
    standardRef: 'High-Satiety Moderate-Calorie Band (240-390 kcal)',
    rule: 'High satiety-to-calorie ratio (260-380 kcal), high protein and soluble fiber, minimal added oils (<= 1 tsp).',
    exclusions: ['heavy cream', 'deep frying', 'refined sugar', 'mayonnaise'],
    forbiddenPatterns: [
      /\b(heavy\s+cream|mayonnaise|refined\s+sugar|white\s+sugar|deep[- ]fr(y|ied))\b/i,
    ],
    maxCalories: 410,
  },
};

const CUISINE_LABELS: Record<string, string> = {
  bengali: 'Bengali Home-Style',
  indian: 'Pan-Indian Quick',
  continental: 'Continental Light',
  mix: 'Any / Chef Mix (blend of Bengali, Indian & Continental)',
};

const DIET_LABELS: Record<string, string> = {
  vegetarian: 'Vegetarian (no meat, fish, or eggs)',
  eggetarian: 'Eggetarian (vegetarian plus eggs)',
  non_vegetarian: 'Non-Vegetarian',
  vegan: 'Vegan (100% plant-based, no dairy, honey, or eggs)',
};

const RECIPE_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    options: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          categoryTag: { type: Type.STRING },
          title: { type: Type.STRING },
          subtitle: { type: Type.STRING },
          prepMinutes: { type: Type.INTEGER },
          calories: { type: Type.INTEGER },
          proteinGrams: { type: Type.INTEGER },
          carbsGrams: { type: Type.INTEGER },
          fatGrams: { type: Type.INTEGER },
          glycemicTag: { type: Type.STRING },
          healthRationale: { type: Type.STRING },
          photoKeywords: { type: Type.STRING },
          ingredients: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                quantity: { type: Type.STRING },
                displayName: { type: Type.STRING },
                englishSearchQuery: { type: Type.STRING },
                aisle: { type: Type.STRING },
              },
              required: ['quantity', 'displayName', 'englishSearchQuery', 'aisle'],
            },
          },
          pantrySwap: {
            type: Type.OBJECT,
            properties: {
              original: { type: Type.STRING },
              replacement: { type: Type.STRING },
              impactNote: { type: Type.STRING },
            },
            required: ['original', 'replacement', 'impactNote'],
          },
          steps: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
        },
        required: [
          'id',
          'categoryTag',
          'title',
          'subtitle',
          'prepMinutes',
          'calories',
          'proteinGrams',
          'carbsGrams',
          'fatGrams',
          'glycemicTag',
          'healthRationale',
          'photoKeywords',
          'ingredients',
          'pantrySwap',
          'steps',
        ],
      },
    },
  },
  required: ['options'],
};

interface NormalizedRecipe {
  id: string;
  categoryTag: string;
  title: string;
  subtitle: string;
  prepMinutes: number;
  calories: number;
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
  glycemicTag: string;
  healthRationale: string;
  photoKeywords: string;
  ingredients: Array<{
    quantity: string;
    displayName: string;
    englishSearchQuery: string;
    aisle: string;
  }>;
  pantrySwap: {
    original: string;
    replacement: string;
    impactNote: string;
  };
  steps: string[];
  source: 'ai';
}

interface PromptBody {
  ageGroup: string;
  gender: string;
  cuisine: string;
  dietType: string;
  maxPrepMinutes: number;
  healthCondition: string;
  language: 'en' | 'bn';
  pantryInput?: string;
  excludeTitles?: string[];
  safetyFeedback?: string;
}

function buildPrompt(body: PromptBody): { systemPrompt: string; userPrompt: string } {
  const age = AGE_MAP[body.ageGroup] || AGE_MAP.adult;
  const gender = GENDER_MAP[body.gender] || GENDER_MAP.neutral;
  const cond = CONDITION_MAP[body.healthCondition] || CONDITION_MAP.none;
  const cuisineLabel = CUISINE_LABELS[body.cuisine] || CUISINE_LABELS.bengali;
  const dietLabel = DIET_LABELS[body.dietType] || DIET_LABELS.vegetarian;
  const prep = Number(body.maxPrepMinutes);
  const isWeekend = prep === 0;
  const lang = body.language === 'bn' ? 'bn' : 'en';

  const langInstruction =
    lang === 'bn'
      ? 'Write all user-facing display fields (categoryTag, title, subtitle, glycemicTag, healthRationale, ingredients.quantity, ingredients.displayName, ingredients.aisle, pantrySwap fields, steps) in natural, clean Bengali Unicode (বাংলা). Keep ingredients.englishSearchQuery and photoKeywords strictly in concise English.'
      : 'Write all fields in clear, warm, practical English.';

  let timingRule = `Every recipe MUST realistically cook from scratch in <= ${prep || 15} minutes.`;
  if (prep === 5) {
    timingRule =
      'STRICT 5-MINUTE EXPRESS RULE: Every dish must genuinely take <= 5 minutes start-to-plate (quick pan poached egg/bhurji, no-cook doi-chira, sattu drink, sprout chaat, yogurt chia bowls, paneer toast). Never suggest raw dal soaking, rolled parathas, or slow curries.';
  } else if (isWeekend) {
    timingRule =
      'WEEKEND / NO TIME BOUND (20-40 mins allowed): Include beloved traditional rolled, stuffed, or slow-cooked breakfast classics matching the cuisine while strictly honoring all dietary care exclusions.';
  }

  const exclusionsRule =
    cond.exclusions.length > 0
      ? `STRICTLY FORBIDDEN INGREDIENTS (NEVER INCLUDE): ${cond.exclusions.join(', ')}.`
      : 'Use wholesome everyday household ingredients.';

  const pantryNote =
    body.pantryInput && body.pantryInput.trim().length > 0
      ? `PANTRY PREFERENCE: Highlight or incorporate these ingredients already on hand where appropriate: ${body.pantryInput.trim().slice(0, 220)}.`
      : '';

  const excludeNote =
    Array.isArray(body.excludeTitles) && body.excludeTitles.length > 0
      ? `VARIETY RULE: Do NOT repeat these previously shown dish titles: ${body.excludeTitles.slice(0, 8).join('; ')}. Offer 3 genuinely fresh alternatives.`
      : '';

  const safetyRetryNote = body.safetyFeedback
    ? `CRITICAL SAFETY CORRECTION FROM VALIDATOR: ${body.safetyFeedback}`
    : '';

  const systemPrompt = `You are NutriDawn's Clinical Culinary Architect. Generate exactly 3 distinct, realistic, home-cookable breakfast recipes aligned with WHO, IMA, and ICMR-NIN dietary frameworks.

User Profile:
- Life Stage: ${age.label} (Baseline nutrients: ${age.nutrients}; Texture: ${age.texture})
- Nutritional Modifier: ${gender.label} (${gender.focus})
- Cuisine: ${cuisineLabel}
- Diet: ${dietLabel}
- Dietary Care Mode: ${cond.label} (${cond.standardRef}) — ${cond.rule}

Rules:
- ${timingRule}
- ${exclusionsRule}
- ${langInstruction}
${pantryNote ? `- ${pantryNote}` : ''}
${excludeNote ? `- ${excludeNote}` : ''}
${safetyRetryNote ? `- ${safetyRetryNote}` : ''}
- Make each recipe have 4 to 7 concise, clearly measured ingredients grouped into sensible grocery aisles (e.g. "Fresh Produce", "Grains & Pulses", "Dairy & Eggs", "Spices & Staples", "Nuts & Seeds").
- Estimate calories, proteinGrams, carbsGrams, fatGrams realistically based on standard ICMR-NIN / USDA serving weights.
- Return ONLY valid JSON (no markdown fences or commentary) matching this exact structure:
{"options":[{"id":"opt-1","categoryTag":"Bengali Heritage","title":"Dish Name","subtitle":"1-line summary","prepMinutes":10,"calories":290,"proteinGrams":14,"carbsGrams":34,"fatGrams":8,"glycemicTag":"Low-GI Balanced","healthRationale":"Why this fits","photoKeywords":"3 English keywords","ingredients":[{"quantity":"1/2 cup","displayName":"Rolled oats","englishSearchQuery":"rolled oats","aisle":"Grains & Pulses"}],"pantrySwap":{"original":"White bread","replacement":"Multigrain toast","impactNote":"Higher fiber"},"steps":["Step 1","Step 2","Step 3","Step 4"]}]}`;

  const userPrompt = `Generate 3 realistic, safe, time-accurate ${cuisineLabel} (${dietLabel}) breakfast options in strict JSON for ${age.label} (${cond.label}).`;

  return { systemPrompt, userPrompt };
}

function parseJsonSafe(rawText: string): unknown {
  const trimmed = String(rawText || '')
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '');
  try {
    return JSON.parse(trimmed);
  } catch {
    const firstBrace = trimmed.indexOf('{');
    const lastBrace = trimmed.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      return JSON.parse(trimmed.slice(firstBrace, lastBrace + 1));
    }
    throw new Error('Model response was not valid JSON.');
  }
}

function normalizeOptions(rawParsed: unknown): NormalizedRecipe[] {
  const list = Array.isArray((rawParsed as { options?: unknown[] })?.options)
    ? (rawParsed as { options: Record<string, unknown>[] }).options
    : [];

  return list.slice(0, 3).map((opt, idx) => {
    const ingredientsRaw = Array.isArray(opt.ingredients) ? opt.ingredients : [];
    const ingredients = ingredientsRaw.map((ing) => {
      const i = (ing || {}) as Record<string, unknown>;
      return {
        quantity: String(i.quantity || '1 serving'),
        displayName: String(i.displayName || 'Whole ingredient'),
        englishSearchQuery: String(i.englishSearchQuery || i.displayName || 'groceries'),
        aisle: String(i.aisle || 'Kitchen Staples'),
      };
    });

    const swap = (opt.pantrySwap || {}) as Record<string, unknown>;
    const stepsRaw = Array.isArray(opt.steps) ? opt.steps : [];

    return {
      id:
        typeof opt.id === 'string' && opt.id.trim()
          ? `${opt.id.trim()}-${Date.now()}-${idx}`
          : `nd-${Date.now()}-${idx}`,
      categoryTag: String(opt.categoryTag || 'Balanced Morning'),
      title: String(opt.title || `Morning Option ${idx + 1}`),
      subtitle: String(opt.subtitle || 'Wholesome, balanced morning meal.'),
      prepMinutes: Math.max(1, Math.round(Number(opt.prepMinutes) || 10)),
      calories: Math.max(100, Math.round(Number(opt.calories) || 300)),
      proteinGrams: Math.max(1, Math.round(Number(opt.proteinGrams) || 12)),
      carbsGrams: Math.max(1, Math.round(Number(opt.carbsGrams) || 35)),
      fatGrams: Math.max(1, Math.round(Number(opt.fatGrams) || 8)),
      glycemicTag: String(opt.glycemicTag || 'Balanced Energy'),
      healthRationale: String(
        opt.healthRationale ||
          'Formulated for balanced morning energy and micronutrient coverage.'
      ),
      photoKeywords: String(opt.photoKeywords || opt.title || 'healthy breakfast'),
      ingredients,
      pantrySwap: {
        original: String(swap.original || 'Refined morning staple'),
        replacement: String(swap.replacement || 'Whole-grain nutrient-dense swap'),
        impactNote: String(swap.impactNote || 'Improves fiber and micronutrient balance.'),
      },
      steps:
        stepsRaw.length > 0
          ? stepsRaw.map((s) => String(s))
          : ['Prepare ingredients fresh, cook gently, and serve warm.'],
      source: 'ai',
    };
  });
}

/**
 * Deterministic Post-Generation Ingredient Safety Validator.
 * Scans all generated ingredients against the active Wellness Mode's exclusion patterns.
 */
function validateRecipesAgainstCareMode(
  recipes: NormalizedRecipe[],
  conditionId: string
): { valid: boolean; violations: string[] } {
  const spec = CONDITION_MAP[conditionId] || CONDITION_MAP.none;
  if (spec.forbiddenPatterns.length === 0) {
    return { valid: true, violations: [] };
  }

  const violations: string[] = [];
  for (const recipe of recipes) {
    for (const ing of recipe.ingredients) {
      const checkText = `${ing.displayName} ${ing.englishSearchQuery}`;
      for (const regex of spec.forbiddenPatterns) {
        if (regex.test(checkText)) {
          violations.push(
            `"${recipe.title}" included forbidden ingredient "${ing.englishSearchQuery}" for ${spec.label}`
          );
        }
      }
    }
  }

  return { valid: violations.length === 0, violations };
}

async function generateViaCloudflareGroq(
  systemPrompt: string,
  userPrompt: string,
  hasVarietySeed: boolean
): Promise<NormalizedRecipe[]> {
  const workerUrl = (
    process.env.CLOUDFLARE_WORKER_URL || DEFAULT_CLOUDFLARE_WORKER_URL
  ).trim();
  const model = (process.env.GROQ_MODEL || DEFAULT_GROQ_MODEL).trim();

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 22000);

  try {
    const res = await fetch(workerUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        temperature: hasVarietySeed ? 0.78 : 0.52,
        max_tokens: 2800,
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`Cloudflare Groq proxy HTTP ${res.status}: ${errText.slice(0, 140)}`);
    }

    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
      options?: unknown[];
    };

    if (Array.isArray(data?.options) && data.options.length > 0) {
      return normalizeOptions(data);
    }

    const content = data?.choices?.[0]?.message?.content;
    if (!content) {
      throw new Error('Cloudflare Groq proxy returned an empty message.');
    }

    const parsed = parseJsonSafe(content);
    const normalized = normalizeOptions(parsed);
    if (normalized.length === 0) {
      throw new Error('Cloudflare Groq proxy returned 0 recipes.');
    }
    return normalized;
  } finally {
    clearTimeout(timeoutId);
  }
}

async function generateViaDirectGroq(
  systemPrompt: string,
  userPrompt: string,
  hasVarietySeed: boolean
): Promise<NormalizedRecipe[]> {
  const groqKey = process.env.GROQ_API_KEY?.trim();
  if (!groqKey || groqKey === 'MY_GROQ_API_KEY') {
    throw new Error('Direct GROQ_API_KEY not configured.');
  }

  const model = (process.env.GROQ_MODEL || DEFAULT_GROQ_MODEL).trim();
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 22000);

  try {
    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${groqKey}`,
      },
      signal: controller.signal,
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        temperature: hasVarietySeed ? 0.78 : 0.52,
        max_tokens: 2800,
        response_format: { type: 'json_object' },
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`Direct Groq HTTP ${res.status}: ${errText.slice(0, 140)}`);
    }

    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = data?.choices?.[0]?.message?.content;
    if (!content) throw new Error('Direct Groq returned an empty response.');
    const normalized = normalizeOptions(parseJsonSafe(content));
    if (normalized.length === 0) throw new Error('Direct Groq returned 0 recipes.');
    return normalized;
  } finally {
    clearTimeout(timeoutId);
  }
}

async function generateViaGeminiBackup(
  systemPrompt: string,
  userPrompt: string
): Promise<NormalizedRecipe[]> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('Backup GEMINI_API_KEY is not configured in Settings > Secrets.');
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: userPrompt,
    config: {
      systemInstruction: systemPrompt,
      responseMimeType: 'application/json',
      responseSchema: RECIPE_RESPONSE_SCHEMA,
    },
  });

  const rawText = (response.text ?? '').trim();
  if (!rawText) throw new Error('Gemini backup returned an empty response.');
  const normalized = normalizeOptions(parseJsonSafe(rawText));
  if (normalized.length === 0) throw new Error('Gemini backup returned 0 recipes.');
  return normalized;
}

async function executeProviderCascade(
  body: PromptBody,
  hasVarietySeed: boolean
): Promise<{ options: NormalizedRecipe[]; provider: string }> {
  const { systemPrompt, userPrompt } = buildPrompt(body);
  const errors: string[] = [];

  // 1. Primary: Groq via Cloudflare Worker
  try {
    const options = await generateViaCloudflareGroq(
      systemPrompt,
      userPrompt,
      hasVarietySeed
    );
    return { options, provider: 'groq-cloudflare' };
  } catch (err) {
    errors.push(`Cloudflare Groq: ${err instanceof Error ? err.message : String(err)}`);
  }

  // 2. Secondary: Direct Groq API (if GROQ_API_KEY is configured)
  if (process.env.GROQ_API_KEY && process.env.GROQ_API_KEY !== 'MY_GROQ_API_KEY') {
    try {
      const options = await generateViaDirectGroq(
        systemPrompt,
        userPrompt,
        hasVarietySeed
      );
      return { options, provider: 'groq-direct' };
    } catch (err) {
      errors.push(`Direct Groq: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  // 3. Backup: Gemini via @google/genai
  try {
    const options = await generateViaGeminiBackup(systemPrompt, userPrompt);
    return { options, provider: 'gemini-backup' };
  } catch (err) {
    errors.push(`Gemini Backup: ${err instanceof Error ? err.message : String(err)}`);
  }

  throw new Error(errors.join(' | '));
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/breakfasts', async (req, res) => {
    try {
      const raw = req.body || {};
      const body: PromptBody = {
        ageGroup: String(raw.ageGroup || 'adult'),
        gender: String(raw.gender || 'neutral'),
        cuisine: String(raw.cuisine || 'bengali'),
        dietType: String(raw.dietType || 'vegetarian'),
        maxPrepMinutes: Number(raw.maxPrepMinutes ?? 15),
        healthCondition: String(raw.healthCondition || 'none'),
        language: raw.language === 'bn' ? 'bn' : 'en',
        pantryInput: typeof raw.pantryInput === 'string' ? raw.pantryInput : '',
        excludeTitles: Array.isArray(raw.excludeTitles)
          ? raw.excludeTitles.map(String)
          : [],
      };

      const hasVarietySeed = (body.excludeTitles?.length ?? 0) > 0;
      let result = await executeProviderCascade(body, hasVarietySeed);

      // Post-generation Ingredient Safety Validator — retry once if any care-mode exclusion violated
      const validation = validateRecipesAgainstCareMode(
        result.options,
        body.healthCondition
      );
      if (!validation.valid) {
        console.warn('[NutriDawn Validator] Retrying due to exclusion hit:', validation.violations);
        try {
          const retryResult = await executeProviderCascade(
            {
              ...body,
              safetyFeedback: `Previous draft violated exclusions (${validation.violations.join('; ')}). Replace those ingredients strictly.`,
            },
            true
          );
          const retryCheck = validateRecipesAgainstCareMode(
            retryResult.options,
            body.healthCondition
          );
          if (retryCheck.valid) {
            result = retryResult;
          }
        } catch {
          // Keep initial result if retry fails
        }
      }

      res.json({
        options: result.options,
        provider: result.provider,
      });
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : 'All live recipe providers are currently unavailable.';
      console.error('[NutriDawn /api/breakfasts error]:', message);
      res.status(503).json({
        error: message,
        code: 'ALL_PROVIDERS_UNAVAILABLE',
      });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`NutriDawn server running at http://0.0.0.0:${port}`);
  });
}

startServer();
