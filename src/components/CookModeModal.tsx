import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  List,
  Pause,
  Play,
  RotateCcw,
  X,
} from 'lucide-react';
import type { Language, RecipeOption } from '../types/nutridawn';
import { t } from '../data/i18n';
import { extractStepMinutes, scaleQuantity } from '../utils/scaling';

interface CookModeModalProps {
  lang: Language;
  recipe: RecipeOption;
  servings: number;
  onClose: () => void;
}

function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function CookModeModal({
  lang,
  recipe,
  servings,
  onClose,
}: CookModeModalProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const [showIngredients, setShowIngredients] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(
    Math.max(60, (recipe.prepMinutes || 5) * 60)
  );
  const [running, setRunning] = useState(false);

  const totalSteps = recipe.steps.length;
  const activeStep = recipe.steps[stepIdx] ?? '';
  const detectedMinutes = extractStepMinutes(activeStep);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') {
        setStepIdx((prev) => Math.min(totalSteps - 1, prev + 1));
      }
      if (e.key === 'ArrowLeft') {
        setStepIdx((prev) => Math.max(0, prev - 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, totalSteps]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={recipe.title}
      className="fixed inset-0 z-50 bg-[#2d0b10] text-[#fff8f7] flex flex-col no-print"
    >
      {/* Top Bar */}
      <div className="px-5 sm:px-8 h-16 border-b border-white/15 flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="font-editorial text-lg font-semibold truncate">
            {recipe.title}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowIngredients((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/12 hover:bg-white/20 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
          >
            <List className="w-4 h-4" />
            <span>{t(lang, 'ingredientsTitle')}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white text-[#ae2818] text-xs sm:text-sm font-bold hover:bg-[#ffdad4] transition-colors whitespace-nowrap cursor-pointer"
          >
            <X className="w-4 h-4" />
            <span>{t(lang, 'exitCookModeBtn')}</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto px-5 sm:px-8 py-8 flex flex-col justify-center max-w-4xl w-full mx-auto">
        {showIngredients ? (
          <div className="bg-white/8 border border-white/15 rounded-2xl p-6 sm:p-8 space-y-4">
            <h2 className="font-editorial text-2xl font-semibold">
              {t(lang, 'ingredientsTitle')} ({servings}×)
            </h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-base text-white/95">
              {recipe.ingredients.map((ing, idx) => (
                <li
                  key={idx}
                  className="py-2 border-b border-white/12 flex items-baseline gap-2"
                >
                  <span className="font-mono tabular-nums font-bold text-[#ffdad4] shrink-0">
                    {scaleQuantity(ing.quantity, servings)}
                  </span>
                  <span>{ing.displayName}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="flex items-center justify-between text-sm text-[#ffdad4] font-mono tabular-nums">
              <span>
                {t(lang, 'stepOf')} {stepIdx + 1} / {totalSteps}
              </span>
              <div className="flex items-center gap-1.5">
                {recipe.steps.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`Go to step ${idx + 1}`}
                    onClick={() => setStepIdx(idx)}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      idx === stepIdx
                        ? 'w-8 bg-[#d54430]'
                        : idx < stepIdx
                          ? 'w-4 bg-[#6CB591]'
                          : 'w-4 bg-white/25'
                    }`}
                  />
                ))}
              </div>
            </div>

            <p className="font-editorial text-2xl sm:text-4xl lg:text-[2.65rem] leading-[1.35] font-normal text-[#fff8f7]">
              {activeStep}
            </p>

            {/* Step Timer Controls */}
            <div className="pt-4 flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-3 px-4 py-2.5 rounded-xl bg-white/10 border border-white/15">
                <Clock className="w-5 h-5 text-[#ffdad4]" />
                <span className="font-mono tabular-nums text-2xl font-bold">
                  {formatTimer(secondsLeft)}
                </span>
              </div>

              {detectedMinutes && (
                <button
                  type="button"
                  onClick={() => {
                    setSecondsLeft(detectedMinutes * 60);
                    setRunning(true);
                  }}
                  className="px-4 py-2.5 rounded-xl nd-btn-sunrise text-sm font-semibold cursor-pointer"
                >
                  {t(lang, 'timerStart')} ({detectedMinutes}{' '}
                  {t(lang, 'minsUnit')})
                </button>
              )}

              <button
                type="button"
                onClick={() => setRunning((r) => !r)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/14 hover:bg-white/22 text-sm font-semibold transition-colors cursor-pointer"
              >
                {running ? (
                  <Pause className="w-4 h-4" />
                ) : (
                  <Play className="w-4 h-4" />
                )}
                <span>
                  {running ? t(lang, 'timerPause') : t(lang, 'timerStart')}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setRunning(false);
                  setSecondsLeft(
                    Math.max(60, (detectedMinutes || recipe.prepMinutes || 5) * 60)
                  );
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/14 hover:bg-white/22 text-sm font-semibold transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{t(lang, 'timerReset')}</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Navigation Bar */}
      <div className="px-5 sm:px-8 py-5 border-t border-white/15 flex items-center justify-between gap-4 max-w-4xl w-full mx-auto">
        <button
          type="button"
          disabled={stepIdx === 0}
          onClick={() => setStepIdx((prev) => Math.max(0, prev - 1))}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/12 hover:bg-white/20 disabled:opacity-35 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t(lang, 'stepPrev')}</span>
        </button>

        {stepIdx < totalSteps - 1 ? (
          <button
            type="button"
            onClick={() =>
              setStepIdx((prev) => Math.min(totalSteps - 1, prev + 1))
            }
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl nd-btn-sunrise text-sm font-semibold whitespace-nowrap cursor-pointer"
          >
            <span>{t(lang, 'stepNext')}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#16a34a] hover:bg-[#15803d] text-white text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>{t(lang, 'stepFinish')}</span>
          </button>
        )}
      </div>
    </div>
  );
}
