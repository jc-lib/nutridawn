export type Language = 'en' | 'bn';

export type AgeGroup = 'kids' | 'teen' | 'young_adult' | 'adult' | 'senior';

export type Gender = 'female' | 'male' | 'neutral';

export type HealthCondition =
  | 'none'
  | 'diabetes'
  | 'hypertension'
  | 'acidity'
  | 'hormonal'
  | 'weight_energy';

export type CuisineType = 'bengali' | 'indian' | 'continental' | 'mix';

export type DietType = 'vegetarian' | 'eggetarian' | 'non_vegetarian' | 'vegan';

export type ApiProviderMode = 'proxy' | 'groq_byok' | 'gemini_byok';

export interface ApiSettings {
  mode: ApiProviderMode;
  groqKey: string;
  geminiKey: string;
}

export interface UserProfile {
  ageGroup: AgeGroup;
  gender: Gender;
  healthCondition: HealthCondition;
  cuisine: CuisineType;
  dietType: DietType;
  maxPrepMinutes: number; // 0 = Weekend / No Time Bound
  pantryInput: string;
}

export interface IngredientItem {
  quantity: string;
  displayName: string;
  englishSearchQuery: string;
  aisle: string;
}

export interface PantrySwap {
  original: string;
  replacement: string;
  impactNote: string;
}

export interface RecipeOption {
  id: string;
  categoryTag: string;
  title: string;
  titleBn?: string;
  subtitle: string;
  prepMinutes: number;
  calories: number;
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
  glycemicTag: string;
  healthRationale: string;
  photoKeywords: string;
  ingredients: IngredientItem[];
  pantrySwap: PantrySwap;
  steps: string[];
  source: 'ai' | 'fallback';
  macroCorrected?: boolean;
  guardrailVerified?: boolean;
}

export interface GuardrailStats {
  totalGenerations: number;
  firstPassValidations: number;
  blockedViolations: number;
  macroCorrections: number;
}