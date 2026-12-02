import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  ChevronDown,
  Info,
  Lock,
  RotateCcw,
  Sparkles,
  Workflow,
} from 'lucide-react';
import type { Language, UserProfile } from '../types/nutridawn';
import {
  CUISINES,
  DIET_TYPES,
  HEALTH_CONDITIONS,
  PREP_TIMES,
} from '../data/config';
import { t } from '../data/i18n';

interface PreferenceStudioProps {
  lang: Language;
  profile: UserProfile;
  isReturningUser: boolean;
  isGenerating: boolean;
  onChangeProfile: (next: UserProfile) => void;
  onResetProfile: () => void;
  onGenerate: () => void;
  onOpenMethodology: () => void;
}

const HOW_IT_WORKS_STEPS = [
  {
    num: '1',
    en: 'Preferences & Pantry',
    bn: 'পছন্দ ও ঘরের উপকরণ',
  },
  {
    num: '2',
    en: 'Constraint & Safety Check',
    bn: 'বিধিনিষেধ ও নিরাপত্তা যাচাই',
  },
  {
    num: '3',
    en: 'AI Generates 3 Options',
    bn: 'এআই ৩টি পদ তৈরি করে',
  },
  {
    num: '4',
    en: 'Guardrail & Macro Match',
    bn: 'গার্ডরেল ও পুষ্টি মিল',
  },
  {
    num: '5',
    en: 'Recipes + Grocery Basket',
    bn: 'রেসিপি ও বাজারের ঝুড়ি',
  },
];

