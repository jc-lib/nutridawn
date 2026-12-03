import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Bookmark, Info, RefreshCw, ShieldCheck } from 'lucide-react';
import type { Language, RecipeOption } from '../types/nutridawn';
import { fetchCopyleftDishImage, resolveDishImage } from '../data/config';
import { t } from '../data/i18n';

interface OptionsGridProps {
  lang: Language;
  options: RecipeOption[];
  isOfflineSource: boolean;
  savedIds: Set<string>;
  isRefreshing: boolean;
  onSelectRecipe: (recipe: RecipeOption) => void;
  onToggleSave: (recipe: RecipeOption) => void;
  onRefresh: () => void;
}

type PantryFilter = 'all' | 'express' | 'veg' | 'protein';

function DishCard({
  lang,
  recipe,
  index,
  isSaved,
  onSelect,
  onToggleSave,
}: {
  lang: Language;
  recipe: RecipeOption;
  index: number;
  isSaved: boolean;
  onSelect: () => void;
  onToggleSave: () => void;
}) {
  const [imgSrc, setImgSrc] = useState<string>(() =>
    resolveDishImage(recipe, index)
  );
  const [imgError, setImgError] = useState(false);
  const showBnSubtitle =
    Boolean(recipe.titleBn) && recipe.titleBn?.trim() !== recipe.title.trim();

  useEffect(() => {
    let active = true;
    setImgError(false);
    setImgSrc(resolveDishImage(recipe, index));

    fetchCopyleftDishImage(recipe, index).then((url) => {
      if (active && url) {
        setImgSrc(url);
      }
    });

    return () => {
      active = false;
    };
  }, [recipe, index]);

  return (
    <article className="group bg-white border border-[#E2D5CD] rounded-2xl overflow-hidden flex flex-col shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      {/* 4:3 Editorial Copyleft Dish Photography */}
      <div className="relative aspect-[4/3] bg-[#FDE4CE] overflow-hidden">
        {!imgError ? (
          <img
            src={imgSrc}
            alt={recipe.title}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => {
              const fallback = resolveDishImage(recipe, index);
              if (imgSrc !== fallback) {
                setImgSrc(fallback);
              } else {
                setImgError(true);
              }
            }}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center p-6 text-center bg-gradient-to-br from-[#FFF3E8] to-[#FDE4CE]">
            <span className="font-editorial text-lg text-[#4E070C]">
              {recipe.title}
            </span>
          </div>
        )}
      </div>

      {/* Card Content */}
      <div className="p-6 flex-1 flex flex-col justify-between gap-5">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2 text-xs text-[#7C4A32]">
            <span className="truncate font-semibold text-[#D22701]">
              {recipe.categoryTag}
            </span>
            <span className="font-mono tabular-nums font-semibold text-[#4A2511] whitespace-nowrap shrink-0">
              {recipe.prepMinutes} {t(lang, 'minsUnit')}
            </span>
          </div>

          <div>
            <h3 className="font-editorial text-xl font-semibold text-[#4E070C] leading-snug">
              {recipe.title}
            </h3>
            {showBnSubtitle && (
              <p className="text-sm font-medium text-[#7C4A32] mt-0.5">
                {recipe.titleBn}
              </p>
            )}
          </div>

          <p className="text-sm text-[#4A2511] leading-relaxed">
            {recipe.subtitle}
          </p>

          <div className="pt-2.5 border-t border-[#E2D5CD] flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#4A2511] font-mono tabular-nums">
            <span>
              ~{recipe.calories} {t(lang, 'caloriesUnit')}
            </span>
            <span aria-hidden="true" className="text-[#E2D5CD]">
              ·
            </span>
            <span>
              ~{recipe.proteinGrams}g {t(lang, 'proteinLabel')}
            </span>
            <span aria-hidden="true" className="text-[#E2D5CD]">
              ·
            </span>
            <span className="font-sans text-[#D99000] font-semibold">
              {recipe.glycemicTag}
            </span>
          </div>

          {recipe.guardrailVerified && (
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#AAD15F]/30 border border-[#AAD15F] text-[11px] font-semibold text-[#2F4508]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#2F4508] shrink-0" />
              <span>
                {lang === 'bn'
                  ? 'ফিল্টার ও পুষ্টি যাচাইকৃত'
                  : 'Filter & Macro Checked'}
              </span>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={onSelect}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg nd-btn-sunrise text-sm font-semibold whitespace-nowrap cursor-pointer"
          >
            <span>{t(lang, 'cookThisBtn')}</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onToggleSave}
            title={isSaved ? t(lang, 'savedBtn') : t(lang, 'saveBtn')}
            aria-label={isSaved ? t(lang, 'savedBtn') : t(lang, 'saveBtn')}
            className={`inline-flex items-center justify-center p-2.5 rounded-lg border transition-colors shrink-0 cursor-pointer ${
              isSaved
                ? 'bg-[#FDE4CE] border-[#D22701] text-[#D22701]'
                : 'bg-[#FFF3E8] border-[#E2D5CD] text-[#4A2511] hover:border-[#FF670E] hover:text-[#D22701]'
            }`}
          >
            <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>
    </article>
  );
}

export function OptionsGrid({
  lang,
  options,
  isOfflineSource,
  savedIds,
  isRefreshing,
  onSelectRecipe,
  onToggleSave,
  onRefresh,
}: OptionsGridProps) {
  const [pantryFilter, setPantryFilter] = useState<PantryFilter>('all');

  const visibleOptions = useMemo(() => {
    if (!isOfflineSource || pantryFilter === 'all') return options;
    if (pantryFilter === 'express') {
      return options.filter((r) => r.prepMinutes <= 10);
    }
    if (pantryFilter === 'veg') {
      return options.filter(
        (r) => !/egg|chicken|dim|ডিম|চিকেন/i.test(`${r.title} ${r.photoKeywords}`)
      );
    }
    return options.filter((r) => r.proteinGrams >= 15);
  }, [options, isOfflineSource, pantryFilter]);

  return (
    <section
      id="options-section"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10"
    >
      {isOfflineSource && (
        <div className="mb-6 px-5 py-3.5 rounded-xl bg-[#FDE4CE] border border-[#D99000]/50 text-sm text-[#4E070C] font-medium">
          {t(lang, 'offlineNotice')}
        </div>
      )}

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-[#D22701]">
            {t(lang, 'optionsKicker')}
          </p>
          <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#4E070C]">
            {isOfflineSource
              ? t(lang, 'pantryLibraryTitle')
              : t(lang, 'optionsTitle')}
          </h2>
          <p className="text-sm sm:text-base text-[#4A2511] max-w-2xl">
            {t(lang, 'optionsSub')}
          </p>
        </div>

        {!isOfflineSource && (
          <button
            type="button"
            disabled={isRefreshing}
            onClick={onRefresh}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#FDE4CE]/75 border border-[#E2D5CD] text-sm font-semibold text-[#D22701] hover:bg-[#FDE4CE] hover:border-[#FF670E] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 self-start md:self-auto cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>{t(lang, 'refreshOptionsBtn')}</span>
          </button>
        )}
      </div>

      {/* Filter bar for Curated Pantry Classics */}
      {isOfflineSource && (
        <div className="mb-7 inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-[#FFF3E8] border border-[#E2D5CD]">
          {[
            {
              id: 'all' as PantryFilter,
              label: lang === 'bn' ? 'সব ঘরোয়া পদ' : 'All Safe Classics',
            },
            {
              id: 'express' as PantryFilter,
              label: lang === 'bn' ? '১০ মিনিটের মধ্যে' : '≤ 10 Min Express',
            },
            {
              id: 'veg' as PantryFilter,
              label: lang === 'bn' ? 'নিরামিষ / উদ্ভিজ্জ' : 'Vegetarian & Plant-Based',
            },
            {
              id: 'protein' as PantryFilter,
              label: lang === 'bn' ? 'উচ্চ প্রোটিন (১৫g+)' : 'High Protein (15g+)',
            },
          ].map((tab) => {
            const active = pantryFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setPantryFilter(tab.id)}
                className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#D22701] text-white shadow-xs'
                    : 'text-[#4A2511] hover:bg-[#FDE4CE] hover:text-[#4E070C]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {visibleOptions.map((recipe, idx) => (
          <DishCard
            key={recipe.id}
            lang={lang}
            recipe={recipe}
            index={idx}
            isSaved={savedIds.has(recipe.id)}
            onSelect={() => onSelectRecipe(recipe)}
            onToggleSave={() => onToggleSave(recipe)}
          />
        ))}
      </div>

      {/* Concise non-medical safety notice directly below recommendations */}
      <div className="mt-6 px-4 py-3 rounded-xl bg-[#FFF3E8] border border-[#E2D5CD] flex items-start gap-2.5 text-xs text-[#4A2511] leading-relaxed">
        <Info className="w-4 h-4 text-[#D22701] shrink-0 mt-0.5" />
        <p>
          {lang === 'bn'
            ? 'এআই-সহায়তায় তৈরি সাধারণ সকালের খাবারের পরামর্শ—এটি কোনো চিকিৎসা বা ডায়েট প্রেসক্রিপশন নয়। বিশেষ শারীরিক অবস্থা, ফুড অ্যালার্জি বা নির্ধারিত ডায়েটের জন্য অবশ্যই যোগ্য চিকিৎসক বা ডায়েটিশিয়ানের পরামর্শ নিন।'
            : 'AI-generated general breakfast suggestions for everyday meal planning — not a medical or dietary prescription. Consult a qualified healthcare professional or dietitian for medical conditions, food allergies, or prescribed diets.'}
        </p>
      </div>
    </section>
  );
}