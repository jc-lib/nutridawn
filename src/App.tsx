import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, BookOpen, Key, RefreshCw } from 'lucide-react';
import type {
  ApiSettings,
  BasketItem,
  Language,
  RecipeOption,
  UserProfile,
} from './types/nutridawn';
import {
  DEFAULT_PROFILE,
  NUTRIDAWN_LOGO_URL,
  STORAGE_KEYS,
} from './data/config';
import { getCuratedFallbackRecipes } from './data/curatedFallbacks';
import { t } from './data/i18n';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { PreferenceStudio } from './components/PreferenceStudio';
import { KitchenLoader } from './components/KitchenLoader';
import { OptionsGrid } from './components/OptionsGrid';
import { RecipeDetail } from './components/RecipeDetail';
import { CookModeModal } from './components/CookModeModal';
import { BasketModal } from './components/BasketModal';
import { ShareCardModal } from './components/ShareCardModal';
import { SavedRecipesDrawer } from './components/SavedRecipesDrawer';
import { MethodologyModal } from './components/MethodologyModal';
import { ApiSettingsModal } from './components/ApiSettingsModal';
import {
  generateValidatedBreakfasts,
  getApiSettings,
} from './services/recipeService';

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [lang, setLang] = useState<Language>(() => {
    const saved = window.localStorage.getItem(STORAGE_KEYS.language);
    return saved === 'bn' ? 'bn' : 'en';
  });

  const [isReturningUser, setIsReturningUser] = useState<boolean>(() => {
    return Boolean(window.localStorage.getItem(STORAGE_KEYS.profile));
  });

  const [profile, setProfile] = useState<UserProfile>(() => {
    const saved = loadJson<Partial<UserProfile>>(STORAGE_KEYS.profile, {});
    return { ...DEFAULT_PROFILE, ...saved };
  });

  const [apiSettings, setApiSettings] = useState<ApiSettings>(() =>
    getApiSettings()
  );
  const [apiModalOpen, setApiModalOpen] = useState(false);

  const [options, setOptions] = useState<RecipeOption[]>([]);
  const [selectedRecipe, setSelectedRecipe] = useState<RecipeOption | null>(null);
  const [servings, setServings] = useState<number>(1);
  const [isOfflineSource, setIsOfflineSource] = useState<boolean>(false);

  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [progressPct, setProgressPct] = useState<number>(0);
  const [apiError, setApiError] = useState<string | null>(null);

  const [savedRecipes, setSavedRecipes] = useState<RecipeOption[]>(() =>
    loadJson<RecipeOption[]>(STORAGE_KEYS.savedRecipes, [])
  );
  const [basketItems, setBasketItems] = useState<BasketItem[]>(() =>
    loadJson<BasketItem[]>(STORAGE_KEYS.basket, [])
  );

  const [cookModeOpen, setCookModeOpen] = useState(false);
  const [basketOpen, setBasketOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [savedOpen, setSavedOpen] = useState(false);
  const [methodologyOpen, setMethodologyOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const toastTimerRef = useRef<number | null>(null);

  const showToast = (message: string) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.language, lang);
    document.documentElement.lang = lang === 'bn' ? 'bn' : 'en';
  }, [lang]);

  useEffect(() => {
    if (!isOfflineSource) return;
    const freshCurated = getCuratedFallbackRecipes(profile, lang);
    setOptions(freshCurated);
    setSelectedRecipe((current) => {
      if (!current || current.source !== 'pantry') return current;
      return freshCurated.find((item) => item.id === current.id) ?? current;
    });
  }, [lang, isOfflineSource, profile]);

  useEffect(() => {
    window.localStorage.setItem(
      STORAGE_KEYS.savedRecipes,
      JSON.stringify(savedRecipes)
    );
  }, [savedRecipes]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.basket, JSON.stringify(basketItems));
  }, [basketItems]);

  const savedIds = useMemo(
    () => new Set(savedRecipes.map((r) => r.id)),
    [savedRecipes]
  );

  const basketKeys = useMemo(
    () => new Set(basketItems.map((b) => b.key)),
    [basketItems]
  );

  const handleProfileChange = (next: UserProfile) => {
    setProfile(next);
    window.localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(next));
  };

  const handleResetProfile = () => {
    setProfile(DEFAULT_PROFILE);
    setIsReturningUser(false);
    window.localStorage.removeItem(STORAGE_KEYS.profile);
    showToast(
      lang === 'bn' ? 'পছন্দ রিসেট করা হয়েছে' : 'Saved profile cleared.'
    );
  };

  const scrollToElement = (id: string) => {
    window.requestAnimationFrame(() => {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const handleLoadCuratedPantry = () => {
    setApiError(null);
    setSelectedRecipe(null);
    setIsOfflineSource(true);
    const curated = getCuratedFallbackRecipes(profile, lang);
    setOptions(curated);
    scrollToElement('options-section');
  };

  const handleGenerate = async (avoidPrevious = false) => {
    setApiError(null);
    setSelectedRecipe(null);
    setIsOfflineSource(false);
    setIsGenerating(true);
    setProgressPct(14);
    window.localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(profile));
    setIsReturningUser(true);

    const progressTimer = window.setInterval(() => {
      setProgressPct((prev) => (prev >= 88 ? prev : prev + 9));
    }, 380);

    try {
      const { options: validatedOptions, usedFallback } =
        await generateValidatedBreakfasts(
          profile,
          lang,
          avoidPrevious ? options.map((o) => o.title) : []
        );

      setProgressPct(100);
      setIsOfflineSource(usedFallback);
      setOptions(validatedOptions);
      setTimeout(() => {
        setIsGenerating(false);
        scrollToElement('options-section');
      }, 220);
    } catch (err: unknown) {
      setIsGenerating(false);
      setProgressPct(0);
      setApiError(
        err instanceof Error
          ? err.message
          : 'Unable to reach the recipe service right now.'
      );
    } finally {
      window.clearInterval(progressTimer);
    }
  };

  const handleToggleSave = (recipe: RecipeOption) => {
    setSavedRecipes((prev) => {
      const exists = prev.some((r) => r.id === recipe.id);
      if (exists) {
        showToast(
          lang === 'bn'
            ? 'সংরক্ষিত তালিকা থেকে সরানো হয়েছে'
            : 'Removed from saved recipes.'
        );
        return prev.filter((r) => r.id !== recipe.id);
      }
      showToast(
        lang === 'bn'
          ? 'রেসিপিটি সংরক্ষণ করা হয়েছে'
          : 'Saved to your Morning Cookbook.'
      );
      return [{ ...recipe, savedAt: Date.now() }, ...prev];
    });
  };

  const handleToggleBasketItem = (item: BasketItem) => {
    setBasketItems((prev) => {
      const exists = prev.some((b) => b.key === item.key);
      if (exists) {
        showToast(
          lang === 'bn' ? 'ঝুড়ি থেকে সরানো হয়েছে' : 'Removed from basket.'
        );
        return prev.filter((b) => b.key !== item.key);
      }
      showToast(
        lang === 'bn' ? 'বাজারের ঝুড়িতে যোগ হয়েছে' : 'Added to Morning Basket.'
      );
      return [...prev, item];
    });
  };

  const handleAddAllMissing = (items: BasketItem[]) => {
    setBasketItems((prev) => {
      const existingKeys = new Set(prev.map((i) => i.key));
      const fresh = items.filter((i) => !existingKeys.has(i.key));
      if (fresh.length === 0) {
        showToast(
          lang === 'bn'
            ? 'সব উপকরণ ইতিমধ্যেই ঝুড়িতে আছে'
            : 'All missing items are already in your basket.'
        );
        return prev;
      }
      showToast(
        lang === 'bn'
          ? `${fresh.length}টি উপকরণ ঝুড়িতে যোগ হয়েছে`
          : `Added ${fresh.length} items to your Morning Basket.`
      );
      return [...prev, ...fresh];
    });
  };

  const handleCopyBasket = async () => {
    if (basketItems.length === 0) return;
    const header =
      lang === 'bn'
        ? 'NutriDawn সকালের বাজারের তালিকা:'
        : 'NutriDawn Morning Grocery List:';
    const lines = basketItems.map(
      (i) => `• ${i.displayName} (${i.quantity}) — [${i.englishSearchQuery}]`
    );
    const text = `${header}\n${lines.join('\n')}`;
    try {
      await navigator.clipboard.writeText(text);
      showToast(t(lang, 'basketCopiedToast'));
    } catch {
      showToast(
        lang === 'bn'
          ? 'ক্লিপবোর্ডে কপি করা সম্ভব হয়নি'
          : 'Could not access clipboard in this browser.'
      );
    }
  };

  const handleSelectRecipe = (recipe: RecipeOption) => {
    setSelectedRecipe(recipe);
    setServings(1);
    setSavedOpen(false);
    scrollToElement('recipe-detail-section');
  };

  const handleNavigate = (section: 'planner' | 'ideas') => {
    if (section === 'planner') {
      setSelectedRecipe(null);
      scrollToElement('planner-section');
      return;
    }
    if (options.length === 0) {
      handleLoadCuratedPantry();
      return;
    }
    setSelectedRecipe(null);
    scrollToElement('options-section');
  };

  const apiBadgeLabel =
    apiSettings.mode === 'gemini_byok'
      ? 'Gemini'
      : apiSettings.mode === 'groq_byok'
      ? 'Groq'
      : 'API';

  return (
    <div
      className={`min-h-screen flex flex-col bg-[#fff8f7] text-[#2d0b10] ${
        lang === 'bn' ? 'lang-bn' : ''
      }`}
    >
      <Header
        lang={lang}
        onSelectLanguage={setLang}
        hasOptions={options.length > 0}
        savedCount={savedRecipes.length}
        basketCount={basketItems.length}
        onNavigateSection={handleNavigate}
        onOpenSaved={() => setSavedOpen(true)}
        onOpenBasket={() => setBasketOpen(true)}
        onOpenMethodology={() => setMethodologyOpen(true)}
      />

      {/* Compact Key-Icon API Settings Bar aligned with NutriDawn Editorial Theme */}
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-2.5 flex justify-end">
        <button
          type="button"
          onClick={() => setApiModalOpen(true)}
          title={
            lang === 'bn'
              ? 'API কী ও AI ইঞ্জিন পরিবর্তন করুন'
              : 'Configure AI Engine & API Key'
          }
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#e2bfb8] text-xs font-bold text-[#ae2818] hover:bg-[#ffe9e9] hover:border-[#ae2818] shadow-2xs transition-colors cursor-pointer"
        >
          <Key className="w-3.5 h-3.5 text-[#ae2818]" />
          <span>
            {lang === 'bn' ? `API ইঞ্জিন: ${apiBadgeLabel}` : `AI Engine: ${apiBadgeLabel}`}
          </span>
        </button>
      </div>

      <main className="flex-1 w-full">
        {!selectedRecipe ? (
          <>
            <HeroSection
              lang={lang}
              onStartPlanning={() => scrollToElement('planner-section')}
              onQuickPantry={handleLoadCuratedPantry}
            />

            <PreferenceStudio
              lang={lang}
              profile={profile}
              isReturningUser={isReturningUser}
              isGenerating={isGenerating}
              onChangeProfile={handleProfileChange}
              onResetProfile={handleResetProfile}
              onGenerate={() => handleGenerate(false)}
              onOpenMethodology={() => setMethodologyOpen(true)}
            />

            {/* Custom Kitchenware & Simmering Pot Loader */}
            {isGenerating && (
              <KitchenLoader lang={lang} progressPct={progressPct} />
            )}

            {/* Clear Error Banner with Retry + Curated Offline Fallback */}
            {apiError && !isGenerating && (
              <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
                <div className="bg-white border border-[#a33948]/45 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-[#ae2818] shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <h3 className="text-sm font-bold text-[#2d0b10]">
                        {t(lang, 'errorTitle')}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#4f3733]">
                        {apiError}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleGenerate(false)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg nd-btn-sunrise text-xs sm:text-sm font-semibold whitespace-nowrap cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>{t(lang, 'errorRetryBtn')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleLoadCuratedPantry}
                      className="inline-flex items-center px-4 py-2 rounded-lg bg-[#ffe9e9] border border-[#e2bfb8] text-xs sm:text-sm font-semibold text-[#ae2818] hover:bg-[#ffe1e2] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      {t(lang, 'useOfflineBtn')}
                    </button>
                  </div>
                </div>
              </section>
            )}

            {/* Stage A: Morning Ideas or Curated Pantry Classics */}
            {!isGenerating && options.length > 0 && (
              <OptionsGrid
                lang={lang}
                options={options}
                isOfflineSource={isOfflineSource}
                savedIds={savedIds}
                isRefreshing={isGenerating}
                onSelectRecipe={handleSelectRecipe}
                onToggleSave={handleToggleSave}
                onRefresh={() =>
                  isOfflineSource
                    ? handleLoadCuratedPantry()
                    : handleGenerate(true)
                }
              />
            )}
          </>
        ) : (
          <RecipeDetail
            lang={lang}
            recipe={selectedRecipe}
            servings={servings}
            isSaved={savedIds.has(selectedRecipe.id)}
            basketKeys={basketKeys}
            onChangeServings={setServings}
            onBack={() => {
              setSelectedRecipe(null);
              scrollToElement('options-section');
            }}
            onToggleSave={handleToggleSave}
            onToggleBasketItem={handleToggleBasketItem}
            onAddAllMissingToBasket={handleAddAllMissing}
            onOpenBasket={() => setBasketOpen(true)}
            onOpenCookMode={() => setCookModeOpen(true)}
            onOpenShareCard={() => setShareOpen(true)}
          />
        )}
      </main>

      {/* Editorial Footer with NutriDawn Logo & Methodology / Disclaimer Modal Link */}
      <footer className="border-t border-[#e2bfb8] bg-[#fff0f0] mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <p className="text-xs text-[#4f3733] leading-relaxed max-w-3xl">
              {t(lang, 'clinicalAlignment')}
            </p>
            <button
              type="button"
              onClick={() => setMethodologyOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white border border-[#e2bfb8] text-xs font-bold text-[#ae2818] hover:border-[#ae2818] hover:bg-[#ffe9e9] transition-colors whitespace-nowrap shrink-0 self-start md:self-auto cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>{t(lang, 'methodologyLinkLabel')}</span>
            </button>
          </div>
          <div className="pt-3 border-t border-[#e2bfb8]/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#4f3733]">
            <div className="inline-flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-full bg-white overflow-hidden border border-[#e2bfb8] flex items-center justify-center shrink-0">
                <img
                  src={NUTRIDAWN_LOGO_URL}
                  alt="NutriDawn Logo"
                  className="w-full h-full object-cover scale-[1.26]"
                />
              </span>
              <span className="font-bold text-[#ae2818]">
                {t(lang, 'footerCredit')}
              </span>
            </div>
            <span className="text-[#8e706b] font-medium">
              WHO · IMA · ICMR–NIN Dietary Alignment
            </span>
          </div>
        </div>
      </footer>

      {/* Modals & Drawers */}
      {cookModeOpen && selectedRecipe && (
        <CookModeModal
          lang={lang}
          recipe={selectedRecipe}
          servings={servings}
          onClose={() => setCookModeOpen(false)}
        />
      )}

      {basketOpen && (
        <BasketModal
          lang={lang}
          items={basketItems}
          onRemoveItem={(key) =>
            setBasketItems((prev) => prev.filter((i) => i.key !== key))
          }
          onClearAll={() => {
            setBasketItems([]);
            showToast(
              lang === 'bn' ? 'ঝুড়ি খালি করা হয়েছে' : 'Morning Basket cleared.'
            );
          }}
          onCopyList={handleCopyBasket}
          onClose={() => setBasketOpen(false)}
        />
      )}

      {shareOpen && selectedRecipe && (
        <ShareCardModal
          lang={lang}
          recipe={selectedRecipe}
          servings={servings}
          onClose={() => setShareOpen(false)}
        />
      )}

      {savedOpen && (
        <SavedRecipesDrawer
          lang={lang}
          recipes={savedRecipes}
          onOpenRecipe={handleSelectRecipe}
          onRemoveRecipe={(id) =>
            setSavedRecipes((prev) => prev.filter((r) => r.id !== id))
          }
          onClose={() => setSavedOpen(false)}
        />
      )}

      {methodologyOpen && (
        <MethodologyModal
          lang={lang}
          onClose={() => setMethodologyOpen(false)}
        />
      )}

      <ApiSettingsModal
        isOpen={apiModalOpen}
        onClose={() => setApiModalOpen(false)}
        lang={lang}
        onSettingsSaved={(updated) => {
          setApiSettings(updated);
          showToast(
            lang === 'bn'
              ? 'API সেটিংস সংরক্ষিত হয়েছে'
              : 'API settings saved.'
          );
        }}
      />

      {/* Subtle Toast Feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-lg bg-[#2d0b10] text-[#fff8f7] text-xs sm:text-sm font-medium shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
