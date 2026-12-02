import { useState } from 'react';
import { Key, Menu, X } from 'lucide-react';
import type { Language } from '../types/nutridawn';
import { NUTRIDAWN_LOGO_URL } from '../data/config';
import { t } from '../data/i18n';

interface HeaderProps {
  lang: Language;
  onSelectLanguage: (lang: Language) => void;
  hasOptions: boolean;
  savedCount: number;
  basketCount: number;
  apiBadgeLabel: string;
  onNavigateSection: (section: 'planner' | 'ideas') => void;
  onOpenSaved: () => void;
  onOpenBasket: () => void;
  onOpenMethodology: () => void;
  onOpenApiSettings: () => void;
}

export function Header({
  lang,
  onSelectLanguage,
  hasOptions,
  savedCount,
  basketCount,
  apiBadgeLabel,
  onNavigateSection,
  onOpenSaved,
  onOpenBasket,
  onOpenMethodology,
  onOpenApiSettings,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleMobileAction = (fn: () => void) => {
    setMobileMenuOpen(false);
    fn();
  };

  return (
    <header className="sticky top-0 z-30 nd-sunrise-header">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-[86px] sm:min-h-[100px] py-2.5 flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Filled circular logo + brand title + sunshine yellow tagline */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            setMobileMenuOpen(false);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="inline-flex items-center gap-3 sm:gap-4 text-white hover:opacity-95 transition-opacity min-w-0 shrink"
        >
          <span className="w-14 h-14 sm:w-[74px] sm:h-[74px] rounded-full bg-white overflow-hidden shadow-md ring-2 ring-[#ffdad4]/90 flex items-center justify-center shrink-0">
            <img
              src={NUTRIDAWN_LOGO_URL}
              alt="NutriDawn Logo"
              className="w-full h-full object-cover scale-[1.26]"
            />
          </span>
          <span className="min-w-0 flex flex-col">
            <span className="font-editorial text-2xl sm:text-3xl font-bold tracking-tight leading-none text-white">
              {t(lang, 'brandName')}
            </span>
            <span className="mt-1 text-xs sm:text-sm font-semibold text-[#FDE047] leading-snug line-clamp-2 sm:line-clamp-1">
              {t(lang, 'tagline')}
            </span>
          </span>
        </a>

        {/* Zone 2 (Desktop): 4 larger, bold single-line navigation links */}
        <nav
          aria-label="Primary"
          className="hidden lg:flex items-center gap-7 text-lg font-bold text-white/95"
        >
          <button
            type="button"
            onClick={() => onNavigateSection('planner')}
            className="hover:text-[#FDE047] underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1.5"
          >
            {t(lang, 'navPlanner')}
          </button>

          <button
            type="button"
            onClick={() => onNavigateSection('ideas')}
            className={`underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1.5 ${
              hasOptions
                ? 'text-white'
                : 'text-white/90 hover:text-[#FDE047]'
            }`}
          >
            {t(lang, 'navIdeas')}
          </button>

          <button
            type="button"
            onClick={onOpenSaved}
            className="hover:text-[#FDE047] underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1.5"
          >
            {t(lang, 'navSaved')}
            {savedCount > 0 ? (
              <span className="ml-1.5 font-mono tabular-nums text-sm text-[#FDE047] font-bold">
                ({savedCount})
              </span>
            ) : null}
          </button>

          <button
            type="button"
            onClick={onOpenBasket}
            className="hover:text-[#FDE047] underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1.5"
          >
            {t(lang, 'navBasket')}
            {basketCount > 0 ? (
              <span className="ml-1.5 font-mono tabular-nums text-sm text-[#FDE047] font-bold">
                ({basketCount})
              </span>
            ) : null}
          </button>
        </nav>

        {/* Zone 3: Stacked EN / অ Toggle + Key Icon directly underneath + Mobile Menu Button */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="flex flex-col items-end gap-1.5">
            <div
              role="group"
              aria-label="Language switcher"
              className="inline-flex items-center p-1 rounded-full bg-white/18 border border-[#ffdad4]/60 shrink-0"
            >
              <button
                type="button"
                onClick={() => onSelectLanguage('en')}
                aria-pressed={lang === 'en'}
                className={`px-2.5 sm:px-3.5 py-1 rounded-full text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  lang === 'en'
                    ? 'bg-white text-[#ae2818] shadow-xs'
                    : 'text-white hover:bg-white/15'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => onSelectLanguage('bn')}
                aria-pressed={lang === 'bn'}
                className={`px-2.5 sm:px-3.5 py-1 rounded-full text-sm sm:text-base font-bold leading-none transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  lang === 'bn'
                    ? 'bg-white text-[#ae2818] shadow-xs'
                    : 'text-white hover:bg-white/15'
                }`}
              >
                অ
              </button>
            </div>

            <button
              type="button"
              onClick={onOpenApiSettings}
              title={
                lang === 'bn'
                  ? 'API কী ও AI ইঞ্জিন পরিবর্তন করুন'
                  : 'Configure AI Engine & API Key'
              }
              aria-label={
                lang === 'bn'
                  ? 'API কী ও AI ইঞ্জিন পরিবর্তন করুন'
                  : 'Configure AI Engine & API Key'
              }
              className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FEF08A] border border-[#FDE047] text-[11px] font-bold text-[#713F12] hover:bg-[#FDE047] shadow-2xs transition-colors whitespace-nowrap cursor-pointer"
            >
              <Key className="w-3 h-3 text-[#713F12] shrink-0" />
              <span>{apiBadgeLabel}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-expanded={mobileMenuOpen}
            aria-label={
              mobileMenuOpen ? t(lang, 'navMenuClose') : t(lang, 'navMenuOpen')
            }
            className="lg:hidden w-11 h-11 rounded-xl bg-white/18 border border-[#ffdad4]/60 text-white flex items-center justify-center hover:bg-white/25 transition-colors cursor-pointer shrink-0"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile & Tablet Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden border-t border-[#ffdad4]/35 bg-[#8f1b10]/98 backdrop-blur-sm px-4 py-3 space-y-1"
        >
          <button
            type="button"
            onClick={() => handleMobileAction(() => onNavigateSection('planner'))}
            className="w-full text-left px-4 py-3 rounded-xl text-base font-bold text-white hover:bg-white/12 transition-colors cursor-pointer"
          >
            {t(lang, 'navPlanner')}
          </button>

          <button
            type="button"
            onClick={() => handleMobileAction(() => onNavigateSection('ideas'))}
            className="w-full text-left px-4 py-3 rounded-xl text-base font-bold text-white hover:bg-white/12 transition-colors cursor-pointer"
          >
            {t(lang, 'navIdeas')}
          </button>

          <button
            type="button"
            onClick={() => handleMobileAction(onOpenSaved)}
            className="w-full text-left px-4 py-3 rounded-xl text-base font-bold text-white hover:bg-white/12 transition-colors flex items-center justify-between cursor-pointer"
          >
            <span>{t(lang, 'navSaved')}</span>
            {savedCount > 0 && (
              <span className="font-mono tabular-nums text-sm text-[#FDE047]">
                ({savedCount})
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => handleMobileAction(onOpenBasket)}
            className="w-full text-left px-4 py-3 rounded-xl text-base font-bold text-white hover:bg-white/12 transition-colors flex items-center justify-between cursor-pointer"
          >
            <span>{t(lang, 'navBasket')}</span>
            {basketCount > 0 && (
              <span className="font-mono tabular-nums text-sm text-[#FDE047]">
                ({basketCount})
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => handleMobileAction(onOpenMethodology)}
            className="w-full text-left px-4 py-3 rounded-xl text-sm font-semibold text-[#FDE047] hover:bg-white/12 transition-colors cursor-pointer"
          >
            {t(lang, 'methodologyLinkLabel')}
          </button>
        </nav>
      )}
    </header>
  );
}
