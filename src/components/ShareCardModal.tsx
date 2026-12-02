import { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';
import type { Language, RecipeOption } from '../types/nutridawn';
import { resolveDishImage } from '../data/config';
import { t } from '../data/i18n';
import { renderRecipeCardToDataUrl } from '../utils/sharePoster';

interface ShareCardModalProps {
  lang: Language;
  recipe: RecipeOption;
  servings: number;
  onClose: () => void;
}

export function ShareCardModal({
  lang,
  recipe,
  servings,
  onClose,
}: ShareCardModalProps) {
  const [dataUrl, setDataUrl] = useState<string>('');
  const [rendering, setRendering] = useState(true);

  useEffect(() => {
    let active = true;
    setRendering(true);
    const imgSrc = resolveDishImage(recipe, 0);
    renderRecipeCardToDataUrl(recipe, imgSrc, servings, lang).then((url) => {
      if (!active) return;
      setDataUrl(url);
      setRendering(false);
    });
    return () => {
      active = false;
    };
  }, [recipe, servings, lang]);

  const handleDownload = () => {
    if (!dataUrl) return;
    const slug =
      recipe.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'nutridawn-recipe';
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `${slug}-nutridawn.png`;
    link.click();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t(lang, 'shareModalTitle')}
      className="fixed inset-0 z-50 bg-[#4E070C]/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="bg-[#FFF9F3] border border-[#E2D5CD] rounded-2xl w-full max-w-xl p-6 space-y-5 my-auto shadow-2xl">
        <div className="flex items-center justify-between gap-4 pb-3 border-b border-[#E2D5CD]">
          <h2 className="font-editorial text-xl font-semibold text-[#D22701]">
            {t(lang, 'shareModalTitle')}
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

        <div className="bg-white border border-[#E2D5CD] rounded-xl p-3 flex items-center justify-center min-h-[340px]">
          {rendering ? (
            <p className="text-sm text-[#7C4A32]">
              {lang === 'bn' ? 'রেসিপি কার্ড তৈরি হচ্ছে...' : 'Preparing recipe card...'}
            </p>
          ) : dataUrl ? (
            <img
              src={dataUrl}
              alt={`Shareable recipe card for ${recipe.title}`}
              className="w-full max-h-[520px] object-contain rounded-lg"
            />
          ) : null}
        </div>

        <div className="flex items-center justify-end">
          <button
            type="button"
            disabled={!dataUrl}
            onClick={handleDownload}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg nd-btn-sunrise text-sm font-semibold disabled:opacity-50 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>{t(lang, 'downloadPngBtn')}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
