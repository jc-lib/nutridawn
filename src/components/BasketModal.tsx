import { Copy, ExternalLink, Trash2, X } from 'lucide-react';
import type { BasketItem, Language } from '../types/nutridawn';
import { QUICK_COMMERCE_PROVIDERS } from '../data/config';
import { t } from '../data/i18n';
import { QuickCommerceLogo } from './QuickCommerceLogos';

interface BasketModalProps {
  lang: Language;
  items: BasketItem[];
  onRemoveItem: (key: string) => void;
  onClearAll: () => void;
  onCopyList: () => void;
  onClose: () => void;
}

export function BasketModal({
  lang,
  items,
  onRemoveItem,
  onClearAll,
  onCopyList,
  onClose,
}: BasketModalProps) {
  const firstSearchQuery =
    items[0]?.englishSearchQuery || 'healthy breakfast groceries';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t(lang, 'basketTitle')}
      className="fixed inset-0 z-50 bg-[#4E070C]/55 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto no-print"
    >
      <div className="bg-[#FFF9F3] border border-[#E2D5CD] rounded-2xl w-full max-w-2xl p-6 sm:p-8 space-y-6 my-auto shadow-2xl">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E2D5CD]">
          <div>
            <h2 className="font-editorial text-2xl font-semibold text-[#D22701]">
              {t(lang, 'basketTitle')}
            </h2>
            <p className="text-xs text-[#4A2511] mt-1 font-mono tabular-nums">
              {items.length} {lang === 'bn' ? 'টি উপকরণ' : 'items'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-9 h-9 rounded-lg bg-[#FDE4CE]/75 border border-[#E2D5CD] flex items-center justify-center text-[#D22701] hover:bg-[#FDE4CE] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Item List */}
        {items.length === 0 ? (
          <div className="py-10 text-center text-sm text-[#4A2511]">
            {t(lang, 'basketEmpty')}
          </div>
        ) : (
          <div className="max-h-64 overflow-y-auto space-y-2 pr-1">
            {items.map((item) => (
              <div
                key={item.key}
                className="bg-white border border-[#E2D5CD] rounded-xl px-4 py-3 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#4E070C] truncate">
                    <span className="font-mono tabular-nums text-[#D22701] mr-1.5">
                      {item.quantity}
                    </span>
                    {item.displayName}
                  </p>
                  <p className="text-xs text-[#7C4A32] truncate">
                    {item.aisle} · {item.recipeTitle}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onRemoveItem(item.key)}
                  aria-label={`${t(lang, 'removeBtn')} ${item.displayName}`}
                  className="p-2 rounded-lg text-[#7C4A32] hover:text-[#D22701] hover:bg-[#FFF3E8] transition-colors shrink-0 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Clipboard & Clear Actions */}
        {items.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={onCopyList}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg nd-btn-sunrise text-xs sm:text-sm font-semibold whitespace-nowrap cursor-pointer"
            >
              <Copy className="w-4 h-4" />
              <span>{t(lang, 'basketCopyBtn')}</span>
            </button>

            <button
              type="button"
              onClick={onClearAll}
              className="text-xs font-semibold text-[#D99000] hover:text-[#D22701] underline cursor-pointer"
            >
              {t(lang, 'basketClearBtn')}
            </button>
          </div>
        )}

        {/* Quick-Commerce Original Brand Logos */}
        <div className="pt-5 border-t border-[#E2D5CD] space-y-3">
          <div>
            <h3 className="text-sm font-bold text-[#4E070C]">
              {t(lang, 'quickCommerceTitle')}
            </h3>
            <p className="text-xs text-[#4A2511] mt-0.5">
              {t(lang, 'quickCommerceHint')}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {QUICK_COMMERCE_PROVIDERS.map((prov) => (
              <a
                key={prov.id}
                href={prov.buildUrl(firstSearchQuery)}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative rounded-xl bg-white border border-[#E2D5CD] p-3 hover:border-[#FF670E] hover:shadow-md transition-all flex flex-col justify-between gap-2"
              >
                {items.length > 0 && (
                  <span className="absolute -top-2 -right-1.5 min-w-5 h-5 px-1.5 rounded-full bg-[#D22701] text-white font-mono tabular-nums text-[11px] font-bold flex items-center justify-center shadow-xs">
                    {items.length}
                  </span>
                )}
                <QuickCommerceLogo id={prov.id} size="md" />
                <div className="flex items-center justify-between text-[11px] text-[#4A2511]">
                  <span className="truncate">{prov.tagline}</span>
                  <ExternalLink className="w-3 h-3 shrink-0 group-hover:text-[#FF670E]" />
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