function detectInputConflicts(profile: UserProfile, lang: Language): string[] {
  const raw = (profile.pantryInput || '').trim();
  if (!raw) return [];

  const warnings: string[] = [];

  // 1. Insufficient / non-ingredient input check
  if (raw.length < 2 || !/[a-zA-Z\u0980-\u09FF]{2,}/.test(raw)) {
    warnings.push(
      lang === 'bn'
        ? 'ঘরের উপকরণের ঘরে অনুগ্রহ করে স্পষ্ট খাবারের নাম লিখুন (যেমন: ওটস, ডিম, পনির, চিঁড়ে), অথবা খালি রাখুন।'
        : 'Please enter recognizable ingredient names in the pantry field (e.g., oats, eggs, paneer, chire), or leave it blank.'
    );
    return warnings;
  }

  // 2. Diet vs. Pantry conflict check
  if (
    profile.dietType === 'vegetarian' &&
    /\b(egg|eggs|chicken|mutton|fish|prawn|shrimp|ডিম|মাংস|মাছ|চিংড়ি)\b/i.test(raw)
  ) {
    warnings.push(
      lang === 'bn'
        ? 'আপনার খাদ্যাভ্যাস "নিরামিষ" নির্বাচিত থাকায় আমিষ বা ডিম জাতীয় উপকরণ স্বয়ংক্রিয়ভাবে বাদ দেওয়া হবে।'
        : 'Your Dietary Preference is set to Vegetarian, so animal/egg pantry items will be excluded from generated recipes.'
    );
  } else if (
    profile.dietType === 'eggetarian' &&
    /\b(chicken|mutton|fish|prawn|shrimp|মাংস|মাছ|চিংড়ি)\b/i.test(raw)
  ) {
    warnings.push(
      lang === 'bn'
        ? 'আপনার খাদ্যাভ্যাস "ডিম সহ নিরামিষ" নির্বাচিত থাকায় মাছ বা মাংস জাতীয় উপকরণ বাদ দেওয়া হবে।'
        : 'Your Dietary Preference is set to Eggetarian, so meat/fish pantry items will be excluded.'
    );
  } else if (
    profile.dietType === 'vegan' &&
    /\b(egg|eggs|milk|curd|yogurt|dahi|doi|paneer|chhena|cheese|butter|ghee|honey|chicken|fish|ডিম|দুধ|দই|পনির|ছানা|ঘি|মাখন|মধু|মাছ|মাংস)\b/i.test(
      raw
    )
  ) {
    warnings.push(
      lang === 'bn'
        ? 'আপনার খাদ্যাভ্যাস "সম্পূর্ণ উদ্ভিজ্জ (ভিগান)" নির্বাচিত থাকায় দুগ্ধজাত, মধু বা আমিষ উপকরণ বাদ দিয়ে উদ্ভিজ্জ বিকল্প নেওয়া হবে।'
        : 'Your Dietary Preference is set to Vegan, so dairy, honey, or animal pantry items will be replaced with plant-based ingredients.'
    );
  }

  // 3. Dietary Constraint vs. Pantry conflict check
  if (
    profile.healthCondition === 'diabetes' &&
    /\b(sugar|jaggery|gur|honey|maida|white\s*bread|cornflakes|চিনি|গুড়|মধু|ময়দা)\b/i.test(raw)
  ) {
    warnings.push(
      lang === 'bn'
        ? '"চিনি বর্জিত ও লো-জিআই" পছন্দ সক্রিয় থাকায় চিনি, গুড়, মধু বা ময়দা বাদ দিয়ে নিরাপদ উপকরণ ব্যবহার করা হবে।'
        : 'Your "No Added Sugar & Low-GI" constraint is active, so sugar, jaggery, honey, or refined flour items will be filtered out.'
    );
  }

  if (
    profile.healthCondition === 'hypertension' &&
    /\b(pickle|achar|papad|soy\s*sauce|chanachur|bhujia|salted|আচার|পাঁপড়|চানাচুর)\b/i.test(raw)
  ) {
    warnings.push(
      lang === 'bn'
        ? '"কম লবণ" পছন্দ সক্রিয় থাকায় আচার, পাঁপড় বা নোনতা উপকরণ বাদ দেওয়া হবে।'
        : 'Your "Low-Salt" constraint is active, so high-sodium condiments or salted snacks will be excluded.'
    );
  }

  if (
    profile.healthCondition === 'acidity' &&
    /\b(red\s*chili|vinegar|cream|luchi|puri|pakora|লঙ্কা\s*গুঁড়ো|ভিনেগার|লুচি)\b/i.test(raw)
  ) {
    warnings.push(
      lang === 'bn'
        ? '"হালকা ও সহজপাচ্য" পছন্দ সক্রিয় থাকায় ভাজাভুজি বা ঝাল-অম্ল উপকরণ বাদ দেওয়া হবে।'
        : 'Your "Light & Easy-to-Digest" constraint is active, so fried or spicy/acidic triggers will be excluded.'
    );
  }

  // 4. 5-Minute Express vs. slow-cooking pantry conflict check
  if (
    Number(profile.maxPrepMinutes) === 5 &&
    /\b(rajma|chole|kabuli|ghugni|raw\s*dal|chicken|mutton|fish|prawn|atta\s*dough|ঘুগনি|রাজমা|মাংস|মাছ|চিংড়ি)\b/i.test(
      raw
    )
  ) {
    warnings.push(
      lang === 'bn'
        ? '৫ মিনিটের ঝটপট মোডে কাঁচা ডাল-ছোলা সেদ্ধ বা মাছ-মাংস রান্না সম্ভব নয়—দ্রুত তৈরি হয় এমন বিকল্প দেখানো হবে (অথবা "সময়ের বাঁধন নেই" বেছে নিন)।'
        : 'Raw legumes, meat, or fish cannot cook from scratch in 5 minutes—express-ready alternatives will be used unless you switch to a longer prep window.'
    );
  }

  return warnings;
}

