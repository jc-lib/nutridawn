import React, { useState, useEffect } from 'react';
import {
  Key,
  Sparkles,
  Clock,
  Flame,
  ShieldCheck,
  ChefHat,
  Utensils,
  AlertCircle,
  CheckCircle2,
  X,
  RefreshCw,
  ShoppingBag,
  HeartPulse,
  Leaf,
  BookOpen,
} from 'lucide-react';
import type {
  AgeGroup,
  ApiSettings,
  CuisineType,
  DietType,
  Gender,
  HealthCondition,
  Language,
  RecipeOption,
  UserProfile,
} from './types/nutridawn';
import {
  generateValidatedBreakfasts,
  getApiSettings,
  getGuardrailStats,
} from './services/recipeService';
import { ApiSettingsModal } from './components/ApiSettingsModal';

const PROFILE_STORAGE_KEY = 'nutridawn_user_profile_v1';
const LANG_STORAGE_KEY = 'nutridawn_lang_v1';

const DEFAULT_PROFILE: UserProfile = {
  ageGroup: 'adult',
  gender: 'neutral',
  healthCondition: 'none',
  cuisine: 'bengali',
  dietType: 'vegetarian',
  maxPrepMinutes: 15,
  pantryInput: '',
};

export function App() {
  const [lang, setLang] = useState<Language>(() => {
    try {
      const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
      return saved === 'bn' ? 'bn' : 'en';
    } catch {
      return 'en';
    }
  });

  const [profile, setProfile] = useState<UserProfile>(() => {
    try {
      const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
      if (raw) {
        return { ...DEFAULT_PROFILE, ...JSON.parse(raw) };
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_PROFILE;
  });

  const [apiSettings, setApiSettings] = useState<ApiSettings>(() => getApiSettings());
  const [isApiModalOpen, setIsApiModalOpen] = useState(false);

  const [recipes, setRecipes] = useState<RecipeOption[]>([]);
  const [usedFallback, setUsedFallback] = useState(false);
  const [loading, setLoading] = useState(false);
  const [progressStep, setProgressStep] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [selectedRecipe, setSelectedRecipe] = useState<RecipeOption | null>(null);
  const [seenTitles, setSeenTitles] = useState<string[]>([]);
  const [stats, setStats] = useState(() => getGuardrailStats());

  const isBn = lang === 'bn';

  useEffect(() => {
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // ignore
    }
  }, [lang]);

  useEffect(() => {
    try {
      window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // ignore
    }
  }, [profile]);

  useEffect(() => {
    if (!loading) {
      setProgressStep(0);
      return;
    }
    const timer = window.setInterval(() => {
      setProgressStep((prev) => (prev < 3 ? prev + 1 : prev));
    }, 1100);
    return () => window.clearInterval(timer);
  }, [loading]);

  const handleGenerate = async (isRefresh = false) => {
    setLoading(true);
    setErrorMessage(null);
    setProgressStep(1);

    try {
      const excludeList = isRefresh ? seenTitles : [];
      const result = await generateValidatedBreakfasts(profile, lang, excludeList);
      setRecipes(result.options);
      setUsedFallback(result.usedFallback);
      setStats(getGuardrailStats());

      const newTitles = result.options.map((r) => r.title);
      setSeenTitles((prev) =>
        isRefresh ? [...prev, ...newTitles].slice(-12) : newTitles
      );
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Could not reach the live recipe service.';
      setErrorMessage(msg);
    } finally {
      setLoading(false);
    }
  };

  const progressLabels = isBn
    ? [
        'প্রোফাইল ও স্বাস্থ্য নির্দেশিকা যাচাই হচ্ছে...',
        'AI শেফ ৩টি সুষম রেসিপি তৈরি করছে...',
        'ক্যালোরি ও নিষিদ্ধ উপাদান পরীক্ষা হচ্ছে...',
        'চূড়ান্ত সকালের মেনু প্রস্তুত হচ্ছে...',
      ]
    : [
        'Checking life-stage & WHO/ICMR-NIN nutrition rules...',
        'Crafting 3 tailored breakfast dishes...',
        'Running dietary & macro safety guardrails...',
        'Finalizing your morning plate...',
      ];

  const apiBadgeText =
    apiSettings.mode === 'gemini_byok'
      ? 'Gemini'
      : apiSettings.mode === 'groq_byok'
      ? 'Groq'
      : 'API';

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50/70 via-amber-50/30 to-slate-50 text-slate-800 flex flex-col">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-emerald-100 shadow-2xs">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 text-white flex items-center justify-center shadow-sm">
              <ChefHat className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-extrabold tracking-tight text-emerald-950">
                  NutriDawn
                </h1>
                <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                  <ShieldCheck className="w-3 h-3" />
                  WHO · IMA · ICMR-NIN
                </span>
              </div>
              <p className="text-xs text-slate-500">
                {isBn
                  ? 'আপনার স্বাস্থ্যের উপযোগী সহজ ও পুষ্টিকর সকালের জলখাবার'
                  : 'Smart, Simple Breakfasts Tailored to Your Health'}
              </p>
            </div>
          </div>

          {/* Right Controls: Key API Button + Language Switcher */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsApiModalOpen(true)}
              title={isBn ? 'API কী ও ইঞ্জিন সেটিংস' : 'API Key & Engine Settings'}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border border-amber-300 bg-amber-50/80 text-amber-900 hover:bg-amber-100 shadow-2xs transition cursor-pointer"
            >
              <Key className="w-3.5 h-3.5 text-amber-600" />
              <span>{apiBadgeText}</span>
            </button>

            <div className="inline-flex rounded-full border border-emerald-200 bg-emerald-50/60 p-0.5">
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition cursor-pointer ${
                  lang === 'en'
                    ? 'bg-emerald-700 text-white shadow-2xs'
                    : 'text-emerald-900 hover:bg-emerald-100/70'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang('bn')}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition cursor-pointer ${
                  lang === 'bn'
                    ? 'bg-emerald-700 text-white shadow-2xs'
                    : 'text-emerald-900 hover:bg-emerald-100/70'
                }`}
              >
                বাংলা
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6 space-y-6">
        {/* Preference & Profile Form Card */}
        <section className="bg-white rounded-2xl border border-emerald-100 shadow-sm p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <HeartPulse className="w-5 h-5 text-emerald-600" />
              <h2 className="text-base font-bold text-slate-900">
                {isBn
                  ? 'আপনার সকালের খাবারের পছন্দ ও স্বাস্থ্য প্রোফাইল'
                  : 'Personalize Your Morning Plate'}
              </h2>
            </div>
            <span className="text-xs text-slate-500">
              {isBn
                ? `যাচাইকৃত প্ল্যান: ${stats.totalGenerations}`
                : `Verified Plans Generated: ${stats.totalGenerations}`}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Age Group */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {isBn ? 'বয়স স্তর (Life Stage)' : 'Age / Life Stage'}
              </label>
              <select
                value={profile.ageGroup}
                onChange={(e) =>
                  setProfile({ ...profile, ageGroup: e.target.value as AgeGroup })
                }
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 focus:border-emerald-600 focus:outline-none"
              >
                <option value="kids">
                  {isBn ? 'শিশু (৫–১২ বছর)' : 'Kids (5–12 yrs)'}
                </option>
                <option value="teen">
                  {isBn ? 'কিশোর-কিশোরী (১৩–১৯ বছর)' : 'Teen (13–19 yrs)'}
                </option>
                <option value="young_adult">
                  {isBn ? 'তরুণ প্রাপ্তবয়স্ক (২০–৩৫ বছর)' : 'Young Adult (20–35 yrs)'}
                </option>
                <option value="adult">
                  {isBn ? 'প্রাপ্তবয়স্ক (৩৬–৫৯ বছর)' : 'Adult (36–59 yrs)'}
                </option>
                <option value="senior">
                  {isBn ? 'প্রবীণ নাগরিক (৬০+ বছর)' : 'Senior (60+ yrs)'}
                </option>
              </select>
            </div>

            {/* Gender */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {isBn ? 'লিঙ্গ ভিত্তিক পুষ্টি' : 'Nutritional Focus'}
              </label>
              <select
                value={profile.gender}
                onChange={(e) =>
                  setProfile({ ...profile, gender: e.target.value as Gender })
                }
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 focus:border-emerald-600 focus:outline-none"
              >
                <option value="neutral">
                  {isBn ? 'সাধারণ সুষম পুষ্টি' : 'Balanced General Focus'}
                </option>
                <option value="female">
                  {isBn ? 'নারী (আয়রন ও ক্যালসিয়াম)' : 'Female (Iron, Folate & Calcium)'}
                </option>
                <option value="male">
                  {isBn ? 'পুরুষ (প্রোটিন ও জিঙ্ক)' : 'Male (Lean Protein & Zinc)'}
                </option>
              </select>
            </div>

            {/* Health Condition */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {isBn ? 'স্বাস্থ্য ও ডায়েট কেয়ার' : 'Health & Wellness Care'}
              </label>
              <select
                value={profile.healthCondition}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    healthCondition: e.target.value as HealthCondition,
                  })
                }
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 focus:border-emerald-600 focus:outline-none"
              >
                <option value="none">
                  {isBn ? 'দৈনন্দিন সুস্থতা (Everyday)' : 'Everyday Balanced Wellness'}
                </option>
                <option value="diabetes">
                  {isBn ? 'সুগার নিয়ন্ত্রণ (Low-GI / চিনি বর্জিত)' : 'Gentle on Blood Sugar (Low-GI)'}
                </option>
                <option value="hypertension">
                  {isBn ? 'রক্তচাপ ও হার্ট কেয়ার (Low-Salt)' : 'Heart & BP Care (Low-Salt)'}
                </option>
                <option value="acidity">
                  {isBn ? 'সহজপাচ্য ও অ্যাসিডিটি মুক্ত' : 'Light & Easy on Digestion'}
                </option>
                <option value="hormonal">
                  {isBn ? 'থাইরয়েড ও হরমোন ভারসাম্য' : 'Hormonal & Thyroid Balance'}
                </option>
                <option value="weight_energy">
                  {isBn ? 'ওজন নিয়ন্ত্রণ ও দীর্ঘস্থায়ী শক্তি' : 'Weight & Steady Energy'}
                </option>
              </select>
            </div>

            {/* Cuisine */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {isBn ? 'রান্নার ধরন (Cuisine)' : 'Preferred Cuisine'}
              </label>
              <select
                value={profile.cuisine}
                onChange={(e) =>
                  setProfile({ ...profile, cuisine: e.target.value as CuisineType })
                }
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 focus:border-emerald-600 focus:outline-none"
              >
                <option value="bengali">
                  {isBn ? 'বাঙালি ঘরোয়া জলখাবার' : 'Bengali Home-Style'}
                </option>
                <option value="indian">
                  {isBn ? 'ভারতীয় চটজলদি' : 'Pan-Indian Quick'}
                </option>
                <option value="continental">
                  {isBn ? 'কন্টিনেন্টাল হালকা' : 'Continental Light'}
                </option>
                <option value="mix">
                  {isBn ? 'মিক্স (বাঙালি + ভারতীয় + কন্টিনেন্টাল)' : 'Chef Mix (All Cuisines)'}
                </option>
              </select>
            </div>

            {/* Diet Type */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {isBn ? 'খাদ্যাভ্যাস (Diet Type)' : 'Dietary Preference'}
              </label>
              <select
                value={profile.dietType}
                onChange={(e) =>
                  setProfile({ ...profile, dietType: e.target.value as DietType })
                }
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 focus:border-emerald-600 focus:outline-none"
              >
                <option value="vegetarian">
                  {isBn ? 'নিরামিষ (Vegetarian)' : 'Vegetarian (No Egg/Meat/Fish)'}
                </option>
                <option value="eggetarian">
                  {isBn ? 'ডিমসহ নিরামিষ (Eggetarian)' : 'Eggetarian (Veg + Eggs)'}
                </option>
                <option value="non_vegetarian">
                  {isBn ? 'আমিষ (Non-Vegetarian)' : 'Non-Vegetarian'}
                </option>
                <option value="vegan">
                  {isBn ? 'ভেগান (দুধ ও ডিম বর্জিত)' : 'Vegan (100% Plant-Based)'}
                </option>
              </select>
            </div>

            {/* Max Prep Time */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {isBn ? 'প্রস্তুতির সময়' : 'Max Preparation Time'}
              </label>
              <select
                value={profile.maxPrepMinutes}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    maxPrepMinutes: Number(e.target.value),
                  })
                }
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 focus:border-emerald-600 focus:outline-none"
              >
                <option value={5}>
                  {isBn ? '৫ মিনিট (চটজলদি)' : '5 Mins (Express No-Cook / Quick)'}
                </option>
                <option value={15}>
                  {isBn ? '১৫ মিনিটের মধ্যে' : 'Up to 15 Mins (Weekday Quick)'}
                </option>
                <option value={25}>
                  {isBn ? '২৫ মিনিটের মধ্যে' : 'Up to 25 Mins (Relaxed Morning)'}
                </option>
                <option value={0}>
                  {isBn ? 'ছুটির দিন (সময়ের সীমা নেই)' : 'Weekend Special (No Time Limit)'}
                </option>
              </select>
            </div>
          </div>

          {/* Pantry / Custom Ingredients Input */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {isBn
                ? 'ঘরে থাকা উপকরণ (ঐচ্ছিক — যেমন: রাঙা আলু, ওটস, ছাতু, পনির)'
                : 'Pantry Ingredients on Hand (Optional — e.g., sweet potato, oats, paneer, chira)'}
            </label>
            <input
              type="text"
              value={profile.pantryInput}
              onChange={(e) =>
                setProfile({ ...profile, pantryInput: e.target.value })
              }
              placeholder={
                isBn
                  ? 'উপকরণের নাম লিখুন — ৩টি রেসিপিতেই এটি ব্যবহার করা হবে...'
                  : 'Type ingredients you want featured in all 3 generated recipes...'
              }
              className="w-full rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-800 focus:bg-white focus:border-emerald-600 focus:outline-none"
            />
          </div>

          {/* Primary Action Button */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={() => handleGenerate(false)}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-emerald-700 to-teal-700 hover:from-emerald-800 hover:to-teal-800 disabled:opacity-60 shadow-md transition cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-amber-200" />
              <span>
                {loading
                  ? isBn
                    ? 'মেনু তৈরি হচ্ছে...'
                    : 'Crafting Morning Plan...'
                  : isBn
                  ? 'সকালের মেনু তৈরি করুন'
                  : 'Generate Morning Plan'}
              </span>
            </button>

            {recipes.length > 0 && !loading && (
              <button
                type="button"
                onClick={() => handleGenerate(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>
                  {isBn ? 'নতুন ৩টি বিকল্প দেখুন' : 'Generate 3 Fresh Ideas'}
                </span>
              </button>
            )}
          </div>

          {/* Loading Progress Indicator */}
          {loading && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-emerald-900">
                <span>{progressLabels[progressStep]}</span>
                <span>{Math.min(100, (progressStep + 1) * 25)}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-emerald-200 overflow-hidden">
                <div
                  className="h-full bg-emerald-600 transition-all duration-500"
                  style={{ width: `${Math.min(100, (progressStep + 1) * 25)}%` }}
                />
              </div>
            </div>
          )}

          {/* Error Banner */}
          {errorMessage && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 flex items-start gap-3 text-rose-900">
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div className="text-xs space-y-1">
                <p className="font-bold">
                  {isBn
                    ? 'লাইভ রেসিপি সার্ভিসে সংযোগ করা যায়নি'
                    : 'Could not reach the live recipe service'}
                </p>
                <p className="font-mono text-[11px] break-all">{errorMessage}</p>
              </div>
            </div>
          )}
        </section>

        {/* Generated Recipe Results */}
        {recipes.length > 0 && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full ${
                    usedFallback
                      ? 'bg-amber-100 text-amber-900'
                      : 'bg-emerald-100 text-emerald-900'
                  }`}
                >
                  {usedFallback ? (
                    <>
                      <Leaf className="w-3.5 h-3.5" />
                      {isBn ? 'অফলাইন প্যান্ট্রি ক্লাসিকস' : 'Offline Pantry Classics'}
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5 text-emerald-700" />
                      {isBn ? 'AI-সাজানো সকালের পদ' : 'AI-Curated Morning Ideas'}
                    </>
                  )}
                </span>

                <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-teal-50 text-teal-800 border border-teal-200">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {isBn ? 'গার্ডরেল যাচাইকৃত' : 'Guardrail Verified'}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {recipes.map((recipe) => (
                <article
                  key={recipe.id}
                  className="bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md transition flex flex-col justify-between overflow-hidden"
                >
                  <div className="p-5 space-y-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-100/80 text-amber-900">
                        {recipe.categoryTag}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600">
                        <Clock className="w-3.5 h-3.5 text-emerald-600" />
                        {recipe.prepMinutes} {isBn ? 'মিনিট' : 'min'}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-lg font-extrabold text-slate-900 leading-snug">
                        {recipe.title}
                      </h3>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                        {recipe.subtitle}
                      </p>
                    </div>

                    {/* Macro Strip */}
                    <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-700 bg-slate-50 rounded-xl px-3 py-2 border border-slate-100">
                      <span className="inline-flex items-center gap-1 text-orange-700">
                        <Flame className="w-3.5 h-3.5" />
                        {recipe.calories} kcal
                      </span>
                      <span>·</span>
                      <span>
                        {recipe.proteinGrams}g {isBn ? 'প্রোটিন' : 'Protein'}
                      </span>
                      <span>·</span>
                      <span className="text-emerald-700">{recipe.glycemicTag}</span>
                    </div>

                    {/* Verified Badge */}
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {recipe.source === 'ai'
                          ? isBn
                            ? 'নিরাপদ ও ম্যাক্রো-পরীক্ষিত'
                            : 'Verified Safe & Macro-Checked'
                          : isBn
                          ? 'অফলাইন প্যান্ট্রি ক্লাসিক'
                          : 'Offline Pantry Classic'}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 bg-emerald-50/50 rounded-xl p-3 border border-emerald-100/70">
                      {recipe.healthRationale}
                    </p>
                  </div>

                  <div className="px-5 pb-5">
                    <button
                      type="button"
                      onClick={() => setSelectedRecipe(recipe)}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-800 transition cursor-pointer"
                    >
                      <Utensils className="w-3.5 h-3.5" />
                      <span>
                        {isBn ? 'রেসিপি ও উপকরণ দেখুন' : 'Cook This Dish'}
                      </span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Recipe Detail Modal */}
      {selectedRecipe && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-2xl border border-emerald-100">
            <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-emerald-800 text-white">
              <div>
                <span className="text-[11px] uppercase tracking-wider text-emerald-200 font-semibold">
                  {selectedRecipe.categoryTag} · {selectedRecipe.prepMinutes}{' '}
                  {isBn ? 'মিনিট' : 'min'}
                </span>
                <h3 className="text-lg font-extrabold">{selectedRecipe.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRecipe(null)}
                className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/15"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {/* Macros Summary */}
              <div className="grid grid-cols-4 gap-2 text-center">
                <div className="rounded-xl bg-orange-50 p-2.5 border border-orange-100">
                  <div className="text-xs text-slate-500">
                    {isBn ? 'ক্যালোরি' : 'Calories'}
                  </div>
                  <div className="text-sm font-extrabold text-orange-800">
                    {selectedRecipe.calories} kcal
                  </div>
                </div>
                <div className="rounded-xl bg-emerald-50 p-2.5 border border-emerald-100">
                  <div className="text-xs text-slate-500">
                    {isBn ? 'প্রোটিন' : 'Protein'}
                  </div>
                  <div className="text-sm font-extrabold text-emerald-800">
                    {selectedRecipe.proteinGrams}g
                  </div>
                </div>
                <div className="rounded-xl bg-amber-50 p-2.5 border border-amber-100">
                  <div className="text-xs text-slate-500">
                    {isBn ? 'কার্বস' : 'Carbs'}
                  </div>
                  <div className="text-sm font-extrabold text-amber-800">
                    {selectedRecipe.carbsGrams}g
                  </div>
                </div>
                <div className="rounded-xl bg-sky-50 p-2.5 border border-sky-100">
                  <div className="text-xs text-slate-500">
                    {isBn ? 'ফ্যাট' : 'Fat'}
                  </div>
                  <div className="text-sm font-extrabold text-sky-800">
                    {selectedRecipe.fatGrams}g
                  </div>
                </div>
              </div>

              {/* Smart Pantry Swap */}
              <div className="rounded-xl bg-amber-50/80 border border-amber-200 p-3.5 text-xs space-y-1">
                <div className="font-bold text-amber-950">
                  {isBn ? 'স্মার্ট স্বাস্থ্যকর বিকল্প:' : 'Smart Healthy Swap:'}{' '}
                  <span className="line-through text-slate-500">
                    {selectedRecipe.pantrySwap.original}
                  </span>{' '}
                  →{' '}
                  <span className="text-emerald-800">
                    {selectedRecipe.pantrySwap.replacement}
                  </span>
                </div>
                <p className="text-slate-700">{selectedRecipe.pantrySwap.impactNote}</p>
              </div>

              {/* Ingredients + Quick Commerce Links */}
              <div>
                <h4 className="text-sm font-bold text-slate-900 mb-2.5 flex items-center gap-1.5">
                  <ShoppingBag className="w-4 h-4 text-emerald-600" />
                  <span>{isBn ? 'প্রয়োজনীয় উপকরণ' : 'Ingredients'}</span>
                </h4>
                <ul className="space-y-2">
                  {selectedRecipe.ingredients.map((ing, idx) => {
                    const q = encodeURIComponent(ing.englishSearchQuery);
                    return (
                      <li
                        key={idx}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-3.5 py-2 border border-slate-200/70 text-xs"
                      >
                        <div>
                          <span className="font-bold text-slate-900">
                            {ing.quantity}
                          </span>{' '}
                          <span className="text-slate-800">{ing.displayName}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[11px]">
                          <a
                            href={`https://blinkit.com/s/?q=${q}`}
                            target="_blank"
                            rel="noreferrer"
                            className="px-2 py-0.5 rounded-md bg-yellow-100 text-yellow-900 font-semibold hover:bg-yellow-200"
                          >
                            Blinkit
                          </a>
                          <a
                            href={`https://www.zeptonow.com/search?query=${q}`}
                            target="_blank"
                            rel="noreferrer"
                            className="px-2 py-0.5 rounded-md bg-purple-100 text-purple-900 font-semibold hover:bg-purple-200"
                          >
                            Zepto
                          </a>
                          <a
                            href={`https://www.swiggy.com/instamart/search?custom_back=true&query=${q}`}
                            target="_blank"
                            rel="noreferrer"
                            className="px-2 py-0.5 rounded-md bg-orange-100 text-orange-900 font-semibold hover:bg-orange-200"
                          >
                            Instamart
                          </a>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Preparation Steps */}
              <div>
                <h4 className="text-sm font-bold text-slate-900 mb-2.5 flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4 text-emerald-600" />
                  <span>{isBn ? 'প্রস্তুত প্রণালী' : 'Step-by-Step Method'}</span>
                </h4>
                <ol className="space-y-2 list-decimal list-inside text-xs text-slate-700 leading-relaxed">
                  {selectedRecipe.steps.map((step, idx) => (
                    <li
                      key={idx}
                      className="rounded-xl bg-white p-3 border border-slate-200/80"
                    >
                      {step}
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3-Option API Settings Modal */}
      <ApiSettingsModal
        isOpen={isApiModalOpen}
        onClose={() => setIsApiModalOpen(false)}
        lang={lang}
        onSettingsSaved={(updated) => setApiSettings(updated)}
      />

      {/* Footer Attribution */}
      <footer className="border-t border-emerald-100 bg-white py-4 px-4 text-center text-xs text-slate-500">
        <p className="font-semibold text-slate-700">
          Designed &amp; Created by: Dr. Joydip Chandra, BRSC
        </p>
        <p className="text-[11px] mt-0.5">
          {isBn
            ? 'পুষ্টি ও স্বাস্থ্য নির্দেশিকা: WHO, IMA এবং ICMR-NIN অনুসরণে প্রস্তুত'
            : 'Aligned with WHO, IMA & ICMR-NIN Morning Dietary Guidelines'}
        </p>
      </footer>
    </div>
  );
}

export default App;
