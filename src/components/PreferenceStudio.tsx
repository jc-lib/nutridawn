import { useState } from 'react';
import { ChevronDown, Info, Lock, RotateCcw, Sparkles } from 'lucide-react';
import type { Language, UserProfile } from '../types/nutridawn';
import {
  AGE_GROUPS,
  CUISINES,
  DIET_TYPES,
  GENDERS,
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

  const selectedAge =
    AGE_GROUPS.find((a) => a.id === profile.ageGroup) ?? AGE_GROUPS[3];
  const selectedGender =
    GENDERS.find((g) => g.id === profile.gender) ?? GENDERS[2];
  const selectedCuisine =
    CUISINES.find((c) => c.id === profile.cuisine) ?? CUISINES[0];
  const selectedDiet =
    DIET_TYPES.find((d) => d.id === profile.dietType) ?? DIET_TYPES[0];
  const selectedPrep =
    PREP_TIMES.find((p) => p.id === profile.maxPrepMinutes) ?? PREP_TIMES[2];
  const selectedCondition =
    HEALTH_CONDITIONS.find((c) => c.id === profile.healthCondition) ??
    HEALTH_CONDITIONS[0];

  const toggleCard = (card: 'cuisine' | 'diet' | 'prep' | 'condition') => {
    setOpenCard((prev) => (prev === card ? null : card));
  };

  return (
    <section
      id="planner-section"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12"
    >
      {isReturningUser && (
        <div className="mb-5 px-5 py-3.5 rounded-xl bg-white border border-[#e2bfb8] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-sm text-[#2d0b10] font-medium">
            {t(lang, 'returningBanner')}
          </p>
          <button
            type="button"
            onClick={onResetProfile}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#a33948] hover:text-[#ae2818] hover:underline whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t(lang, 'resetProfileBtn')}</span>
          </button>
        </div>
      )}

      <div className="bg-white border border-[#e2bfb8] rounded-2xl p-6 sm:p-8 lg:p-10 space-y-10 shadow-xs">
        {/* Step 01: Life Stage & Gender */}
        <div className="space-y-6">
          <div className="space-y-1.5">
            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#2d0b10]">
              {t(lang, 'step1Num')}. {t(lang, 'step1Title')}
            </h2>
            <p className="text-sm sm:text-base text-[#4f3733]">
              {t(lang, 'step1Sub')}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Gender segmented control */}
            <div className="lg:col-span-4 space-y-2.5">
              <label className="block text-xs font-semibold text-[#8e706b]">
                {t(lang, 'genderLabel')}
              </label>
              <div className="flex flex-wrap gap-2">
                {GENDERS.map((g) => {
                  const active = profile.gender === g.id;
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => onChangeProfile({ ...profile, gender: g.id })}
                      className={`px-3.5 py-2 rounded-lg text-sm font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[#a33948] text-white border-[#a33948]'
                          : 'bg-[#fff0f0] text-[#2d0b10] border-[#e2bfb8] hover:bg-[#ffe1e2] hover:border-[#ae2818]'
                      }`}
                    >
                      {lang === 'bn' ? g.labelBn : g.labelEn}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Age groups */}
            <div className="lg:col-span-8 space-y-2.5">
              <label className="block text-xs font-semibold text-[#8e706b]">
                {t(lang, 'ageLabel')}
              </label>
              <div className="flex flex-wrap gap-2">
                {AGE_GROUPS.map((age) => {
                  const active = profile.ageGroup === age.id;
                  return (
                    <button
                      key={age.id}
                      type="button"
                      onClick={() => onChangeProfile({ ...profile, ageGroup: age.id })}
                      className={`px-3.5 py-2 rounded-lg text-sm font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[#ae2818] text-white border-[#ae2818]'
                          : 'bg-[#fff0f0] text-[#2d0b10] border-[#e2bfb8] hover:bg-[#ffe1e2] hover:border-[#ae2818]'
                      }`}
                    >
                      {lang === 'bn' ? age.labelBn : age.labelEn}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Live Baseline Nutrition Preview */}
          <div className="p-4 rounded-xl bg-[#fff0f0] border border-[#e2bfb8]/70 flex flex-col md:flex-row md:items-baseline gap-2 md:gap-4 text-sm">
            <span className="font-semibold text-[#ae2818] whitespace-nowrap shrink-0">
              {t(lang, 'baselineFocusLabel')}:
            </span>
            <p className="text-[#4f3733] leading-relaxed">
              {lang === 'bn'
                ? `${selectedAge.baselineNutrientsBn} · ${selectedGender.micronutrientFocusBn}`
                : `${selectedAge.baselineNutrientsEn} · ${selectedGender.micronutrientFocusEn}`}
            </p>
          </div>
        </div>

        <hr className="border-[#e2bfb8]/70" />

        {/* Step 02: Auto-collapsing preference dropdowns + Optional Pantry Input */}
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div className="space-y-1.5">
              <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#2d0b10]">
                {t(lang, 'step2Num')}. {t(lang, 'step2Title')}
              </h2>
              <p className="text-sm sm:text-base text-[#4f3733]">
                {t(lang, 'step2Sub')}
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenMethodology}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#ae2818] hover:underline whitespace-nowrap shrink-0 self-start sm:self-end cursor-pointer"
            >
              <Info className="w-3.5 h-3.5" />
              <span>{t(lang, 'methodologyLinkLabel')}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-start">
            {/* Cuisine */}
            <div className="rounded-xl bg-[#fff0f0] border border-[#e2bfb8] p-4">
              <button
                type="button"
                onClick={() => toggleCard('cuisine')}
                className="w-full flex items-center justify-between gap-2 text-left cursor-pointer"
                aria-expanded={openCard === 'cuisine'}
              >
                <div className="min-w-0">
                  <span className="block text-xs font-medium text-[#8e706b]">
                    {t(lang, 'cuisineTitle')}
                  </span>
                  <span className="block text-sm font-bold text-[#2d0b10] mt-0.5 truncate">
                    {lang === 'bn' ? selectedCuisine.labelBn : selectedCuisine.labelEn}
                  </span>
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-[#ae2818] shrink-0 transition-transform ${
                    openCard === 'cuisine' ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {openCard === 'cuisine' && (
                <div className="mt-3 pt-3 border-t border-[#e2bfb8]/70 flex flex-col gap-1.5">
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
                            ? 'bg-[#ae2818] text-white font-semibold'
                            : 'bg-white text-[#2d0b10] hover:bg-[#ffe1e2]'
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
            <div className="rounded-xl bg-[#fff0f0] border border-[#e2bfb8] p-4">
              <button
                type="button"
                onClick={() => toggleCard('diet')}
                className="w-full flex items-center justify-between gap-2 text-left cursor-pointer"
                aria-expanded={openCard === 'diet'}
              >
                <div className="min-w-0">
                  <span className="block text-xs font-medium text-[#8e706b]">
                    {t(lang, 'dietTitle')}
                  </span>
                  <span className="block text-sm font-bold text-[#2d0b10] mt-0.5 truncate">
                    {lang === 'bn' ? selectedDiet.labelBn : selectedDiet.labelEn}
                  </span>
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-[#ae2818] shrink-0 transition-transform ${
                    openCard === 'diet' ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {openCard === 'diet' && (
                <div className="mt-3 pt-3 border-t border-[#e2bfb8]/70 flex flex-col gap-1.5">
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
                            ? 'bg-[#ae2818] text-white font-semibold'
                            : 'bg-white text-[#2d0b10] hover:bg-[#ffe1e2]'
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
            <div className="rounded-xl bg-[#fff0f0] border border-[#e2bfb8] p-4">
              <button
                type="button"
                onClick={() => toggleCard('prep')}
                className="w-full flex items-center justify-between gap-2 text-left cursor-pointer"
                aria-expanded={openCard === 'prep'}
              >
                <div className="min-w-0">
                  <span className="block text-xs font-medium text-[#8e706b]">
                    {t(lang, 'prepTitle')}
                  </span>
                  <span className="block text-sm font-bold text-[#2d0b10] mt-0.5 truncate">
                    {lang === 'bn' ? selectedPrep.labelBn : selectedPrep.labelEn}
                  </span>
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-[#ae2818] shrink-0 transition-transform ${
                    openCard === 'prep' ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {openCard === 'prep' && (
                <div className="mt-3 pt-3 border-t border-[#e2bfb8]/70 flex flex-col gap-1.5">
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
                            ? 'bg-[#ae2818] text-white font-semibold'
                            : 'bg-white text-[#2d0b10] hover:bg-[#ffe1e2]'
                        }`}
                      >
                        {lang === 'bn' ? p.labelBn : p.labelEn}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Special Dietary Care */}
            <div className="rounded-xl bg-[#fff0f0] border border-[#e2bfb8] p-4">
              <button
                type="button"
                onClick={() => toggleCard('condition')}
                className="w-full flex items-center justify-between gap-2 text-left cursor-pointer"
                aria-expanded={openCard === 'condition'}
              >
                <div className="min-w-0">
                  <span className="block text-xs font-medium text-[#8e706b]">
                    {t(lang, 'conditionTitle')}
                  </span>
                  <span className="block text-sm font-bold text-[#2d0b10] mt-0.5 truncate">
                    {lang === 'bn'
                      ? selectedCondition.shortBn
                      : selectedCondition.shortEn}
                  </span>
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-[#ae2818] shrink-0 transition-transform ${
                    openCard === 'condition' ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {openCard === 'condition' && (
                <div className="mt-3 pt-3 border-t border-[#e2bfb8]/70 flex flex-col gap-1.5">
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
                            ? 'bg-[#ae2818] text-white font-semibold'
                            : 'bg-white text-[#2d0b10] hover:bg-[#ffe1e2]'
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
              className="block text-xs font-semibold text-[#8e706b]"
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
              className="w-full px-4 py-3 rounded-xl bg-[#fff0f0] border border-[#e2bfb8] text-sm text-[#2d0b10] placeholder:text-[#8e706b] focus:bg-white focus:border-[#ae2818] transition-colors"
            />
          </div>
        </div>

        {/* Action Footer */}
        <div className="pt-6 border-t border-[#e2bfb8]/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="inline-flex items-center gap-2 text-xs text-[#4f3733]">
            <Lock className="w-3.5 h-3.5 text-[#a33948] shrink-0" />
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