export function PreferenceStudio({
  lang,
  profile,
  isReturningUser,
  isGenerating,
  onChangeProfile,
  onResetProfile,
  onGenerate,
  onOpenMethodology,
}: PreferenceStudioProps) {
  const [openCard, setOpenCard] = useState<
    'cuisine' | 'diet' | 'prep' | 'condition' | null
  >(null);
  const [showHowItWorks, setShowHowItWorks] = useState(false);

  const selectedCuisine =
    CUISINES.find((c) => c.id === profile.cuisine) ?? CUISINES[0];
  const selectedDiet =
    DIET_TYPES.find((d) => d.id === profile.dietType) ?? DIET_TYPES[0];
  const selectedPrep =
    PREP_TIMES.find((p) => p.id === profile.maxPrepMinutes) ?? PREP_TIMES[2];
  const selectedCondition =
    HEALTH_CONDITIONS.find((c) => c.id === profile.healthCondition) ??
    HEALTH_CONDITIONS[0];

  const conflictWarnings = useMemo(
    () => detectInputConflicts(profile, lang),
    [profile, lang]
  );

  const toggleCard = (card: 'cuisine' | 'diet' | 'prep' | 'condition') => {
    setOpenCard((prev) => (prev === card ? null : card));
  };

  return (
    <section
      id="planner-section"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12"
    >
      {isReturningUser && (
        <div className="mb-5 px-5 py-3.5 rounded-xl bg-white border border-[#E2D5CD] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-sm text-[#4E070C] font-medium">
            {t(lang, 'returningBanner')}
          </p>
          <button
            type="button"
            onClick={onResetProfile}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D22701] hover:text-[#FF670E] hover:underline whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t(lang, 'resetProfileBtn')}</span>
          </button>
        </div>
      )}

      <div className="bg-white border border-[#E2D5CD] rounded-2xl p-6 sm:p-8 lg:p-10 space-y-8 shadow-xs">
        {/* Core 4-Variable Personalisation Studio + Optional Pantry Input */}
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div className="space-y-1.5">
              <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#4E070C]">
                {lang === 'bn'
                  ? 'আপনার সকালের খাবারের পছন্দ ও সময় নির্ধারণ করুন'
                  : 'Personalise Your Morning Preferences & Constraints'}
              </h2>
              <p className="text-sm sm:text-base text-[#4A2511]">
                {lang === 'bn'
                  ? 'রান্নার ধরন, খাদ্যাভ্যাস, প্রস্তুতির সময় এবং ব্যক্তিগত উপাদান-সংক্রান্ত পছন্দ বেছে নিন।'
                  : 'Select your preferred cuisine, dietary style, preparation time, and user-supplied ingredient constraints.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 self-start sm:self-end">
              <button
                type="button"
                onClick={() => setShowHowItWorks((v) => !v)}
                aria-expanded={showHowItWorks}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FFF3E8] border border-[#E2D5CD] text-xs font-semibold text-[#4E070C] hover:border-[#FF670E] hover:text-[#D22701] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Workflow className="w-3.5 h-3.5 text-[#D22701]" />
                <span>
                  {lang === 'bn' ? 'কীভাবে কাজ করে' : 'How NutriDawn Works'}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-[#7C4A32] transition-transform ${
                    showHowItWorks ? 'rotate-180' : ''
                  }`}
                />
              </button>

              <button
                type="button"
                onClick={onOpenMethodology}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D22701] hover:text-[#FF670E] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Info className="w-3.5 h-3.5" />
                <span>{t(lang, 'methodologyLinkLabel')}</span>
              </button>
            </div>
          </div>

          {/* Points 17 & 18: Collapsible 5-Step Flow + High-Level Structured Instruction Transparency */}
          {showHowItWorks && (
            <div className="p-4 sm:p-5 rounded-xl bg-[#FFF3E8] border border-[#E2D5CD] space-y-3.5">
              <div className="flex flex-wrap items-center gap-2">
                {HOW_IT_WORKS_STEPS.map((step, idx) => (
                  <div key={step.num} className="flex items-center gap-2">
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white border border-[#E2D5CD] text-xs font-semibold text-[#4E070C]">
                      <span className="w-5 h-5 rounded-full bg-[#D22701] text-white font-mono text-[11px] flex items-center justify-center shrink-0">
                        {step.num}
                      </span>
                      <span>{lang === 'bn' ? step.bn : step.en}</span>
                    </div>
                    {idx < HOW_IT_WORKS_STEPS.length - 1 && (
                      <ArrowRight className="w-3.5 h-3.5 text-[#FF670E] shrink-0" />
                    )}
                  </div>
                ))}
              </div>
              <p className="text-xs text-[#4A2511] leading-relaxed">
                {lang === 'bn'
                  ? 'আপনার নির্বাচিত রান্নার ধরন, খাদ্যাভ্যাস, প্রস্তুতির সময় এবং উপাদান-সংক্রান্ত বিধিনিষেধগুলো এআই-এর জন্য সুগঠিত নির্দেশিকায় রূপান্তরিত হয় এবং প্রদর্শনের আগে প্রতিটি পদ গার্ডরেল ও পুষ্টি-হিসাব অনুযায়ী যাচাই করা হয়।'
                  : 'Your selected preferences, time limits, and ingredient constraints are converted into structured culinary instructions for the AI, and every generated dish passes automated ingredient, timing, and macro consistency checks before display.'}
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-start">
            {/* Cuisine */}
            <div className="rounded-xl bg-[#FFF3E8] border border-[#E2D5CD] p-4">
              <button
                type="button"
                onClick={() => toggleCard('cuisine')}
                className="w-full flex items-center justify-between gap-2 text-left cursor-pointer"
                aria-expanded={openCard === 'cuisine'}
              >
                <div className="min-w-0">
                  <span className="block text-xs font-medium text-[#7C4A32]">
                    {t(lang, 'cuisineTitle')}
                  </span>
                  <span className="block text-sm font-bold text-[#4E070C] mt-0.5 truncate">
                    {lang === 'bn' ? selectedCuisine.labelBn : selectedCuisine.labelEn}
                  </span>
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-[#D22701] shrink-0 transition-transform ${
                    openCard === 'cuisine' ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {openCard === 'cuisine' && (
                <div className="mt-3 pt-3 border-t border-[#E2D5CD] flex flex-col gap-1.5">
                  {CUISINES.map((c) => {
                    const active = profile.cuisine === c.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          onChangeProfile({ ...profile, cuisine: c.id });
                          setOpenCard(null);
                        }}
                        className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#D22701] text-white font-semibold'
                            : 'bg-white text-[#4E070C] hover:bg-[#FDE4CE]'
                        }`}
                      >
                        {lang === 'bn' ? c.labelBn : c.labelEn}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Diet */}
            <div className="rounded-xl bg-[#FFF3E8] border border-[#E2D5CD] p-4">
              <button
                type="button"
                onClick={() => toggleCard('diet')}
                className="w-full flex items-center justify-between gap-2 text-left cursor-pointer"
                aria-expanded={openCard === 'diet'}
              >
                <div className="min-w-0">
                  <span className="block text-xs font-medium text-[#7C4A32]">
                    {t(lang, 'dietTitle')}
                  </span>
                  <span className="block text-sm font-bold text-[#4E070C] mt-0.5 truncate">
                    {lang === 'bn' ? selectedDiet.labelBn : selectedDiet.labelEn}
                  </span>
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-[#D22701] shrink-0 transition-transform ${
                    openCard === 'diet' ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {openCard === 'diet' && (
                <div className="mt-3 pt-3 border-t border-[#E2D5CD] flex flex-col gap-1.5">
                  {DIET_TYPES.map((d) => {
                    const active = profile.dietType === d.id;
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => {
                          onChangeProfile({ ...profile, dietType: d.id });
                          setOpenCard(null);
                        }}
                        className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#D22701] text-white font-semibold'
                            : 'bg-white text-[#4E070C] hover:bg-[#FDE4CE]'
                        }`}
                      >
                        {lang === 'bn' ? d.labelBn : d.labelEn}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Max Prep Time */}
            <div className="rounded-xl bg-[#FFF3E8] border border-[#E2D5CD] p-4">
              <button
                type="button"
                onClick={() => toggleCard('prep')}
                className="w-full flex items-center justify-between gap-2 text-left cursor-pointer"
                aria-expanded={openCard === 'prep'}
              >
                <div className="min-w-0">
                  <span className="block text-xs font-medium text-[#7C4A32]">
                    {t(lang, 'prepTitle')}
                  </span>
                  <span className="block text-sm font-bold text-[#4E070C] mt-0.5 truncate">
                    {lang === 'bn' ? selectedPrep.labelBn : selectedPrep.labelEn}
                  </span>
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-[#D22701] shrink-0 transition-transform ${
                    openCard === 'prep' ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {openCard === 'prep' && (
                <div className="mt-3 pt-3 border-t border-[#E2D5CD] flex flex-col gap-1.5">
                  {PREP_TIMES.map((p) => {
                    const active = profile.maxPrepMinutes === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          onChangeProfile({ ...profile, maxPrepMinutes: p.id });
                          setOpenCard(null);
                        }}
                        className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#D22701] text-white font-semibold'
                            : 'bg-white text-[#4E070C] hover:bg-[#FDE4CE]'
                        }`}
                      >
                        {lang === 'bn' ? p.labelBn : p.labelEn}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* User-Supplied Dietary Constraint / Preference */}
            <div className="rounded-xl bg-[#FFF3E8] border border-[#E2D5CD] p-4">
              <button
                type="button"
                onClick={() => toggleCard('condition')}
                className="w-full flex items-center justify-between gap-2 text-left cursor-pointer"
                aria-expanded={openCard === 'condition'}
              >
                <div className="min-w-0">
                  <span className="block text-xs font-medium text-[#7C4A32]">
                    {lang === 'bn'
                      ? 'খাদ্য ও উপাদান পছন্দ'
                      : 'Dietary Focus & Constraints'}
                  </span>
                  <span className="block text-sm font-bold text-[#4E070C] mt-0.5 truncate">
                    {lang === 'bn'
                      ? selectedCondition.shortBn
                      : selectedCondition.shortEn}
                  </span>
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-[#D22701] shrink-0 transition-transform ${
                    openCard === 'condition' ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {openCard === 'condition' && (
                <div className="mt-3 pt-3 border-t border-[#E2D5CD] flex flex-col gap-1.5">
                  {HEALTH_CONDITIONS.map((cond) => {
                    const active = profile.healthCondition === cond.id;
                    return (
                      <button
                        key={cond.id}
                        type="button"
                        onClick={() => {
                          onChangeProfile({
                            ...profile,
                            healthCondition: cond.id,
                          });
                          setOpenCard(null);
                        }}
                        className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#D22701] text-white font-semibold'
                            : 'bg-white text-[#4E070C] hover:bg-[#FDE4CE]'
                        }`}
                      >
                        {lang === 'bn' ? cond.labelBn : cond.labelEn}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Pantry-first optional input */}
          <div className="space-y-2">
            <label
              htmlFor="pantry-input"
              className="block text-xs font-semibold text-[#7C4A32]"
            >
              {t(lang, 'pantryInputLabel')}
            </label>
            <input
              id="pantry-input"
              type="text"
              value={profile.pantryInput}
              onChange={(e) =>
                onChangeProfile({ ...profile, pantryInput: e.target.value })
              }
              placeholder={t(lang, 'pantryInputPlaceholder')}
              className="w-full px-4 py-3 rounded-xl bg-[#FFF3E8] border border-[#E2D5CD] text-sm text-[#4E070C] placeholder:text-[#7C4A32] focus:bg-white focus:border-[#FF670E] transition-colors"
            />

            {/* Point 24: Graceful conflict / incomplete input warning banner */}
            {conflictWarnings.length > 0 && (
              <div className="p-3.5 rounded-xl bg-[#FEF3C7] border border-[#D99000]/50 flex items-start gap-2.5 text-xs text-[#4A2511] leading-relaxed">
                <AlertTriangle className="w-4 h-4 text-[#D99000] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  {conflictWarnings.map((msg, i) => (
                    <p key={i}>{msg}</p>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Action Footer */}
        <div className="pt-6 border-t border-[#E2D5CD] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="inline-flex items-center gap-2 text-xs text-[#4A2511]">
            <Lock className="w-3.5 h-3.5 text-[#D99000] shrink-0" />
            <span>{t(lang, 'privacyNote')}</span>
          </p>

          <button
            type="button"
            disabled={isGenerating}
            onClick={onGenerate}
            className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-lg nd-btn-sunrise text-sm font-semibold disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>{t(lang, 'generateBtn')}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
