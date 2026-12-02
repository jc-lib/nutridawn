import type { Language } from '../types/nutridawn';
import { t } from '../data/i18n';

interface KitchenLoaderProps {
  lang: Language;
  progressPct: number;
}

/**
 * Custom animated kitchenware / simmering pot & crockery loader
 * with warm sunrise stove glow and rising aroma steam curls.
 */
export function KitchenLoader({ lang, progressPct }: KitchenLoaderProps) {
  return (
    <section className="max-w-xl mx-auto px-4 py-10 text-center">
      <div className="bg-white border border-[#E2D5CD] rounded-2xl p-8 sm:p-10 flex flex-col items-center gap-5 shadow-sm">
        <div className="relative w-36 h-32 flex items-center justify-center">
          <svg
            viewBox="0 0 180 150"
            className="w-36 h-32"
            role="img"
            aria-label="Simmering morning cooking pot animation"
          >
            {/* Soft warm apricot ceramic aura behind pot */}
            <ellipse cx="90" cy="116" rx="64" ry="12" fill="#FDE4CE" />

            {/* Rising animated steam curls */}
            <path
              d="M64 56 C58 44, 70 36, 64 24"
              fill="none"
              stroke="#FF670E"
              strokeWidth="3.5"
              strokeLinecap="round"
              className="nd-steam-1"
            />
            <path
              d="M90 50 C84 36, 98 28, 90 14"
              fill="none"
              stroke="#D22701"
              strokeWidth="4"
              strokeLinecap="round"
              className="nd-steam-2"
            />
            <path
              d="M116 56 C110 44, 122 36, 116 24"
              fill="none"
              stroke="#D99000"
              strokeWidth="3.5"
              strokeLinecap="round"
              className="nd-steam-3"
            />

            {/* Simmering lid that gently rocks */}
            <g className="nd-pot-lid">
              <circle cx="90" cy="59" r="6" fill="#D22701" />
              <path
                d="M46 72 C52 60, 128 60, 134 72 Z"
                fill="#FF670E"
                stroke="#9e1f12"
                strokeWidth="2.5"
              />
            </g>

            {/* Wooden stirring spoon peeking from side */}
            <g className="nd-spoon-stir">
              <line
                x1="120"
                y1="72"
                x2="146"
                y2="42"
                stroke="#6B2107"
                strokeWidth="5"
                strokeLinecap="round"
              />
              <ellipse
                cx="148"
                cy="39"
                rx="6"
                ry="8"
                transform="rotate(35 148 39)"
                fill="#D99000"
              />
            </g>

            {/* Pot handles */}
            <path
              d="M44 82 C30 82, 30 98, 44 98"
              fill="none"
              stroke="#9e1f12"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <path
              d="M136 82 C150 82, 150 98, 136 98"
              fill="none"
              stroke="#9e1f12"
              strokeWidth="4.5"
              strokeLinecap="round"
            />

            {/* Main ceramic/enamel cooking pot body */}
            <path
              d="M44 74 H136 V103 C136 113, 127 120, 115 120 H65 C53 120, 44 113, 44 103 Z"
              fill="#D22701"
              stroke="#4E070C"
              strokeWidth="2.5"
            />
            {/* Ceramic highlight stripe */}
            <rect
              x="54"
              y="84"
              width="72"
              height="6"
              rx="3"
              fill="#FDE4CE"
              opacity="0.8"
            />

            {/* Small side breakfast cup/bowl crockery */}
            <path
              d="M16 106 H38 V116 C38 121, 33 124, 27 124 C21 124, 16 121, 16 116 Z"
              fill="#FFF3E8"
              stroke="#D22701"
              strokeWidth="2"
            />
            <path
              d="M38 109 C43 109, 43 116, 38 116"
              fill="none"
              stroke="#D22701"
              strokeWidth="2"
            />

            {/* Gentle stove/oven flame tips underneath */}
            <g className="nd-flame-flicker">
              <path
                d="M68 134 C68 127, 73 124, 73 124 C73 124, 78 127, 78 134 Z"
                fill="#D99000"
              />
              <path
                d="M84 136 C84 126, 90 122, 90 122 C90 122, 96 126, 96 136 Z"
                fill="#FF670E"
              />
              <path
                d="M102 134 C102 127, 107 124, 107 124 C107 124, 112 127, 112 134 Z"
                fill="#D99000"
              />
            </g>
          </svg>
        </div>

        {/* Clean Progress Bar + Tabular Readout */}
        <div className="w-full max-w-xs space-y-2">
          <div className="h-2 rounded-full bg-[#FDE4CE] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#D22701] to-[#FF670E] transition-all duration-300 ease-out"
              style={{ width: `${Math.max(8, progressPct)}%` }}
            />
          </div>
          <p className="font-mono tabular-nums text-xs font-bold text-[#D22701]">
            {progressPct}%
          </p>
        </div>

        <div className="space-y-1.5">
          <h3 className="font-editorial text-xl sm:text-2xl font-semibold text-[#4E070C]">
            {t(lang, 'generatingTitle')}
          </h3>
          <p className="text-sm text-[#4A2511] max-w-md mx-auto">
            {t(lang, 'generatingSub')}
          </p>
        </div>
      </div>
    </section>
  );
}
