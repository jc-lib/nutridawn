import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Check,
  ChefHat,
  Clock,
  Image as ImageIcon,
  Pause,
  Play,
  Plus,
  RotateCcw,
  ShoppingBasket,
} from 'lucide-react';
import type { BasketItem, Language, RecipeOption } from '../types/nutridawn';
import { QUICK_COMMERCE_PROVIDERS, resolveDishImage } from '../data/config';
import { t } from '../data/i18n';
import { extractStepMinutes, scaleQuantity } from '../utils/scaling';
import { QuickCommerceLogo } from './QuickCommerceLogos';

interface RecipeDetailProps {
  lang: Language;
  recipe: RecipeOption;
  servings: number;
  isSaved: boolean;
  basketKeys: Set<string>;
  onChangeServings: (servings: number) => void;
  onBack: () => void;
  onToggleSave: (recipe: RecipeOption) => void;
  onToggleBasketItem: (item: BasketItem) => void;
  onAddAllMissingToBasket: (items: BasketItem[]) => void;
  onOpenBasket: () => void;
  onOpenCookMode: () => void;
  onOpenShareCard: () => void;
}

function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function RecipeDetail({
  lang,
  recipe,
  servings,
  isSaved,
  basketKeys,
  onChangeServings,
  onBack,
  onToggleSave,
  onToggleBasketItem,
  onAddAllMissingToBasket,
  onOpenBasket,
  onOpenCookMode,
  onOpenShareCard,
}: RecipeDetailProps) {
  const [checkedPantry, setCheckedPantry] = useState<Set<number>>(new Set());
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());
  const [imgError, setImgError] = useState(false);

  const initialSeconds = Math.max(60, (recipe.prepMinutes || 10) * 60);
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    setCheckedPantry(new Set());
    setCompletedSteps(new Set());
    setImgError(false);
    setTimerRunning(false);
    setSecondsLeft(Math.max(60, (recipe.prepMinutes || 10) * 60));
  }, [recipe.id, recipe.prepMinutes]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const dishImg = resolveDishImage(recipe, 0);

  const aisleGroups = useMemo(() => {
    const map = new Map<
      string,
      Array<{
        index: number;
        quantity: string;
        displayName: string;
        englishSearchQuery: string;
        aisle: string;
        basketKey: string;
      }>
    >();

    recipe.ingredients.forEach((ing, index) => {
      const aisle =
        ing.aisle || (lang === 'bn' ? 'অন্যান্য উপকরণ' : 'Kitchen Staples');
      const list = map.get(aisle) ?? [];
      list.push({
        index,
        quantity: scaleQuantity(ing.quantity, servings),
        displayName: ing.displayName,
        englishSearchQuery: ing.englishSearchQuery || ing.displayName,
        aisle,
        basketKey: `${recipe.id}::${ing.englishSearchQuery || ing.displayName}`.toLowerCase(),
      });
      map.set(aisle, list);
    });
    return Array.from(map.entries());
  }, [recipe, servings, lang]);

  const missingBasketItems: BasketItem[] = useMemo(() => {
    return recipe.ingredients
      .map((ing, index) => ({ ing, index }))
      .filter(({ index }) => !checkedPantry.has(index))
      .map(({ ing }) => ({
        key: `${recipe.id}::${ing.englishSearchQuery || ing.displayName}`.toLowerCase(),
        recipeTitle: recipe.title,
        displayName: ing.displayName,
        quantity: scaleQuantity(ing.quantity, servings),
        englishSearchQuery: ing.englishSearchQuery || ing.displayName,
        aisle: ing.aisle || 'Kitchen Staples',
      }));
  }, [recipe, checkedPantry, servings]);

  const togglePantry = (idx: number) => {
    setCheckedPantry((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  const toggleStep = (idx: number) => {
    setCompletedSteps((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  return (
    <section
      id="recipe-detail-section"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-16"
    >
      {/* Top Action Bar (PNG Recipe Card + Save + Cook Mode; Print removed) */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#ffe9e9] border border-[#e2bfb8] text-sm font-semibold text-[#ae2818] hover:bg-[#ffe1e2] hover:border-[#ae2818] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t(lang, 'backToOptionsBtn')}</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleSave(recipe)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isSaved
                ? 'bg-[#ffdad4] border-[#ae2818] text-[#ae2818]'
                : 'bg-white border-[#e2bfb8] text-[#2d0b10] hover:border-[#ae2818] hover:text-[#ae2818]'
            }`}
          >
            <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
            <span>{isSaved ? t(lang, 'savedBtn') : t(lang, 'saveBtn')}</span>
          </button>

          <button
            type="button"
            onClick={onOpenShareCard}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-[#e2bfb8] text-sm font-semibold text-[#2d0b10] hover:border-[#ae2818] hover:text-[#ae2818] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ImageIcon className="w-4 h-4" />
            <span>{t(lang, 'shareCardBtn')}</span>
          </button>

          <button
            type="button"
            onClick={onOpenCookMode}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg nd-btn-sunrise text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ChefHat className="w-4 h-4" />
            <span>{t(lang, 'cookModeBtn')}</span>
          </button>
        </div>
      </div>

      {/* Hero Split for Recipe Detail */}
      <div className="bg-white border border-[#e2bfb8] rounded-2xl overflow-hidden mb-8 shadow-xs">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-5 bg-[#ffe9e9] min-h-[260px]">
            {!imgError ? (
              <img
                src={dishImg}
                alt={recipe.title}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center p-8 text-center">
                <span className="font-editorial text-2xl text-[#2d0b10]">
                  {recipe.title}
                </span>
              </div>
            )}
          </div>

          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-semibold text-[#8e706b]">
                <span className="text-[#ae2818]">{recipe.categoryTag}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums text-[#4f3733]">
                  {recipe.prepMinutes} {t(lang, 'minsUnit')}
                </span>
                <span aria-hidden="true">·</span>
                <span className="text-[#a33948]">{recipe.glycemicTag}</span>
              </div>

              <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#2d0b10] leading-tight">
                {recipe.title}
              </h1>

              <p className="text-base text-[#4f3733] leading-relaxed">
                {recipe.subtitle}
              </p>
            </div>

            {/* Servings Scaler + Macro Strip */}
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#ffe1e2]">
                <span className="text-xs font-semibold text-[#8e706b]">
                  {t(lang, 'servingsLabel')}
                </span>
                <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#fff0f0] border border-[#e2bfb8]">
                  {[1, 2, 3, 4].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => onChangeServings(n)}
                      className={`px-3 py-1 rounded-md text-xs font-mono tabular-nums font-bold transition-colors cursor-pointer ${
                        servings === n
                          ? 'bg-[#ae2818] text-white'
                          : 'text-[#4f3733] hover:text-[#2d0b10]'
                      }`}
                    >
                      {n}×
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                <div className="p-3.5 rounded-xl bg-[#fff0f0] border border-[#e2bfb8]/70">
                  <span className="block text-xs text-[#8e706b]">
                    {t(lang, 'caloriesUnit')}
                  </span>
                  <span className="block font-mono tabular-nums text-xl font-bold text-[#2d0b10] mt-0.5">
                    {recipe.calories}
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-[#fff0f0] border border-[#e2bfb8]/70">
                  <span className="block text-xs text-[#8e706b]">
                    {t(lang, 'proteinLabel')}
                  </span>
                  <span className="block font-mono tabular-nums text-xl font-bold text-[#ae2818] mt-0.5">
                    {recipe.proteinGrams}g
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-[#fff0f0] border border-[#e2bfb8]/70">
                  <span className="block text-xs text-[#8e706b]">
                    {t(lang, 'carbsLabel')}
                  </span>
                  <span className="block font-mono tabular-nums text-xl font-bold text-[#2d0b10] mt-0.5">
                    {recipe.carbsGrams}g
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-[#fff0f0] border border-[#e2bfb8]/70">
                  <span className="block text-xs text-[#8e706b]">
                    {t(lang, 'fatLabel')}
                  </span>
                  <span className="block font-mono tabular-nums text-xl font-bold text-[#2d0b10] mt-0.5">
                    {recipe.fatGrams}g
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Clinical Rationale + Smart Pantry Swap */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-white border border-[#e2bfb8] rounded-2xl p-6 space-y-2 shadow-xs">
          <h2 className="font-editorial text-xl font-semibold text-[#ae2818]">
            {t(lang, 'whyFitsTitle')}
          </h2>
          <p className="text-sm sm:text-base text-[#4f3733] leading-relaxed">
            {recipe.healthRationale}
          </p>
        </div>

        <div className="bg-white border border-[#e2bfb8] rounded-2xl p-6 space-y-2 shadow-xs">
          <h2 className="font-editorial text-xl font-semibold text-[#a33948]">
            {t(lang, 'pantrySwapTitle')}
          </h2>
          <p className="text-sm text-[#4f3733] leading-relaxed">
            <span className="text-[#8e706b]">{t(lang, 'swapInsteadOf')} </span>
            <span className="line-through text-[#8e706b]">
              {recipe.pantrySwap.original}
            </span>
            <span className="text-[#8e706b]"> · {t(lang, 'swapUse')} </span>
            <strong className="font-semibold text-[#2d0b10]">
              {recipe.pantrySwap.replacement}
            </strong>
          </p>
          <p className="text-sm text-[#4f3733] leading-relaxed">
            {recipe.pantrySwap.impactNote}
          </p>
        </div>
      </div>

      {/* Main Two-Column Cooking Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Aisle-Grouped Ingredients & Quick-Commerce */}
        <div className="lg:col-span-5 bg-white border border-[#e2bfb8] rounded-2xl p-6 space-y-6 shadow-xs">
          <div className="space-y-1.5">
            <h2 className="font-editorial text-2xl font-semibold text-[#2d0b10]">
              {t(lang, 'ingredientsTitle')}
            </h2>
            <p className="text-xs sm:text-sm text-[#4f3733] leading-relaxed">
              {t(lang, 'ingredientsHint')}
            </p>
          </div>

          <div className="space-y-6">
            {aisleGroups.map(([aisle, items]) => (
              <div key={aisle} className="space-y-2.5">
                <h3 className="text-xs font-bold text-[#ae2818] pb-1.5 border-b border-[#ffe1e2]">
                  {aisle}
                </h3>
                <ul className="space-y-2.5">
                  {items.map((item) => {
                    const hasAtHome = checkedPantry.has(item.index);
                    const inBasket = basketKeys.has(item.basketKey);
                    return (
                      <li
                        key={item.index}
                        className={`p-3 rounded-xl border transition-colors space-y-2.5 ${
                          hasAtHome
                            ? 'bg-[#f4fbf6] border-[#bbf7d0] opacity-85'
                            : 'bg-[#fff0f0] border-[#e2bfb8]/65'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <label className="flex items-start gap-2.5 cursor-pointer flex-1 min-w-0">
                            <input
                              type="checkbox"
                              checked={hasAtHome}
                              onChange={() => togglePantry(item.index)}
                              className="mt-1 h-4 w-4 rounded border-[#e2bfb8] accent-[#16a34a] cursor-pointer"
                            />
                            <span
                              className={`text-sm leading-snug ${
                                hasAtHome
                                  ? 'line-through text-[#4f3733]'
                                  : 'text-[#2d0b10]'
                              }`}
                            >
                              <strong className="font-mono tabular-nums font-bold text-[#400100] mr-1.5">
                                {item.quantity}
                              </strong>
                              {item.displayName}
                            </span>
                          </label>

                          {!hasAtHome && (
                            <button
                              type="button"
                              onClick={() =>
                                onToggleBasketItem({
                                  key: item.basketKey,
                                  recipeTitle: recipe.title,
                                  displayName: item.displayName,
                                  quantity: item.quantity,
                                  englishSearchQuery: item.englishSearchQuery,
                                  aisle: item.aisle,
                                })
                              }
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                                inBasket
                                  ? 'bg-[#ae2818] border-[#ae2818] text-white'
                                  : 'bg-white border-[#e2bfb8] text-[#ae2818] hover:border-[#ae2818]'
                              }`}
                            >
                              {inBasket ? (
                                <Check className="w-3 h-3" />
                              ) : (
                                <Plus className="w-3 h-3" />
                              )}
                              <span>
                                {inBasket
                                  ? t(lang, 'inBasket')
                                  : t(lang, 'addToBasket')}
                              </span>
                            </button>
                          )}
                        </div>

                        {!hasAtHome && (
                          <div className="pl-6 flex flex-wrap items-center gap-1.5">
                            {QUICK_COMMERCE_PROVIDERS.map((prov) => (
                              <a
                                key={prov.id}
                                href={prov.buildUrl(item.englishSearchQuery)}
                                target="_blank"
                                rel="noopener noreferrer"
                                title={`Search ${item.englishSearchQuery} on ${prov.name}`}
                                className="inline-block rounded-md overflow-hidden hover:opacity-90 hover:-translate-y-0.5 transition-all shadow-2xs"
                              >
                                <QuickCommerceLogo id={prov.id} size="sm" />
                              </a>
                            ))}
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-[#ffe1e2] flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              disabled={missingBasketItems.length === 0}
              onClick={() => onAddAllMissingToBasket(missingBasketItems)}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg nd-btn-sunrise text-xs sm:text-sm font-semibold disabled:opacity-45 whitespace-nowrap cursor-pointer"
            >
              <ShoppingBasket className="w-4 h-4" />
              <span>{t(lang, 'addAllMissing')}</span>
            </button>
            <button
              type="button"
              onClick={onOpenBasket}
              className="inline-flex items-center justify-center px-4 py-2.5 rounded-lg bg-[#ffe9e9] border border-[#e2bfb8] text-xs sm:text-sm font-semibold text-[#ae2818] hover:bg-[#ffe1e2] transition-colors whitespace-nowrap cursor-pointer"
            >
              {t(lang, 'navBasket')}
            </button>
          </div>
        </div>

        {/* Right: Step-by-Step Method + Integrated Kitchen Timer */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-[#e2bfb8] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
            <div className="flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-[#ffdad4] flex items-center justify-center text-[#ae2818] shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <span className="block text-xs font-semibold text-[#8e706b]">
                  {t(lang, 'timerTitle')}
                </span>
                <span className="block font-mono tabular-nums text-2xl font-bold text-[#2d0b10]">
                  {formatTimer(secondsLeft)}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {[2, 5, 10].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setTimerRunning(false);
                    setSecondsLeft(preset * 60);
                  }}
                  className="px-2.5 py-1.5 rounded-md bg-[#fff0f0] border border-[#e2bfb8] text-xs font-mono tabular-nums font-semibold text-[#2d0b10] hover:border-[#ae2818] cursor-pointer"
                >
                  {preset}m
                </button>
              ))}

              <button
                type="button"
                onClick={() => setTimerRunning((r) => !r)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg nd-btn-sunrise text-xs font-semibold whitespace-nowrap cursor-pointer"
              >
                {timerRunning ? (
                  <Pause className="w-3.5 h-3.5" />
                ) : (
                  <Play className="w-3.5 h-3.5" />
                )}
                <span>
                  {timerRunning ? t(lang, 'timerPause') : t(lang, 'timerStart')}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setTimerRunning(false);
                  setSecondsLeft(initialSeconds);
                }}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-[#ffe9e9] border border-[#e2bfb8] text-xs font-semibold text-[#ae2818] hover:bg-[#ffe1e2] transition-colors whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t(lang, 'timerReset')}</span>
              </button>
            </div>
          </div>

          <div className="bg-white border border-[#e2bfb8] rounded-2xl p-6 sm:p-8 space-y-6 shadow-xs">
            <h2 className="font-editorial text-2xl font-semibold text-[#2d0b10]">
              {t(lang, 'stepsTitle')}
            </h2>

            <ol className="space-y-5">
              {recipe.steps.map((step, idx) => {
                const done = completedSteps.has(idx);
                const stepMins = extractStepMinutes(step);
                return (
                  <li
                    key={idx}
                    className="flex items-start gap-4 pb-5 border-b border-[#ffe1e2] last:border-b-0 last:pb-0"
                  >
                    <button
                      type="button"
                      onClick={() => toggleStep(idx)}
                      aria-label={`Toggle step ${idx + 1}`}
                      className={`mt-0.5 w-7 h-7 rounded-lg border font-mono tabular-nums text-xs font-bold flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                        done
                          ? 'bg-[#16a34a] border-[#16a34a] text-white'
                          : 'bg-[#fff0f0] border-[#e2bfb8] text-[#ae2818] hover:border-[#ae2818]'
                      }`}
                    >
                      {done ? <Check className="w-3.5 h-3.5" /> : idx + 1}
                    </button>

                    <div className="flex-1 space-y-2">
                      <p
                        className={`text-sm sm:text-base leading-relaxed ${
                          done ? 'line-through text-[#8e706b]' : 'text-[#2d0b10]'
                        }`}
                      >
                        {step}
                      </p>
                      {stepMins && !done && (
                        <button
                          type="button"
                          onClick={() => {
                            setSecondsLeft(stepMins * 60);
                            setTimerRunning(true);
                          }}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#ae2818] hover:underline cursor-pointer"
                        >
                          <Clock className="w-3.5 h-3.5" />
                          <span className="font-mono tabular-nums">
                            {t(lang, 'timerStart')} ({stepMins}{' '}
                            {t(lang, 'minsUnit')})
                          </span>
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
