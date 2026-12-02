import { ArrowRight, Trash2, X } from 'lucide-react';
import type { Language, RecipeOption } from '../types/nutridawn';
import { resolveDishImage } from '../data/config';
import { t } from '../data/i18n';

interface SavedRecipesDrawerProps {
  lang: Language;
  recipes: RecipeOption[];
  onOpenRecipe: (recipe: RecipeOption) => void;
  onRemoveRecipe: (id: string) => void;
  onClose: () => void;
}

export function SavedRecipesDrawer({
  lang,
  recipes,
  onOpenRecipe,
  onRemoveRecipe,
  onClose,
}: SavedRecipesDrawerProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t(lang, 'savedTitle')}
      className="fixed inset-0 z-50 bg-[#4E070C]/55 backdrop-blur-xs flex justify-end no-print"
    >
      <div className="bg-[#FFF9F3] border-l border-[#E2D5CD] w-full max-w-md h-full flex flex-col">
        <div className="px-6 h-16 border-b border-[#E2D5CD] flex items-center justify-between gap-4">
          <h2 className="font-editorial text-xl font-semibold text-[#D22701]">
            {t(lang, 'savedTitle')}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-9 h-9 rounded-lg bg-[#FDE4CE]/75 border border-[#E2D5CD] flex items-center justify-center text-[#D22701] hover:bg-[#FDE4CE] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {recipes.length === 0 ? (
            <p className="text-sm text-[#4A2511] leading-relaxed py-10 text-center">
              {t(lang, 'savedEmpty')}
            </p>
          ) : (
            recipes.map((recipe, idx) => (
              <div
                key={recipe.id}
                className="bg-white border border-[#E2D5CD] rounded-xl overflow-hidden flex gap-3.5 p-3 shadow-xs"
              >
                <img
                  src={resolveDishImage(recipe, idx)}
                  alt={recipe.title}
                  referrerPolicy="no-referrer"
                  className="w-20 h-20 rounded-lg object-cover shrink-0 bg-[#FDE4CE]"
                />
                <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-semibold text-[#D22701] truncate">
                      {recipe.categoryTag} · {recipe.prepMinutes}{' '}
                      {t(lang, 'minsUnit')}
                    </p>
                    <h3 className="font-editorial text-base font-semibold text-[#4E070C] leading-snug line-clamp-2">
                      {recipe.title}
                    </h3>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenRecipe(recipe)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#D22701] hover:text-[#FF670E] hover:underline cursor-pointer"
                    >
                      <span>{t(lang, 'openRecipeBtn')}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onRemoveRecipe(recipe.id)}
                      aria-label={`${t(lang, 'removeBtn')} ${recipe.title}`}
                      className="p-1.5 rounded-md text-[#7C4A32] hover:text-[#D22701] transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
