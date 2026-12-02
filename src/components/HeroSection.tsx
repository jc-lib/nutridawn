import { useState } from 'react';
import { ArrowRight, RefreshCw } from 'lucide-react';
import type { Language } from '../types/nutridawn';
import {
  HEALTH_QUOTES,
  HERO_SHOWCASE_SLIDES,
  STORAGE_KEYS,
} from '../data/config';
import { t } from '../data/i18n';

interface HeroSectionProps {
  lang: Language;
  onStartPlanning: () => void;
  onQuickPantry: () => void;
}

function nextRotatedIndex(storageKey: string, total: number): number {
  try {
    const raw = window.localStorage.getItem(storageKey);
    const prev = raw !== null ? Number(raw) : -1;
    const next = Number.isFinite(prev) && prev >= 0 ? (prev + 1) % total : 0;
    window.localStorage.setItem(storageKey, String(next));
    return next;
  } catch {
    return 0;
  }
}

export function HeroSection({
  lang,
  onStartPlanning,
  onQuickPantry,
}: HeroSectionProps) {
  const [slideIdx, setSlideIdx] = useState<number>(() =>
    nextRotatedIndex(STORAGE_KEYS.heroSlideIndex, HERO_SHOWCASE_SLIDES.length)
  );
  const [quoteIdx, setQuoteIdx] = useState<number>(() =>
    nextRotatedIndex(STORAGE_KEYS.heroQuoteIndex, HEALTH_QUOTES.length)
  );
  const [imgError, setImgError] = useState(false);

  const slide = HERO_SHOWCASE_SLIDES[slideIdx % HERO_SHOWCASE_SLIDES.length];
  const quote = HEALTH_QUOTES[quoteIdx % HEALTH_QUOTES.length];

  const handleNextPhoto = () => {
    const next = (slideIdx + 1) % HERO_SHOWCASE_SLIDES.length;
    setSlideIdx(next);
    setImgError(false);
    try {
      window.localStorage.setItem(STORAGE_KEYS.heroSlideIndex, String(next));
    } catch {
      // ignore storage quota errors
    }
  };

  const handleNextTip = () => {
    const next = (quoteIdx + 1) % HEALTH_QUOTES.length;
    setQuoteIdx(next);
    try {
      window.localStorage.setItem(STORAGE_KEYS.heroQuoteIndex, String(next));
    } catch {
      // ignore storage quota errors
    }
  };

  return (
    <section
      id="top"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-10 lg:pt-12 lg:pb-14"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
        {/* Left Editorial Column */}
        <div className="lg:col-span-6 flex flex-col justify-between gap-8">
          <div className="space-y-5">
            <p className="text-sm font-semibold text-[#D22701]">
              {t(lang, 'heroKicker')}
            </p>
            <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[3.35rem] leading-[1.12] font-semibold text-[#4E070C] tracking-tight max-w-xl">
              {t(lang, 'heroHeading')}
            </h1>
            <p className="text-base sm:text-lg text-[#4A2511] leading-relaxed max-w-xl">
              {t(lang, 'heroSubtext')}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onStartPlanning}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg nd-btn-sunrise text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{t(lang, 'heroCtaPrimary')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onQuickPantry}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#FDE4CE]/75 border border-[#E2D5CD] text-[#D22701] text-sm font-semibold hover:bg-[#FDE4CE] hover:border-[#FF670E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t(lang, 'heroCtaSecondary')}
              </button>
            </div>
          </div>

          {/* Rotating Morning Nutrition Tip with Refresh Button */}
          <div className="bg-white border border-[#E2D5CD] rounded-xl p-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4 shadow-xs">
            <div className="space-y-1.5">
              <p className="font-editorial italic text-base text-[#4E070C] leading-snug">
                “{lang === 'bn' ? quote.bn : quote.en}”
              </p>
              <p className="text-xs font-semibold text-[#D99000]">
                {lang === 'bn' ? quote.authorBn : quote.authorEn}
              </p>
            </div>
            <button
              type="button"
              onClick={handleNextTip}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#FFF3E8] border border-[#E2D5CD] text-xs font-semibold text-[#D22701] hover:bg-[#FDE4CE] hover:border-[#FF670E] transition-colors whitespace-nowrap shrink-0 self-start sm:self-end cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{t(lang, 'quoteNextBtn')}</span>
            </button>
          </div>
        </div>

        {/* Right Editorial Food Photography — auto-rotates per session + manual refresh button */}
        <div className="lg:col-span-6">
          <div className="relative h-full min-h-[280px] sm:min-h-[360px] rounded-2xl overflow-hidden bg-[#FDE4CE] border border-[#E2D5CD]">
            {!imgError ? (
              <img
                src={slide.src}
                alt={slide.altEn}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#FFF3E8] to-[#FDE4CE]">
                <span className="font-editorial text-2xl text-[#4E070C]">
                  {t(lang, 'brandName')}
                </span>
                <span className="text-sm text-[#4A2511] mt-2">
                  {t(lang, 'tagline')}
                </span>
              </div>
            )}

            <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#4E070C]/85 via-[#4E070C]/40 to-transparent pointer-events-none" />
            <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 flex items-end justify-between gap-3 text-xs text-white/95">
              <div className="space-y-0.5 min-w-0">
                <span className="block font-semibold truncate">
                  {lang === 'bn' ? slide.captionBn : slide.captionEn}
                </span>
                <span className="block font-mono tabular-nums text-[11px] text-[#FDE4CE]">
                  {slide.timeRange}
                </span>
              </div>

              <button
                type="button"
                onClick={handleNextPhoto}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/95 text-[#D22701] text-xs font-bold hover:bg-white transition-colors whitespace-nowrap shrink-0 shadow-xs cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{t(lang, 'heroNextPhotoBtn')}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
