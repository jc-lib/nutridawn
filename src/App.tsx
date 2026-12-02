import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, BookOpen, RefreshCw } from 'lucide-react';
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

  // Start with a fresh Morning Basket on page load / Ctrl+Shift+R and clear any stale localStorage basket
  const [basketItems, setBasketItems] = useState<BasketItem[]>(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEYS.basket);
    } catch {
      // ignore storage errors
    }
    return [];
  });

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

  // Render crisp circular favicon via canvas (avoids SVG data-URI external image blocking)
  useEffect(() => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = NUTRIDAWN_LOGO_URL;
    img.onload = () => {
      try {
        const size = 128;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        ctx.save();
        ctx.beginPath();
        ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
        ctx.closePath();
        ctx.clip();

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, size, size);

        const scale = 1.26;
        const drawSize = size * scale;
        const offset = (size - drawSize) / 2;
        ctx.drawImage(img, offset, offset, drawSize, drawSize);
        ctx.restore();

        const dataUrl = canvas.toDataURL('image/png');
        const link =
          (document.getElementById('nd-favicon') as HTMLLinkElement | null) ||
          (document.querySelector("link[rel='icon']") as HTMLLinkElement | null);
        if (link) {
          link.type = 'image/png';
          link.href = dataUrl;
        }
      } catch {
        // fallback to standard icon link if canvas export is restricted
      }
    };
  }, []);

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
    setBasketItems([]);
    window.localStorage.removeItem(STORAGE_KEYS.profile);
    window.localStorage.removeItem(STORAGE_KEYS.basket);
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
    setBasketItems([]);
    setIsOfflineSource(true);
    const curated = getCuratedFallbackRecipes(profile, lang);
    setOptions(curated);
    scrollToElement('options-section');
  };

  const handleGenerate = async (avoidPrevious = false) => {
    setApiError(null);
    setSelectedRecipe(null);
    setBasketItems([]);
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
    const seen = new Set<string>();
    const cleanNames: string[] = [];

    for (const item of basketItems) {
      const base = (item.englishSearchQuery || item.displayName)
        .split(',')[0]
        .replace(/\([^)]*\)/g, '')
        .trim();
      const key = base.toLowerCase();
      if (base && !seen.has(key)) {
        seen.add(key);
        cleanNames.push(base);
      }
    }

    const text = cleanNames.join(', ');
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
      className={`min-h-screen flex flex-col bg-[#FFF9F3] text-[#4E070C] ${
        lang === 'bn' ? 'lang-bn' : ''
      }`}
    >
      <Header
        lang={lang}
        onSelectLanguage={setLang}
        hasOptions={options.length > 0}
        savedCount={savedRecipes.length}
        basketCount={basketItems.length}
        apiBadgeLabel={apiBadgeLabel}
        onNavigateSection={handleNavigate}
        onOpenSaved={() => setSavedOpen(true)}
        onOpenBasket={() => setBasketOpen(true)}
        onOpenMethodology={() => setMethodologyOpen(true)}
        onOpenApiSettings={() => setApiModalOpen(true)}
      />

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
                <div className="bg-white border border-[#D22701]/40 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-[#D22701] shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <h3 className="text-sm font-bold text-[#4E070C]">
                        {t(lang, 'errorTitle')}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#4A2511]">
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
                      className="inline-flex items-center px-4 py-2 rounded-lg bg-[#FDE4CE]/75 border border-[#E2D5CD] text-xs sm:text-sm font-semibold text-[#D22701] hover:bg-[#FDE4CE] transition-colors whitespace-nowrap cursor-pointer"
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
      <footer className="border-t border-[#E2D5CD] bg-[#FFF3E8] mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <p className="text-xs text-[#4A2511] leading-relaxed max-w-3xl">
              {t(lang, 'clinicalAlignment')}
            </p>
            <button
              type="button"
              onClick={() => setMethodologyOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white border border-[#E2D5CD] text-xs font-bold text-[#D22701] hover:border-[#FF670E] hover:bg-[#FDE4CE]/60 transition-colors whitespace-nowrap shrink-0 self-start md:self-auto cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>{t(lang, 'methodologyLinkLabel')}</span>
            </button>
          </div>
          <div className="pt-3 border-t border-[#E2D5CD] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#4A2511]">
            <div className="inline-flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-full bg-white overflow-hidden border border-[#E2D5CD] flex items-center justify-center shrink-0">
                <img
                  src={NUTRIDAWN_LOGO_URL}
                  alt="NutriDawn Logo"
                  className="w-full h-full object-cover scale-[1.26]"
                />
              </span>
              <span className="font-bold text-[#D22701]">
                {t(lang, 'footerCredit')}
              </span>
            </div>
            <span className="text-[#7C4A32] font-medium">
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
          className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-lg bg-[#4E070C] text-[#FFF9F3] text-xs sm:text-sm font-medium shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
