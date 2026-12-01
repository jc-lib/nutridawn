export type Language = 'en' | 'bn';

export type AgeGroupId = 'kids' | 'teen' | 'young_adult' | 'adult' | 'senior';
export type GenderId = 'female' | 'male' | 'neutral';
export type CuisineId = 'bengali' | 'indian' | 'continental' | 'mix';
export type DietTypeId = 'vegetarian' | 'eggetarian' | 'non_vegetarian' | 'vegan';
export type PrepTimeId = 5 | 10 | 15 | 0;
export type HealthConditionId =
  | 'none'
  | 'diabetes'
  | 'hypertension'
  | 'acidity'
  | 'hormonal'
  | 'weight_energy';

export interface UserProfile {
  ageGroup: AgeGroupId;
  gender: GenderId;
  cuisine: CuisineId;
  dietType: DietTypeId;
  maxPrepMinutes: PrepTimeId;
  healthCondition: HealthConditionId;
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

export type DishVisualCategory =
  | 'poha_upma'
  | 'chilla_pancake'
  | 'doi_chira_bowl'
  | 'khichdi_daliya'
  | 'idli_dosa'
  | 'sprout_paneer_bowl'
  | 'sattu_toast'
  | 'eggs_toast'
  | 'sweet_oats_bowl'
  | 'paratha_dal';

export interface RecipeOption {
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
  visualCategory?: DishVisualCategory;
  ingredients: IngredientItem[];
  pantrySwap: PantrySwap;
  steps: string[];
  savedAt?: number;
  source?: 'ai' | 'pantry';
  guardrailVerified?: boolean;
  macroCorrected?: boolean;
}

export interface BasketItem {
  key: string;
  recipeTitle: string;
  displayName: string;
  quantity: string;
  englishSearchQuery: string;
  aisle: string;
}

export interface GuardrailStats {
  totalGenerations: number;
  firstPassValidations: number;
  blockedViolations: number;
  macroCorrections: number;
}
